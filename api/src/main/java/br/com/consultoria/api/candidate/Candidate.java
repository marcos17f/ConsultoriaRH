package br.com.consultoria.api.candidate;

import br.com.consultoria.api.common.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "candidates")
public class Candidate extends BaseEntity {
    public String name;
    public String email;
    public String phone;
    public String city;
    public String area;
    public UUID jobId;
    public String message;
    public String resumeFile;
    @Enumerated(EnumType.STRING)
    public Status status = Status.NEW;
    public boolean consent;
    public Instant consentAt;
    public String ipHash;

    public enum Status { NEW, REVIEWING, ARCHIVED }
}
