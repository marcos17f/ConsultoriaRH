package br.com.consultoria.api;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class JobIT extends AbstractIT {
    private static String body(String title, String area, boolean published) {
        return "{\"title\":\"%s\",\"contractType\":\"CLT\",%s\"description\":\"Descrição\",\"published\":%s,\"sortOrder\":0}"
                .formatted(title, area == null ? "" : "\"area\":\"" + area + "\",", published);
    }

    @Test
    void vagaGuardaAreaESoPublicadasAparecemNoSite() throws Exception {
        String admin = bearer(adminToken());
        mvc.perform(post("/api/admin/jobs").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content(body("Auxiliar Administrativo", "ADMINISTRATIVA", true))).andExpect(status().isCreated())
                .andExpect(jsonPath("$.area").value("ADMINISTRATIVA"));
        mvc.perform(post("/api/admin/jobs").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content(body("Rascunho Operacional", "OPERACIONAL", false))).andExpect(status().isCreated());

        mvc.perform(get("/api/public/jobs")).andExpect(status().isOk())
                .andExpect(jsonPath("$[*].title", hasItem("Auxiliar Administrativo")))
                .andExpect(jsonPath("$[?(@.title=='Rascunho Operacional')]").isEmpty());
    }

    @Test
    void rejeitaAreaInvalidaEExigeLoginNoAdmin() throws Exception {
        String admin = bearer(adminToken());
        mvc.perform(post("/api/admin/jobs").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content(body("Qualquer", "FINANCEIRO", true))).andExpect(status().isBadRequest());
        mvc.perform(post("/api/admin/jobs").contentType(MediaType.APPLICATION_JSON).content(body("X", null, true)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void pastaDeCurriculosNaoEServidaPublicamente() throws Exception {
        mvc.perform(get("/uploads/curriculos/qualquer.pdf")).andExpect(status().is4xxClientError());
    }
}
