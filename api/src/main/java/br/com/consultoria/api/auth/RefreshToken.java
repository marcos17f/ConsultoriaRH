package br.com.consultoria.api.auth;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "refresh_tokens")
public class RefreshToken {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;
    public UUID userId;
    public String tokenHash;
    public Instant expiresAt;
    public boolean revoked;
    public Instant createdAt = Instant.now();
}
