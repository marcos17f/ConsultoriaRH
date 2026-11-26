package br.com.consultoria.api;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class TestimonialIT extends AbstractIT {
    @Test
    void soDepoimentosPublicadosAparecemNoSite() throws Exception {
        String admin = bearer(adminToken());
        mvc.perform(post("/api/admin/testimonials").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content("{\"author\":\"Ana Pública\",\"text\":\"Ótimo!\",\"published\":true}")).andExpect(status().isCreated());
        mvc.perform(post("/api/admin/testimonials").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content("{\"author\":\"Rascunho\",\"text\":\"Em revisão\",\"published\":false}")).andExpect(status().isCreated());

        mvc.perform(get("/api/public/testimonials")).andExpect(status().isOk())
                .andExpect(jsonPath("$[*].author", hasItem("Ana Pública")))
                .andExpect(jsonPath("$[?(@.author=='Rascunho')]").isEmpty());
        mvc.perform(get("/api/admin/testimonials")).andExpect(status().isUnauthorized());
    }
}
