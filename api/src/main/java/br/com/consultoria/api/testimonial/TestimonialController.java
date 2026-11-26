package br.com.consultoria.api.testimonial;

import br.com.consultoria.api.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class TestimonialController {
    public record Dto(UUID id, String author, String role, String text, boolean published, int sortOrder) {
        static Dto from(Testimonial t) {
            return new Dto(t.id, t.author, t.role, t.text, t.published, t.sortOrder);
        }
    }

    public record Save(@NotBlank @Size(max = 120) String author, @Size(max = 120) String role,
                       @NotBlank @Size(max = 600) String text, boolean published, int sortOrder) {}

    private final TestimonialRepository repo;

    public TestimonialController(TestimonialRepository repo) {
        this.repo = repo;
    }

    @GetMapping("/api/public/testimonials")
    List<Dto> publicList() {
        return repo.findByPublishedTrueOrderBySortOrderAsc().stream().map(Dto::from).toList();
    }

    @GetMapping("/api/admin/testimonials")
    List<Dto> list() {
        return repo.findAllByOrderBySortOrderAsc().stream().map(Dto::from).toList();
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
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        repo.deleteById(id);
    }

    private static Testimonial apply(Testimonial t, Save r) {
        t.author = r.author();
        t.role = r.role();
        t.text = r.text();
        t.published = r.published();
        t.sortOrder = r.sortOrder();
        return t;
    }
}
