package br.com.consultoria.api.settings;

import br.com.consultoria.api.common.ApiException;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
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

    public SettingsService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Map<String, String> all() {
        Map<String, String> out = new HashMap<>();
        jdbc.query("select key, value #>> '{}' from site_settings", rs -> {
            if (KEYS.contains(rs.getString(1))) out.put(rs.getString(1), rs.getString(2));
        });
        return out;
    }

    @Transactional
    public Map<String, String> update(Map<String, String> values) {
        values.forEach((k, v) -> {
            if (!KEYS.contains(k)) throw new ApiException(HttpStatus.BAD_REQUEST, "Configuração desconhecida: " + k);
            if (v != null && v.length() > 20000) throw new ApiException(HttpStatus.BAD_REQUEST, "Valor muito longo: " + k);
            jdbc.update("insert into site_settings (key, value) values (?, to_jsonb(?::text)) "
                    + "on conflict (key) do update set value = excluded.value, updated_at = now()", k, v == null ? "" : v);
        });
        return all();
    }
}
