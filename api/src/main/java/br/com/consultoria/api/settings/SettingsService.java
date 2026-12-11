package br.com.consultoria.api.settings;

import br.com.consultoria.api.audit.AuditService;
import br.com.consultoria.api.common.ApiException;
import java.net.URI;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Chaves/valores da marca. JdbcTemplate evita o mapeamento ambíguo de String em jsonb. */
@Service
public class SettingsService {
    /** Chaves conhecidas; todas são conteúdo público do site. */
    static final Set<String> KEYS = Set.of("brand_name", "owner_name", "tagline", "whatsapp_number", "whatsapp_default_message",
            "contact_email", "phone", "instagram", "linkedin", "home_hero_title", "home_hero_subtitle",
            "home_about_text", "about_history", "about_values", "privacy_policy", "default_seo_title",
            "default_seo_description", "og_image_url");

    private final JdbcTemplate jdbc;
    private final AuditService audit;

    public SettingsService(JdbcTemplate jdbc, AuditService audit) {
        this.jdbc = jdbc;
        this.audit = audit;
    }

    public Map<String, String> all() {
        Map<String, String> out = new HashMap<>();
        jdbc.query("select key, value #>> '{}' from site_settings", rs -> {
            if (KEYS.contains(rs.getString(1))) out.put(rs.getString(1), rs.getString(2));
        });
        return out;
    }

    @Transactional
    public Map<String, String> update(Map<String, String> values, UUID actorId) {
        if (values == null || values.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Nenhuma configuração informada");
        }
        values.forEach((k, v) -> {
            if (!KEYS.contains(k)) throw new ApiException(HttpStatus.BAD_REQUEST, "Configuração desconhecida: " + k);
            String clean = v == null ? "" : v.strip();
            if (clean.length() > 20000) throw new ApiException(HttpStatus.BAD_REQUEST, "Valor muito longo: " + k);
            validateValue(k, clean);
            jdbc.update("insert into site_settings (key, value) values (?, to_jsonb(?::text)) "
                    + "on conflict (key) do update set value = excluded.value, updated_at = now()", k, clean);
        });
        audit.log(actorId, "SETTINGS_UPDATED", "settings", null, String.join(",", values.keySet()));
        return all();
    }

    static void validateValue(String key, String value) {
        if (value.isEmpty()) return;
        switch (key) {
            case "instagram", "linkedin" -> {
                if (!isHttpUrl(value)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "URL inválida em " + key + " (use http:// ou https://)");
                }
            }
            case "og_image_url" -> {
                if (!value.startsWith("/uploads/") && !isHttpUrl(value)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "URL de imagem inválida em og_image_url");
                }
            }
            case "whatsapp_number" -> {
                String digits = value.replaceAll("\\D", "");
                if (digits.length() < 10 || digits.length() > 15) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Número de WhatsApp inválido (informe DDI + DDD + número)");
                }
            }
            case "contact_email" -> {
                if (value.length() > 255 || !value.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "E-mail de contato inválido");
                }
            }
            default -> {}
        }
    }

    public static boolean isHttpUrl(String raw) {
        try {
            URI u = URI.create(raw);
            String scheme = u.getScheme();
            return ("https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme))
                    && u.getHost() != null && !u.getHost().isBlank();
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
