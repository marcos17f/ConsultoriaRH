package br.com.consultoria.api.settings;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import br.com.consultoria.api.common.ApiException;
import org.junit.jupiter.api.Test;

class SettingsValidationTest {
    @Test
    void validaUrlsRedesWhatsappEEmail() {
        assertDoesNotThrow(() -> SettingsService.validateValue("instagram", "https://instagram.com/integra"));
        assertDoesNotThrow(() -> SettingsService.validateValue("og_image_url", "/uploads/capa.png"));
        assertDoesNotThrow(() -> SettingsService.validateValue("whatsapp_number", "5511960677776"));
        assertDoesNotThrow(() -> SettingsService.validateValue("contact_email", "contato@integra.com.br"));

        assertThrows(ApiException.class, () -> SettingsService.validateValue("instagram", "javascript:alert(1)"));
        assertThrows(ApiException.class, () -> SettingsService.validateValue("linkedin", "data:text/html,<script>"));
        assertThrows(ApiException.class, () -> SettingsService.validateValue("og_image_url", "ftp://evil.com/x.png"));
        assertThrows(ApiException.class, () -> SettingsService.validateValue("whatsapp_number", "123"));
        assertThrows(ApiException.class, () -> SettingsService.validateValue("contact_email", "nao-e-email"));
    }
}
