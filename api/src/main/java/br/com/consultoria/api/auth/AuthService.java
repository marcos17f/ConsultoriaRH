package br.com.consultoria.api.auth;

import br.com.consultoria.api.common.ApiException;
import br.com.consultoria.api.common.Hashing;
import br.com.consultoria.api.common.MailService;
import br.com.consultoria.api.config.AppProps;
import br.com.consultoria.api.user.User;
import br.com.consultoria.api.user.UserRepository;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    public record Tokens(String access, String refresh) {}

    private static final SecureRandom RANDOM = new SecureRandom();
    private final UserRepository users;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordResetTokenRepository resetTokens;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final LoginAttempts attempts;
    private final MailService mail;
    private final AppProps props;

    public AuthService(UserRepository users, RefreshTokenRepository refreshTokens, PasswordResetTokenRepository resetTokens,
                       PasswordEncoder encoder, JwtService jwt, LoginAttempts attempts, MailService mail, AppProps props) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.resetTokens = resetTokens;
        this.encoder = encoder;
        this.jwt = jwt;
        this.attempts = attempts;
        this.mail = mail;
        this.props = props;
    }

    public Tokens login(String email, String password, String ip) {
        String key = email.toLowerCase() + "|" + ip;
        if (attempts.blocked(key)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas. Tente novamente em alguns minutos");
        }
        var user = users.findByEmailIgnoreCase(email).filter(u -> u.active && encoder.matches(password, u.passwordHash));
        if (user.isEmpty()) {
            attempts.fail(key);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos");
        }
        attempts.clear(key);
        return issue(user.get());
    }

    @Transactional
    public Tokens refresh(String raw) {
        var t = find(raw);
        t.revoked = true; // rotação: cada refresh só vale uma vez
        var user = users.findById(t.userId).filter(u -> u.active)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sessão inválida"));
        return issue(user);
    }

    @Transactional
    public void logout(String raw) {
        if (raw != null) refreshTokens.findByTokenHash(Hashing.sha256(raw)).ifPresent(t -> t.revoked = true);
    }

    public void forgotPassword(String email) {
        users.findByEmailIgnoreCase(email).filter(u -> u.active).ifPresent(u -> {
            String raw = randomToken();
            var t = new PasswordResetToken();
            t.userId = u.id;
            t.tokenHash = Hashing.sha256(raw);
            t.expiresAt = Instant.now().plus(Duration.ofHours(1));
            resetTokens.save(t);
            mail.send(u.email, "Redefinição de senha",
                    "Use o link abaixo para criar uma nova senha (válido por 1 hora):\n"
                            + props.siteUrl() + "/admin/redefinir-senha?token=" + raw);
        });
    }

    @Transactional
    public void resetPassword(String raw, String newPassword) {
        var t = resetTokens.findByTokenHash(Hashing.sha256(raw))
                .filter(x -> !x.used && x.expiresAt.isAfter(Instant.now()))
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Link inválido ou expirado"));
        t.used = true;
        users.findById(t.userId).orElseThrow().passwordHash = encoder.encode(newPassword);
        refreshTokens.revokeAll(t.userId);
    }

    private RefreshToken find(String raw) {
        if (raw == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Sessão inválida");
        return refreshTokens.findByTokenHash(Hashing.sha256(raw))
                .filter(t -> !t.revoked && t.expiresAt.isAfter(Instant.now()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sessão inválida"));
    }

    private Tokens issue(User u) {
        String raw = randomToken();
        var t = new RefreshToken();
        t.userId = u.id;
        t.tokenHash = Hashing.sha256(raw);
        t.expiresAt = Instant.now().plus(Duration.ofDays(props.refreshDays()));
        refreshTokens.save(t);
        return new Tokens(jwt.create(u), raw);
    }

    private static String randomToken() {
        byte[] b = new byte[32];
        RANDOM.nextBytes(b);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }
}
