package br.com.consultoria.api.audit;

import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class AuditService {
    private static final int MAX_DETAIL = 255;
    private final AuditRepository repo;

    public AuditService(AuditRepository repo) {
        this.repo = repo;
    }

    public void log(UUID userId, String action, String entity, UUID entityId, String detail) {
        var a = new AuditLog();
        a.userId = userId;
        a.action = action;
        a.entity = entity;
        a.entityId = entityId;
        a.detail = detail != null && detail.length() > MAX_DETAIL ? detail.substring(0, MAX_DETAIL) : detail;
        repo.save(a);
    }
}
