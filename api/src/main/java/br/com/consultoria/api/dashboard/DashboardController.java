package br.com.consultoria.api.dashboard;

import br.com.consultoria.api.common.ApiException;
import br.com.consultoria.api.lead.LeadService;
import br.com.consultoria.api.lead.LeadStatus;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DashboardController {
    static final long MAX_RANGE_DAYS = 366;

    record Count(String name, long count) {}
    record Day(LocalDate date, long count) {}
    record Dashboard(long total, Map<LeadStatus, Long> byStatus, List<Day> daily, List<Count> bySource,
                     List<Count> byService, double conversionRate, long candidates,
                     List<Count> candidatesByArea, long jobsPublished) {}

    private static final String BASE = " from leads l where l.created_at >= ? and l.created_at < ? ";
    private final JdbcTemplate jdbc;

    public DashboardController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    static void validateRange(LocalDate start, LocalDate end) {
        if (start.isAfter(end)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Data inicial não pode ser posterior à data final");
        }
        if (ChronoUnit.DAYS.between(start, end) > MAX_RANGE_DAYS) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "O período máximo permitido é de 1 ano");
        }
    }

    @GetMapping("/api/admin/dashboard")
    @Transactional(readOnly = true)
    Dashboard get(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                  @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        LocalDate end = to != null ? to : LocalDate.now(LeadService.ZONE);
        LocalDate start = from != null ? from : end.minusDays(29);
        validateRange(start, end);
        OffsetDateTime a = start.atStartOfDay(LeadService.ZONE).toOffsetDateTime();
        OffsetDateTime b = end.plusDays(1).atStartOfDay(LeadService.ZONE).toOffsetDateTime();

        Map<LeadStatus, Long> byStatus = new EnumMap<>(LeadStatus.class);
        for (var s : LeadStatus.values()) byStatus.put(s, 0L);
        jdbc.query("select l.status, count(*)" + BASE + "group by l.status", rs -> {
            byStatus.put(LeadStatus.valueOf(rs.getString(1)), rs.getLong(2));
        }, a, b);
        long total = byStatus.values().stream().mapToLong(Long::longValue).sum();

        Map<LocalDate, Long> perDay = new java.util.HashMap<>();
        jdbc.query("select (l.created_at at time zone 'America/Sao_Paulo')::date d, count(*)" + BASE + "group by d",
                rs -> { perDay.put(rs.getObject(1, LocalDate.class), rs.getLong(2)); }, a, b);
        List<Day> daily = new ArrayList<>();
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) daily.add(new Day(d, perDay.getOrDefault(d, 0L)));

        List<Count> bySource = jdbc.query("select coalesce(l.source, 'direct'), count(*)" + BASE
                + "group by 1 order by 2 desc", (rs, i) -> new Count(rs.getString(1), rs.getLong(2)), a, b);
        List<Count> byService = jdbc.query("select coalesce(s.title, 'Sem serviço'), count(*)"
                + " from leads l left join services s on s.id = l.service_id"
                + " where l.created_at >= ? and l.created_at < ? group by 1 order by 2 desc",
                (rs, i) -> new Count(rs.getString(1), rs.getLong(2)), a, b);

        double conversion = total == 0 ? 0 : (double) byStatus.get(LeadStatus.WON) / total;
        List<Count> candidatesByArea = jdbc.query("select coalesce(area, 'NAO_INFORMADA'), count(*) from candidates"
                + " where created_at >= ? and created_at < ? group by 1 order by 2 desc",
                (rs, i) -> new Count(rs.getString(1), rs.getLong(2)), a, b);
        long candidates = candidatesByArea.stream().mapToLong(Count::count).sum();
        Long published = jdbc.queryForObject("select count(*) from jobs where published", Long.class);
        return new Dashboard(total, byStatus, daily, bySource, byService, conversion, candidates,
                candidatesByArea, published == null ? 0L : published);
    }
}
