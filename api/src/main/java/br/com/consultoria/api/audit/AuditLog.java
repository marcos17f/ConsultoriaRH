package br.com.consultoria.api.audit;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** Só insere: no PostgreSQL um gatilho (V1_1) impede UPDATE/DELETE. */
@Entity
@Table(name = "audit_log")
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;
    public UUID userId;
    public String action;
    public String entity;
    public UUID entityId;
    public String detail;
    public Instant createdAt = Instant.now();
}
