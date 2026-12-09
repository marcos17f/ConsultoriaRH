package br.com.consultoria.api.job;

import br.com.consultoria.api.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class JobController {
    public record Dto(UUID id, String title, String location, String contractType, String area, String description,
                      boolean published, int sortOrder) {
        static Dto from(Job j) {
            return new Dto(j.id, j.title, j.location, j.contractType, j.area, j.description, j.published, j.sortOrder);
        }
    }

    public record Save(@NotBlank @Size(max = 160) String title, @Size(max = 120) String location,
                       @Size(max = 60) String contractType,
                       @Pattern(regexp = "ADMINISTRATIVA|OPERACIONAL") String area, @NotBlank @Size(max = 2000) String description,
                       boolean published, int sortOrder) {}

    private final JobRepository repo;

    public JobController(JobRepository repo) {
        this.repo = repo;
    }

    @GetMapping("/api/public/jobs")
    List<Dto> publicList() {
        return repo.findByPublishedTrueOrderBySortOrderAsc().stream().map(Dto::from).toList();
    }

    @GetMapping("/api/admin/jobs")
    List<Dto> list() {
        return repo.findAllByOrderBySortOrderAsc().stream().map(Dto::from).toList();
    }

    @PostMapping("/api/admin/jobs")
    @ResponseStatus(HttpStatus.CREATED)
    Dto create(@Valid @RequestBody Save r) {
        return Dto.from(repo.save(apply(new Job(), r)));
    }

    @PutMapping("/api/admin/jobs/{id}")
    Dto update(@PathVariable UUID id, @Valid @RequestBody Save r) {
        var j = repo.findById(id).orElseThrow(() -> ApiException.notFound("Vaga"));
        return Dto.from(repo.save(apply(j, r)));
    }

    @DeleteMapping("/api/admin/jobs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        repo.deleteById(id);
    }

    private static Job apply(Job j, Save r) {
        j.title = r.title();
        j.location = r.location();
        j.contractType = r.contractType();
        j.area = r.area();
        j.description = r.description();
        j.published = r.published();
        j.sortOrder = r.sortOrder();
        return j;
    }
}
