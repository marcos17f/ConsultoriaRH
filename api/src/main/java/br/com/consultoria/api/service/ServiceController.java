package br.com.consultoria.api.service;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class ServiceController {
    private final ServiceOfferService service;

    public ServiceController(ServiceOfferService service) {
        this.service = service;
    }

    @GetMapping("/api/public/services")
    List<ServiceDto> publicList() {
        return service.publicList();
    }

    @GetMapping("/api/public/services/{slug}")
    ServiceDto publicBySlug(@PathVariable String slug) {
        return service.publicBySlug(slug);
    }

    @GetMapping("/api/admin/services")
    List<ServiceDto> list() {
        return service.adminList();
    }

    @PostMapping("/api/admin/services")
    @ResponseStatus(HttpStatus.CREATED)
    ServiceDto create(@Valid @RequestBody ServiceDto.Save r) {
        return service.create(r);
    }

    @GetMapping("/api/admin/services/{id}")
    ServiceDto get(@PathVariable UUID id) {
        return service.get(id);
    }

    @PutMapping("/api/admin/services/{id}")
    ServiceDto update(@PathVariable UUID id, @Valid @RequestBody ServiceDto.Save r) {
        return service.update(id, r);
    }

    @DeleteMapping("/api/admin/services/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        service.delete(id);
    }

    @PatchMapping("/api/admin/services/reorder")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reorder(@RequestBody List<UUID> ids) {
        service.reorder(ids);
    }

    @PatchMapping("/api/admin/services/{id}/publish")
    ServiceDto publish(@PathVariable UUID id, @RequestBody ServiceDto.Publish r, Authentication a) {
        return service.publish(id, r.published(), UUID.fromString(a.getName()));
    }
}
