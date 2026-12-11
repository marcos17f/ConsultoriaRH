package br.com.consultoria.api.lead;

import br.com.consultoria.api.audit.AuditService;
import br.com.consultoria.api.common.ApiException;
import br.com.consultoria.api.common.Hashing;
import br.com.consultoria.api.common.MailService;
import br.com.consultoria.api.common.RateLimiter;
import br.com.consultoria.api.config.AppProps;
import br.com.consultoria.api.service.ServiceRepository;
import br.com.consultoria.api.user.UserRepository;
import jakarta.persistence.criteria.Predicate;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LeadService {
    public static final ZoneId ZONE = ZoneId.of("America/Sao_Paulo");
    private static final int EXPORT_MAX = 10_000;
    private static final int MAX_SOURCE_LEN = 40;

    private final LeadRepository leads;
    private final LeadNoteRepository notes;
    private final ServiceRepository services;
    private final UserRepository users;
    private final AuditService audit;
    private final RateLimiter limiter;
    private final MailService mail;
    private final AppProps props;

    public LeadService(LeadRepository leads, LeadNoteRepository notes, ServiceRepository services, UserRepository users,
                       AuditService audit, RateLimiter limiter, MailService mail, AppProps props) {
        this.leads = leads;
        this.notes = notes;
        this.services = services;
        this.users = users;
        this.audit = audit;
        this.limiter = limiter;
        this.mail = mail;
        this.props = props;
    }

    // ---------- público ----------

    public void create(LeadDto.Create r, String ip) {
        if (!limiter.tryConsume("lead:" + ip, props.leadRateLimit(), Duration.ofMinutes(10))) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Muitas solicitações. Tente novamente mais tarde");
        }
        if (r.website() != null && !r.website().isBlank()) return; // honeypot: responde 201 e descarta
        String serviceTitle = null;
        if (r.serviceId() != null) {
            serviceTitle = services.findById(r.serviceId()).filter(s -> s.published).map(s -> s.title)
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Serviço inválido"));
        }
        var l = new Lead();
        l.name = r.name().strip();
        l.email = r.email().strip();
        l.phone = r.phone();
        l.company = r.company();
        l.message = r.message();
        l.serviceId = r.serviceId();
        String rawSource = firstNonBlank(r.source(), r.utmSource(), "direct").strip().toLowerCase(Locale.ROOT);
        l.source = rawSource.length() > MAX_SOURCE_LEN ? rawSource.substring(0, MAX_SOURCE_LEN) : rawSource;
        l.utmSource = r.utmSource();
        l.utmMedium = r.utmMedium();
        l.utmCampaign = r.utmCampaign();
        l.landingPage = r.landingPage();
        l.consent = true;
        l.consentAt = Instant.now();
        l.ipHash = Hashing.sha256(props.ipHashSalt() + ip); // nunca o IP cru
        leads.save(l);
        notifyOwner(l, serviceTitle);
    }

    private void notifyOwner(Lead l, String serviceTitle) {
        if (props.leadNotifyTo().isBlank()) return;
        mail.send(props.leadNotifyTo(), "Novo contato: " + l.name,
                "Nome: " + l.name + "\nE-mail: " + l.email + "\nTelefone: " + nz(l.phone) + "\nEmpresa: " + nz(l.company)
                        + "\nServiço: " + nz(serviceTitle) + "\nOrigem: " + l.source + "\n\nMensagem:\n" + l.message
                        + "\n\nVer no painel: " + props.siteUrl() + "/admin/leads/" + l.id);
    }

    // ---------- admin ----------

    public static Specification<Lead> filter(LeadStatus status, UUID serviceId, String source, LocalDate from,
                                             LocalDate to, String q) {
        return (root, query, cb) -> {
            var p = new ArrayList<Predicate>();
            if (status != null) p.add(cb.equal(root.get("status"), status));
            if (serviceId != null) p.add(cb.equal(root.get("serviceId"), serviceId));
            if (source != null && !source.isBlank()) p.add(cb.equal(root.get("source"), source.strip().toLowerCase(Locale.ROOT)));
            if (from != null) p.add(cb.greaterThanOrEqualTo(root.get("createdAt"), from.atStartOfDay(ZONE).toInstant()));
            if (to != null) p.add(cb.lessThan(root.get("createdAt"), to.plusDays(1).atStartOfDay(ZONE).toInstant()));
            if (q != null && !q.isBlank()) {
                String escaped = q.strip().toLowerCase(Locale.ROOT)
                        .replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
                String like = "%" + escaped + "%";
                p.add(cb.or(cb.like(cb.lower(root.get("name")), like, '\\'),
                        cb.like(cb.lower(root.get("email")), like, '\\')));
            }
            return cb.and(p.toArray(Predicate[]::new));
        };
    }

    @Transactional(readOnly = true)
    public Page<LeadDto.Row> list(Specification<Lead> spec, Pageable pageable) {
        var page = leads.findAll(spec, pageable);
        var ids = page.stream().map(l -> l.serviceId).filter(java.util.Objects::nonNull).distinct().toList();
        Map<UUID, String> titles = ids.isEmpty() ? Map.of()
                : services.findAllById(ids).stream().collect(Collectors.toMap(s -> s.id, s -> s.title));
        return page.map(l -> new LeadDto.Row(l.id, l.name, l.email, l.phone, l.company,
                l.serviceId, l.serviceId == null ? null : titles.get(l.serviceId), l.status, l.source, l.createdAt));
    }

    @Transactional(readOnly = true)
    public LeadDto.Detail get(UUID id) {
        var l = find(id);
        var list = notes.findByLeadIdOrderByCreatedAtAsc(id);
        var userIds = list.stream().map(n -> n.userId).distinct().toList();
        Map<UUID, String> names = userIds.isEmpty() ? Map.of()
                : users.findAllById(userIds).stream().collect(Collectors.toMap(u -> u.id, u -> u.name));
        var dtoNotes = list.stream().map(n -> new LeadDto.Note(n.id, names.getOrDefault(n.userId, "—"), n.note, n.createdAt)).toList();
        String serviceTitle = l.serviceId == null ? null : services.findById(l.serviceId).map(s -> s.title).orElse(null);
        return new LeadDto.Detail(l.id, l.name, l.email, l.phone, l.company, l.message, l.serviceId,
                serviceTitle, l.status, l.source, l.utmSource, l.utmMedium, l.utmCampaign,
                l.landingPage, l.consentAt, l.createdAt, dtoNotes);
    }

    @Transactional
    public void updateStatus(UUID id, LeadStatus status, UUID userId) {
        var l = find(id);
        audit.log(userId, "LEAD_STATUS", "lead", id, l.status + " -> " + status);
        l.status = status;
    }

    @Transactional
    public void addNote(UUID id, String text, UUID userId) {
        find(id);
        var n = new LeadNote();
        n.leadId = id;
        n.userId = userId;
        n.note = text;
        notes.save(n);
    }

    @Transactional
    public String exportCsv(Specification<Lead> spec, UUID userId) {
        var titles = services.findAll().stream().collect(Collectors.toMap(s -> s.id, s -> s.title));
        var rows = leads.findAll(spec, PageRequest.of(0, EXPORT_MAX, Sort.by(Sort.Direction.DESC, "createdAt"))).getContent();
        audit.log(userId, "LEAD_EXPORT", "lead", null, "rows=" + rows.size());
        var sb = new StringBuilder("\uFEFFData,Nome,E-mail,Telefone,Empresa,Serviço,Status,Origem,UTM source,UTM medium,UTM campaign,Mensagem\n");
        for (Lead l : rows) {
            String serviceTitle = l.serviceId == null ? null : titles.get(l.serviceId);
            sb.append(String.join(",", csv(l.createdAt.atZone(ZONE).toLocalDateTime().toString()), csv(l.name), csv(l.email),
                    csv(l.phone), csv(l.company), csv(serviceTitle), csv(l.status.name()), csv(l.source),
                    csv(l.utmSource), csv(l.utmMedium), csv(l.utmCampaign), csv(l.message))).append('\n');
        }
        return sb.toString();
    }

    private Lead find(UUID id) {
        return leads.findById(id).orElseThrow(() -> ApiException.notFound("Lead"));
    }

    /** Escapa para CSV e neutraliza fórmulas de planilha (=, +, -, @, |) inclusive com espaços/quebras à esquerda. */
    static String csv(String v) {
        if (v == null) return "";
        if (!v.isEmpty()) {
            char first = v.charAt(0);
            String trimmed = v.stripLeading();
            boolean startsControl = first == '\t' || first == '\r' || first == '\n';
            boolean startsFormula = !trimmed.isEmpty() && "=+-@|".indexOf(trimmed.charAt(0)) >= 0;
            if (startsControl || startsFormula) v = "'" + v;
        }
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }

    private static String nz(String s) {
        return s == null ? "—" : s;
    }

    private static String firstNonBlank(String a, String b, String fallback) {
        return a != null && !a.isBlank() ? a : b != null && !b.isBlank() ? b : fallback;
    }
}
