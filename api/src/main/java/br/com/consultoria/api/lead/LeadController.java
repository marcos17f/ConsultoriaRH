package br.com.consultoria.api.lead;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class LeadController {
    private final LeadService service;

    public LeadController(LeadService service) {
        this.service = service;
    }

    @PostMapping("/api/public/leads")
    @ResponseStatus(HttpStatus.CREATED)
    void create(@Valid @RequestBody LeadDto.Create r, HttpServletRequest req) {
        service.create(r, req.getRemoteAddr());
    }

    @GetMapping("/api/admin/leads")
    Page<LeadDto.Row> list(@RequestParam(required = false) LeadStatus status, @RequestParam(required = false) UUID serviceId,
                           @RequestParam(required = false) String source,
                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                           @RequestParam(required = false) String q,
                           @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return service.list(LeadService.filter(status, serviceId, source, from, to, q), pageable);
    }

    @GetMapping("/api/admin/leads/export")
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<byte[]> export(@RequestParam(required = false) LeadStatus status, @RequestParam(required = false) UUID serviceId,
                                  @RequestParam(required = false) String source,
                                  @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                  @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                                  @RequestParam(required = false) String q, Authentication a) {
        String csv = service.exportCsv(LeadService.filter(status, serviceId, source, from, to, q), UUID.fromString(a.getName()));
        return ResponseEntity.ok().contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"leads.csv\"")
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }

    @GetMapping("/api/admin/leads/{id}")
    LeadDto.Detail get(@PathVariable UUID id) {
        return service.get(id);
    }

    @PatchMapping("/api/admin/leads/{id}/status")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void status(@PathVariable UUID id, @Valid @RequestBody LeadDto.StatusUpdate r, Authentication a) {
        service.updateStatus(id, r.status(), UUID.fromString(a.getName()));
    }

    @PostMapping("/api/admin/leads/{id}/notes")
    @ResponseStatus(HttpStatus.CREATED)
    void note(@PathVariable UUID id, @Valid @RequestBody LeadDto.NoteCreate r, Authentication a) {
        service.addNote(id, r.note(), UUID.fromString(a.getName()));
    }
}
