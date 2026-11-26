package br.com.consultoria.api;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;

class LeadIT extends AbstractIT {
    @Autowired
    JdbcTemplate jdbc;

    private String json(String email, boolean consent, String website) {
        return """
                {"name":"Maria","email":"%s","message":"Quero saber mais","consent":%s,"website":"%s",
                 "utmSource":"LinkedIn","landingPage":"/servicos"}""".formatted(email, consent, website);
    }

    private void send(String body, String ip, int expected) throws Exception {
        mvc.perform(fromIp(post("/api/public/leads"), ip).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().is(expected));
    }

    @Test
    void leadValidoApareceNoPainelEGuardaSoOHashDoIp() throws Exception {
        String email = "ok-" + UUID.randomUUID() + "@x.com";
        send(json(email, true, ""), "10.1.0.1", 201);

        mvc.perform(get("/api/admin/leads").param("q", email).header("Authorization", bearer(adminToken())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].status").value("NEW"))
                .andExpect(jsonPath("$.content[0].source").value("linkedin"));

        String hash = jdbc.queryForObject("select ip_hash from leads where email = ?", String.class, email);
        org.junit.jupiter.api.Assertions.assertEquals(64, hash.length());
        org.junit.jupiter.api.Assertions.assertNotEquals("10.1.0.1", hash);
    }

    @Test
    void semConsentimentoRetorna400ComErroDeCampo() throws Exception {
        mvc.perform(fromIp(post("/api/public/leads"), "10.1.0.2").contentType(MediaType.APPLICATION_JSON)
                        .content(json("a@x.com", false, "")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("consent"));
    }

    @Test
    void honeypotPreenchidoResponde201ENaoGrava() throws Exception {
        String email = "bot-" + UUID.randomUUID() + "@x.com";
        send(json(email, true, "http://spam"), "10.1.0.3", 201);
        org.junit.jupiter.api.Assertions.assertEquals(0,
                jdbc.queryForObject("select count(*) from leads where email = ?", Integer.class, email));
    }

    @Test
    void rateLimitBloqueiaA6aRequisicaoDoMesmoIp() throws Exception {
        for (int i = 0; i < 5; i++) send(json("rl" + i + "@x.com", true, ""), "10.1.0.4", 201);
        send(json("rl6@x.com", true, ""), "10.1.0.4", 429);
    }

    @Test
    void servicoInexistenteRetorna400() throws Exception {
        String body = json("s@x.com", true, "").replace("\"consent\"", "\"serviceId\":\"" + UUID.randomUUID() + "\",\"consent\"");
        send(body, "10.1.0.5", 400);
    }

    @Test
    void filtrosStatusNotasDashboardECsv() throws Exception {
        String email = "flow-" + UUID.randomUUID() + "@x.com";
        send(json(email, true, ""), "10.1.0.6", 201);
        String admin = bearer(adminToken());
        String list = mvc.perform(get("/api/admin/leads").param("q", email).header("Authorization", admin))
                .andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(list, "$.content[0].id");

        mvc.perform(patch("/api/admin/leads/" + id + "/status").header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"WON\"}")).andExpect(status().isNoContent());
        mvc.perform(post("/api/admin/leads/" + id + "/notes").header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON).content("{\"note\":\"Ligar amanhã\"}")).andExpect(status().isCreated());

        mvc.perform(get("/api/admin/leads").param("q", email).param("status", "WON").header("Authorization", admin))
                .andExpect(jsonPath("$.content", hasSize(1)));
        mvc.perform(get("/api/admin/leads").param("q", email).param("status", "LOST").header("Authorization", admin))
                .andExpect(jsonPath("$.content", hasSize(0)));
        mvc.perform(get("/api/admin/leads/" + id).header("Authorization", admin))
                .andExpect(jsonPath("$.notes[0].note").value("Ligar amanhã"))
                .andExpect(jsonPath("$.notes[0].author").value("Administrador"));
        org.junit.jupiter.api.Assertions.assertEquals(1,
                jdbc.queryForObject("select count(*) from audit_log where entity_id = ?::uuid and action = 'LEAD_STATUS'", Integer.class, id));

        mvc.perform(get("/api/admin/dashboard").header("Authorization", admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.byStatus.WON", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.daily", hasSize(30)))
                .andExpect(jsonPath("$.conversionRate", greaterThanOrEqualTo(0.0)));

        mvc.perform(get("/api/admin/leads/export").header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(content().string(containsString(email)));
        mvc.perform(get("/api/admin/leads/export").header("Authorization", bearer(editorToken())))
                .andExpect(status().isForbidden());
    }

    @Test
    void ordenacaoInvalidaRetorna400() throws Exception {
        mvc.perform(get("/api/admin/leads").param("sort", "naoExiste").header("Authorization", bearer(adminToken())))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message", not("")));
    }
}
