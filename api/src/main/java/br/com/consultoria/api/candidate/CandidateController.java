package br.com.consultoria.api.candidate;

import br.com.consultoria.api.audit.AuditService;
import br.com.consultoria.api.common.ApiException;
import br.com.consultoria.api.common.Hashing;
import br.com.consultoria.api.common.RateLimiter;
import br.com.consultoria.api.config.AppProps;
import br.com.consultoria.api.job.JobRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/** Banco de talentos: currículos em PDF enviados pelo site, com consentimento LGPD. */
@RestController
public class CandidateController {
    private static final long MAX = 2L * 1024 * 1024;

    public record Row(UUID id, String name, String email, String phone, String city, String area, UUID jobId,
                      String jobTitle, String message, Candidate.Status status, Instant consentAt, Instant createdAt) {}

    public record StatusUpdate(@NotNull Candidate.Status status) {}

    private final CandidateRepository repo;
    private final JobRepository jobs;
    private final AppProps props;
    private final RateLimiter limiter;
    private final AuditService audit;

    public CandidateController(CandidateRepository repo, JobRepository jobs, AppProps props, RateLimiter limiter,
                               AuditService audit) {
        this.repo = repo;
        this.jobs = jobs;
        this.props = props;
        this.limiter = limiter;
        this.audit = audit;
    }

    /** Subpasta do volume de uploads (persistente), bloqueada em /uploads pela SecurityConfig: só o painel baixa. */
    private Path dir() {
        return Path.of(props.uploadDir(), "curriculos").toAbsolutePath();
    }

    @PostMapping(value = "/api/public/candidates", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    void create(@RequestParam String name, @RequestParam String email, @RequestParam(required = false) String phone,
                @RequestParam(required = false) String city, @RequestParam(required = false) String area,
                @RequestParam(required = false) UUID jobId, @RequestParam(required = false) String message,
                @RequestParam boolean consent, @RequestParam(required = false) String website,
                @RequestParam("resume") MultipartFile resume, HttpServletRequest req) throws IOException {
        String ip = req.getRemoteAddr();
        if (!limiter.tryConsume("candidate:" + ip, props.leadRateLimit(), Duration.ofMinutes(10))) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Muitos envios. Tente novamente mais tarde");
        }
        if (website != null && !website.isBlank()) return; // honeypot: responde 201 e descarta
        if (!consent) throw new ApiException(HttpStatus.BAD_REQUEST, "É necessário aceitar a política de privacidade");
        if (name.isBlank() || name.length() > 120 || email.length() > 255 || !email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Informe nome e e-mail válidos");
        }
        if (area != null && !area.isBlank() && !area.equals("ADMINISTRATIVA") && !area.equals("OPERACIONAL")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Área inválida");
        }
        if (resume.isEmpty() || resume.getSize() > MAX) throw new ApiException(HttpStatus.BAD_REQUEST, "Currículo vazio ou maior que 2 MB");
        byte[] b = resume.getBytes();
        if (b.length < 5 || b[0] != '%' || b[1] != 'P' || b[2] != 'D' || b[3] != 'F' || b[4] != '-') { // valida pelo conteúdo
            throw new ApiException(HttpStatus.BAD_REQUEST, "Envie o currículo em PDF");
        }
        if (jobId != null && !jobs.existsById(jobId)) throw new ApiException(HttpStatus.BAD_REQUEST, "Vaga inválida");

        Files.createDirectories(dir());
        String file = UUID.randomUUID() + ".pdf"; // nome gerado: ignora o nome enviado pelo cliente
        Files.write(dir().resolve(file), b);
        var c = new Candidate();
        c.name = name.strip();
        c.email = email.strip();
        c.phone = trim(phone, 30);
        c.city = trim(city, 120);
        c.area = area == null || area.isBlank() ? null : area;
        c.jobId = jobId;
        c.message = trim(message, 1000);
        c.resumeFile = file;
        c.consent = true;
        c.consentAt = Instant.now();
        c.ipHash = Hashing.sha256(props.ipHashSalt() + ip); // nunca o IP cru
        repo.save(c);
    }

    @GetMapping("/api/admin/candidates")
    Page<Row> list(@RequestParam(required = false) Candidate.Status status,
                   @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        var titles = new HashMap<UUID, String>();
        jobs.findAll().forEach(j -> titles.put(j.id, j.title));
        var page = status == null ? repo.findAll(pageable)
                : repo.findAll((root, q, cb) -> cb.equal(root.get("status"), status), pageable);
        return page.map(c -> new Row(c.id, c.name, c.email, c.phone, c.city, c.area, c.jobId, titles.get(c.jobId),
                c.message, c.status, c.consentAt, c.createdAt));
    }

    @GetMapping("/api/admin/candidates/{id}/resume")
    ResponseEntity<byte[]> resume(@PathVariable UUID id) throws IOException {
        var c = find(id);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"curriculo.pdf\"")
                .header("X-Content-Type-Options", "nosniff")
                .body(Files.readAllBytes(dir().resolve(c.resumeFile)));
    }

    @PatchMapping("/api/admin/candidates/{id}/status")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void status(@PathVariable UUID id, @Valid @RequestBody StatusUpdate r, Authentication a) {
        var c = find(id);
        audit.log(UUID.fromString(a.getName()), "CANDIDATE_STATUS", "candidate", id, c.status + " -> " + r.status());
        c.status = r.status();
    }

    @DeleteMapping("/api/admin/candidates/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void delete(@PathVariable UUID id, Authentication a) throws IOException {
        var c = find(id);
        audit.log(UUID.fromString(a.getName()), "CANDIDATE_DELETE", "candidate", id, null); // LGPD: exclusão a pedido do titular
        repo.delete(c);
        Files.deleteIfExists(dir().resolve(c.resumeFile));
    }

    private Candidate find(UUID id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Candidato"));
    }

    private static String trim(String s, int max) {
        if (s == null || s.isBlank()) return null;
        s = s.strip();
        return s.length() > max ? s.substring(0, max) : s;
    }
}
