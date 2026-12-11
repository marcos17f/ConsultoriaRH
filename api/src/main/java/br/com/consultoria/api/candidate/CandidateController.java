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
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/** Banco de talentos: currículos em PDF enviados pelo site, com consentimento LGPD. */
@RestController
public class CandidateController {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(CandidateController.class);
    private static final long MAX = 2L * 1024 * 1024;
    private static final Pattern PDF_HEX = Pattern.compile("#([0-9A-Fa-f]{2})");
    private static final Pattern DANGEROUS_PDF_NAMES = Pattern.compile(
            "/(JavaScript|JS|Launch|EmbeddedFile|RichMedia|SubmitForm|OpenAction|AA|XFA)(?=[\\s/<>\\[\\]()%])");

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

    /** Diretório privado dedicado (fora de /uploads): nunca servido estaticamente. */
    private Path dir() {
        return Path.of(props.resumeDir()).toAbsolutePath().normalize();
    }

    private Path resolveSafe(String fileName) {
        Path base = dir();
        Path file = base.resolve(fileName).normalize();
        if (!file.startsWith(base)) {
            throw ApiException.notFound("Arquivo do currículo");
        }
        return file;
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
        String cleanName = name.strip();
        String cleanEmail = email.strip();
        if (cleanName.isBlank() || cleanName.length() > 120 || cleanEmail.length() > 255
                || !cleanEmail.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Informe nome e e-mail válidos");
        }
        String cleanArea = area == null ? null : area.strip().toUpperCase(Locale.ROOT);
        if (cleanArea != null && !cleanArea.isBlank() && !cleanArea.equals("ADMINISTRATIVA") && !cleanArea.equals("OPERACIONAL")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Área inválida");
        }
        if (resume.isEmpty() || resume.getSize() > MAX) throw new ApiException(HttpStatus.BAD_REQUEST, "Currículo vazio ou maior que 2 MB");
        byte[] b = resume.getBytes();
        if (!looksLikePdf(b)) throw new ApiException(HttpStatus.BAD_REQUEST, "Envie o currículo em PDF válido, sem scripts ou anexos");
        if (jobId != null && !jobs.existsByIdAndPublishedTrue(jobId)) throw new ApiException(HttpStatus.BAD_REQUEST, "Vaga inválida");

        Files.createDirectories(dir());
        String file = UUID.randomUUID() + ".pdf"; // nome gerado: ignora o nome enviado pelo cliente
        Path target = resolveSafe(file);
        Files.write(target, b);
        var c = new Candidate();
        c.name = cleanName;
        c.email = cleanEmail;
        c.phone = trim(phone, 30);
        c.city = trim(city, 120);
        c.area = cleanArea == null || cleanArea.isBlank() ? null : cleanArea;
        c.jobId = jobId;
        c.message = trim(message, 1000);
        c.resumeFile = file;
        c.consent = true;
        c.consentAt = Instant.now();
        c.ipHash = Hashing.sha256(props.ipHashSalt() + ip); // nunca o IP cru
        try {
            repo.save(c);
        } catch (RuntimeException e) {
            Files.deleteIfExists(target); // sem linha no banco, o PDF seria um dado pessoal órfão
            throw e;
        }
    }

    @GetMapping("/api/admin/candidates")
    @Transactional(readOnly = true)
    Page<Row> list(@RequestParam(required = false) Candidate.Status status,
                   @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        var page = status == null ? repo.findAll(pageable)
                : repo.findAll((root, q, cb) -> cb.equal(root.get("status"), status), pageable);
        var titles = new HashMap<UUID, String>();
        var jobIds = page.stream().map(c -> c.jobId).filter(java.util.Objects::nonNull).distinct().toList();
        if (!jobIds.isEmpty()) {
            jobs.findAllById(jobIds).forEach(j -> titles.put(j.id, j.title));
        }
        return page.map(c -> new Row(c.id, c.name, c.email, c.phone, c.city, c.area, c.jobId, titles.get(c.jobId),
                c.message, c.status, c.consentAt, c.createdAt));
    }

