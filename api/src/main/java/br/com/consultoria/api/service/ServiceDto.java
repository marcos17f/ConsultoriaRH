package br.com.consultoria.api.service;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record ServiceDto(UUID id, String slug, Area area, String title, String summary, String description,
                         List<String> benefits, String icon, String coverImageUrl, int sortOrder, boolean published,
                         String seoTitle, String seoDescription) {
    public static ServiceDto from(ServiceOffer s) {
        return new ServiceDto(s.id, s.slug, s.area, s.title, s.summary, s.description, s.benefits, s.icon,
                s.coverImageUrl, s.sortOrder, s.published, s.seoTitle, s.seoDescription);
    }

    public record Save(
            @NotBlank @Size(max = 160) @Pattern(regexp = "^[a-z0-9]+(-[a-z0-9]+)*$", message = "Use letras minúsculas, números e hífens") String slug,
            @NotNull Area area,
            @NotBlank @Size(max = 160) String title,
            @NotBlank @Size(max = 400) String summary,
            @Size(max = 20000) String description,
            @Size(max = 20) List<@NotBlank @Size(max = 200) String> benefits,
            @Size(max = 60) String icon,
            @Size(max = 500) String coverImageUrl,
            @Size(max = 160) String seoTitle,
            @Size(max = 300) String seoDescription) {}

    public record Publish(@NotNull Boolean published) {}
}
