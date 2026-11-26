package br.com.consultoria.api.lead;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "lead_notes")
public class LeadNote {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;
    public UUID leadId;
    public UUID userId;
    public String note;
    public Instant createdAt = Instant.now();
}
