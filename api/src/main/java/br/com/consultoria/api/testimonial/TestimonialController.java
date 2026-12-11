package br.com.consultoria.api.testimonial;

import br.com.consultoria.api.audit.AuditService;
import br.com.consultoria.api.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
public class TestimonialController {
    public record Dto(UUID id, String author, String role, String text, boolean published, int sortOrder) {
        static Dto from(Testimonial t) {
            return new Dto(t.id, t.author, t.role, t.text, t.published, t.sortOrder);
        }
    }

    public record Save(@NotBlank @Size(max = 120) String author, @Size(max = 120) String role,
                       @NotBlank @Size(max = 600) String text, @NotNull Boolean published, int sortOrder) {}

    private final TestimonialRepository repo;
    private final AuditService audit;

    public TestimonialController(TestimonialRepository repo, AuditService audit) {
        this.repo = repo;
        this.audit = audit;
    }

    @GetMapping("/api/public/testimonials")
    List<Dto> publicList() {
        return repo.findByPublishedTrueOrderBySortOrderAscIdAsc().stream().map(Dto::from).toList();
    }

    @GetMapping("/api/admin/testimonials")
    List<Dto> list() {
        return repo.findAllByOrderBySortOrderAscIdAsc().stream().map(Dto::from).toList();
    }

    @PostMapping("/api/admin/testimonials")
    @ResponseStatus(HttpStatus.CREATED)
    Dto create(@Valid @RequestBody Save r) {
        return Dto.from(repo.save(apply(new Testimonial(), r)));
    }

    @PutMapping("/api/admin/testimonials/{id}")
    Dto update(@PathVariable UUID id, @Valid @RequestBody Save r) {
        var t = repo.findById(id).orElseThrow(() -> ApiException.notFound("Depoimento"));
        return Dto.from(repo.save(apply(t, r)));
    }

    @DeleteMapping("/api/admin/testimonials/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void delete(@PathVariable UUID id, Authentication a) {
        var t = repo.findById(id).orElseThrow(() -> ApiException.notFound("Depoimento"));
        audit.log(UUID.fromString(a.getName()), "TESTIMONIAL_DELETED", "testimonial", id, t.author);
        repo.delete(t);
    }

    private static Testimonial apply(Testimonial t, Save r) {
        t.author = r.author().strip();
        t.role = r.role();
        t.text = r.text();
        t.published = r.published();
        t.sortOrder = r.sortOrder();
        return t;
    }
}
