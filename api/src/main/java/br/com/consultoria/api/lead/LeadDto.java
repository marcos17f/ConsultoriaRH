package br.com.consultoria.api.lead;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class LeadDto {
    private LeadDto() {}

    /** "website" é o honeypot: humanos nunca preenchem. */
    public record Create(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email @Size(max = 255) String email,
            @Size(max = 30) String phone,
            @Size(max = 160) String company,
            @NotBlank @Size(max = 2000) String message,
            UUID serviceId,
            @AssertTrue(message = "É necessário aceitar a política de privacidade") boolean consent,
            @Size(max = 200) String website,
            @Size(max = 40) String source,
            @Size(max = 120) String utmSource,
            @Size(max = 120) String utmMedium,
            @Size(max = 120) String utmCampaign,
            @Size(max = 500) String landingPage) {}

    public record Row(UUID id, String name, String email, String phone, String company, UUID serviceId,
                      String serviceTitle, LeadStatus status, String source, Instant createdAt) {}

    public record Note(UUID id, String author, String note, Instant createdAt) {}

    public record Detail(UUID id, String name, String email, String phone, String company, String message,
                         UUID serviceId, String serviceTitle, LeadStatus status, String source, String utmSource,
                         String utmMedium, String utmCampaign, String landingPage, Instant consentAt,
                         Instant createdAt, List<Note> notes) {}

    public record StatusUpdate(@NotNull LeadStatus status) {}

    public record NoteCreate(@NotBlank @Size(max = 2000) String note) {}
}