    @GetMapping("/api/admin/candidates/{id}/resume")
    @Transactional
    ResponseEntity<Resource> resume(@PathVariable UUID id, Authentication a) {
        var c = find(id);
        Path file = resolveSafe(c.resumeFile);
        if (!Files.isRegularFile(file)) throw ApiException.notFound("Arquivo do currículo");
        audit.log(UUID.fromString(a.getName()), "CANDIDATE_RESUME_DOWNLOAD", "candidate", id, null);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"curriculo.pdf\"") // nunca abre no navegador
                .header("X-Content-Type-Options", "nosniff")
                .header("Content-Security-Policy", "default-src 'none'; sandbox")
                .body(new FileSystemResource(file));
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
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void delete(@PathVariable UUID id, Authentication a) {
        var c = find(id);
        Path file = resolveSafe(c.resumeFile);
        audit.log(UUID.fromString(a.getName()), "CANDIDATE_DELETE", "candidate", id, null); // LGPD: exclusão a pedido do titular
        repo.delete(c);
        repo.flush();
        // Só apaga o arquivo após o commit da transação (garante consistência entre banco, audit_log e disco)
        Runnable removeFile = () -> {
            try {
                Files.deleteIfExists(file);
            } catch (IOException e) {
                log.error("Candidato {} excluído, mas o PDF {} não foi removido: apague manualmente", id, c.resumeFile, e);
            }
        };
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    removeFile.run();
                }
            });
        } else {
            removeFile.run();
        }
    }

    private Candidate find(UUID id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Candidato"));
    }

    /**
     * Valida estrutura básica de PDF (assinatura %PDF- e %%EOF) e rejeita dicionários/ações perigosas
     * apenas fora de streams binários (evita falso positivo em imagens comprimidas e decodifica hex-escaping #XX).
     */
    static boolean looksLikePdf(byte[] b) {
        if (b.length < 8 || b[0] != '%' || b[1] != 'P' || b[2] != 'D' || b[3] != 'F' || b[4] != '-') return false;
        String text = new String(b, StandardCharsets.ISO_8859_1);
        if (!text.substring(Math.max(0, text.length() - 1024)).contains("%%EOF")) return false;
        String structural = stripStreams(text);
        String decoded = decodePdfHexNames(structural);
        return !DANGEROUS_PDF_NAMES.matcher(decoded).find();
    }

    private static String stripStreams(String pdf) {
        StringBuilder out = new StringBuilder(pdf.length() / 2);
        int pos = 0;
        int len = pdf.length();
        while (pos < len) {
            int start = pdf.indexOf("stream", pos);
            if (start < 0) {
                out.append(pdf, pos, len);
                break;
            }
            boolean precededOk = start == 0 || !Character.isLetterOrDigit(pdf.charAt(start - 1));
            int after = start + 6;
            boolean followedByEol = after < len && (pdf.charAt(after) == '\n' || pdf.charAt(after) == '\r');
            if (!precededOk || !followedByEol) {
                out.append(pdf, pos, after);
                pos = after;
                continue;
            }
            out.append(pdf, pos, start);
            int end = pdf.indexOf("endstream", after);
            if (end < 0) {
                out.append(pdf, start, len);
                break;
            }
            pos = end + 9;
        }
        return out.toString();
    }

    private static String decodePdfHexNames(String s) {
        if (!s.contains("#")) return s;
        Matcher m = PDF_HEX.matcher(s);
        StringBuilder sb = new StringBuilder(s.length());
        while (m.find()) {
            char c = (char) Integer.parseInt(m.group(1), 16);
            m.appendReplacement(sb, Matcher.quoteReplacement(String.valueOf(c)));
        }
        m.appendTail(sb);
        return sb.toString();
    }

    private static String trim(String s, int max) {
        if (s == null || s.isBlank()) return null;
        s = s.strip();
        return s.length() > max ? s.substring(0, max) : s;
    }
}
