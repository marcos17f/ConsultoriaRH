package br.com.consultoria.api.auth;

import br.com.consultoria.api.config.AppProps;
import br.com.consultoria.api.user.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;
import java.util.Optional;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private final SecretKey key;
    private final Duration ttl;

    public JwtService(AppProps p) {
        byte[] secret = p.jwtSecret().getBytes(StandardCharsets.UTF_8);
        if (secret.length < 32) throw new IllegalStateException("JWT_SECRET precisa ter ao menos 32 caracteres");
        this.key = Keys.hmacShaKeyFor(secret);
        this.ttl = Duration.ofMinutes(p.jwtAccessMinutes());
    }

    public long ttlSeconds() {
        return ttl.toSeconds();
    }

    public String create(User u) {
        return Jwts.builder().subject(u.id.toString()).claim("role", u.role.name())
                .expiration(new Date(System.currentTimeMillis() + ttl.toMillis())).signWith(key).compact();
    }

    public Optional<Claims> parse(String token) {
        try {
            return Optional.of(Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload());
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
