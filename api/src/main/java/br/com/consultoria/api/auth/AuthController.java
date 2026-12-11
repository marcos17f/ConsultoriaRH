package br.com.consultoria.api.auth;

import br.com.consultoria.api.common.ApiException;
import br.com.consultoria.api.config.AppProps;
import br.com.consultoria.api.user.UserDto;
import br.com.consultoria.api.user.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Duration;
import java.util.UUID;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final String COOKIE = "refresh_token";

    record Login(@NotBlank @Email @Size(max = 255) String email, @NotBlank @Size(max = 72) String password) {}
    record Forgot(@NotBlank @Email @Size(max = 255) String email) {}
    record Reset(@NotBlank @Size(max = 200) String token, @NotBlank @Size(min = 8, max = 72) String password) {}
    record TokenResponse(String accessToken, long expiresIn) {}

    private final AuthService auth;
    private final JwtService jwt;
    private final UserRepository users;
    private final AppProps props;

    public AuthController(AuthService auth, JwtService jwt, UserRepository users, AppProps props) {
        this.auth = auth;
        this.jwt = jwt;
        this.users = users;
        this.props = props;
    }

    @PostMapping("/login")
    TokenResponse login(@Valid @RequestBody Login r, HttpServletRequest req, HttpServletResponse res) {
        return respond(auth.login(r.email(), r.password(), req.getRemoteAddr()), res);
    }

    @PostMapping("/refresh")
    TokenResponse refresh(@CookieValue(name = COOKIE, required = false) String raw, HttpServletResponse res) {
        return respond(auth.refresh(raw), res);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@CookieValue(name = COOKIE, required = false) String raw, HttpServletResponse res) {
        auth.logout(raw);
        res.addHeader(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO).toString());
    }

    /** Sempre 202, exista o e-mail ou não (não revela cadastros). */
    @PostMapping("/forgot-password")
    @ResponseStatus(HttpStatus.ACCEPTED)
    void forgot(@Valid @RequestBody Forgot r, HttpServletRequest req) {
        auth.forgotPassword(r.email(), req.getRemoteAddr());
    }

    @PostMapping("/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reset(@Valid @RequestBody Reset r, HttpServletRequest req) {
        auth.resetPassword(r.token(), r.password(), req.getRemoteAddr());
    }

    @GetMapping("/me")
    UserDto me(Authentication a) {
        return users.findById(UUID.fromString(a.getName())).filter(u -> u.active).map(UserDto::from)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sessão inválida"));
    }

    private TokenResponse respond(AuthService.Tokens t, HttpServletResponse res) {
        res.addHeader(HttpHeaders.SET_COOKIE, cookie(t.refresh(), Duration.ofDays(props.refreshDays())).toString());
        return new TokenResponse(t.access(), jwt.ttlSeconds());
    }

    private ResponseCookie cookie(String value, Duration maxAge) {
        // path "/": o proxy do Next precisa enxergar o cookie em /admin
        return ResponseCookie.from(COOKIE, value).httpOnly(true).secure(props.cookieSecure())
                .sameSite("Lax").path("/").maxAge(maxAge).build();
    }
}
