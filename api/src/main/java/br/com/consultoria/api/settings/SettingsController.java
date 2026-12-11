package br.com.consultoria.api.settings;

import java.util.Map;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class SettingsController {
    private final SettingsService service;

    public SettingsController(SettingsService service) {
        this.service = service;
    }

    @GetMapping({"/api/public/settings", "/api/admin/settings"})
    Map<String, String> get() {
        return service.all();
    }

    @PutMapping("/api/admin/settings")
    @PreAuthorize("hasRole('ADMIN')")
    Map<String, String> put(@RequestBody Map<String, String> values, Authentication a) {
        return service.update(values, UUID.fromString(a.getName()));
    }
}
