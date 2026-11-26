package br.com.consultoria.api.lead;

import br.com.consultoria.api.common.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "leads")
public class Lead extends BaseEntity {
    public String name;
    public String email;
    public String phone;
    public String company;
    public String message;
    public UUID serviceId;
    @Enumerated(EnumType.STRING)
    public LeadStatus status = LeadStatus.NEW;
    public String source;
    public String utmSource;
    public String utmMedium;
    public String utmCampaign;
    public String landingPage;
    public boolean consent;
    public Instant consentAt;
    public String ipHash;
}
