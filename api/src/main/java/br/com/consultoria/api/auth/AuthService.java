package br.com.consultoria.api.auth;

import br.com.consultoria.api.common.ApiException;
import br.com.consultoria.api.common.Hashing;
import br.com.consultoria.api.common.MailService;
import br.com.consultoria.api.common.RateLimiter;
import br.com.consultoria.api.config.AppProps;
import br.com.consultoria.api.user.User;
import br.com.consultoria.api.user.UserRepository;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    public record Tokens(String access, String refresh) {}

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final SecureRandom RANDOM = new SecureRandom();
    private final UserRepository users;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordResetTokenRepository resetTokens;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final LoginAttempts attempts;
    private final RateLimiter limiter;
    private final MailService mail;
    private final AppProps props;
    /** Hash dummy com o mesmo custo BCrypt para evitar enumeração de e-mail por tempo de resposta. */
    private final String dummyHash;

    public AuthService(UserRepository users, RefreshTokenRepository refreshTokens, PasswordResetTokenRepository resetTokens,
                       PasswordEncoder encoder, JwtService jwt, LoginAttempts attempts, RateLimiter limiter,
                       MailService mail, AppProps props) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.resetTokens = resetTokens;
        this.encoder = encoder;
        this.jwt = jwt;
        this.attempts = attempts;
        this.limiter = limiter;
        this.mail = mail;
        this.props = props;
        this.dummyHash = encoder.encode("dummy-timing-protection-secret");
    }

    public Tokens login(String email, String password, String ip) {
        String normalizedEmail = email.strip().toLowerCase(Locale.ROOT);
        String key = normalizedEmail + "|" + ip;
        if (attempts.blocked(key) || !limiter.tryConsume("login-ip:" + ip, 30, Duration.ofMinutes(15))) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas. Tente novamente em alguns minutos");
        }
        var found = users.findByEmailIgnoreCase(normalizedEmail);
        String targetHash = found.map(u -> u.passwordHash).orElse(dummyHash);
        boolean passwordOk = encoder.matches(password, targetHash);
        if (found.isEmpty() || !found.get().active || !passwordOk) {
            attempts.fail(key);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos");
        }
        attempts.clear(key);
        return issue(found.get());
    }

    @Transactional
    public Tokens refresh(String raw) {
        if (raw == null || raw.isBlank()) throw new ApiException(HttpStatus.UNAUTHORIZED, "Sessão inválida");
        String hash = Hashing.sha256(raw);
        Instant now = Instant.now();
        int updated = refreshTokens.revokeIfActive(hash, now);
        if (updated == 0) {
            // Detecção de reuso (RFC 9700): se um token já revogado for reapresentado, revoga todas as sessões do usuário.
            refreshTokens.findByTokenHash(hash).filter(t -> t.revoked).ifPresent(t -> {
                log.warn("Possível reuso de refresh token revogado para usuário {}", t.userId);
                refreshTokens.revokeAll(t.userId);
            });
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Sessão inválida");
        }
        var t = refreshTokens.findByTokenHash(hash)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sessão inválida"));
        var user = users.findById(t.userId).filter(u -> u.active)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sessão inválida"));
        return issue(user);
    }

    @Transactional
    public void logout(String raw) {
        if (raw != null && !raw.isBlank()) {
            refreshTokens.findByTokenHash(Hashing.sha256(raw)).ifPresent(t -> t.revoked = true);
        }
    }

    @Transactional
    public void forgotPassword(String email, String ip) {
        String normalizedEmail = email.strip().toLowerCase(Locale.ROOT);
        if (!limiter.tryConsume("forgot-ip:" + ip, 5, Duration.ofMinutes(15))
                || !limiter.tryConsume("forgot-email:" + normalizedEmail, 3, Duration.ofMinutes(15))) {
            return; // mantém 202 sem revelar cadastro nem permitir mail bombing
        }
        users.findByEmailIgnoreCase(normalizedEmail).filter(u -> u.active).ifPresent(u -> {
            resetTokens.invalidateAllForUser(u.id);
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
    public void resetPassword(String raw, String newPassword, String ip) {
        if (!limiter.tryConsume("reset-ip:" + ip, 10, Duration.ofMinutes(15))) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas. Tente novamente em alguns minutos");
        }
        String hash = Hashing.sha256(raw);
        if (resetTokens.markUsedIfActive(hash, Instant.now()) == 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Link inválido ou expirado");
        }
        var t = resetTokens.findByTokenHash(hash)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Link inválido ou expirado"));
        var user = users.findById(t.userId).filter(u -> u.active)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Link inválido ou expirado"));
        user.passwordHash = encoder.encode(newPassword);
        resetTokens.invalidateAllForUser(user.id);
        refreshTokens.revokeAll(user.id);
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
