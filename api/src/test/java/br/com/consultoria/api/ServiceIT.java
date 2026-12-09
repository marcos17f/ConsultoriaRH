package br.com.consultoria.api;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

class ServiceIT extends AbstractIT {
    private String body(String slug, String title) {
        return """
                {"slug":"%s","area":"MARKETING","title":"%s","summary":"Resumo","description":"## Texto",
                 "benefits":["A","B"]}""".formatted(slug, title);
    }

    @Test
    void crudPublicacaoEOcultacaoNoSitePublico() throws Exception {
        String admin = bearer(adminToken());
        String slug = "svc-" + UUID.randomUUID().toString().substring(0, 8);

        String created = mvc.perform(post("/api/admin/services").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(body(slug, "Marketing")))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.published").value(false))
                .andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(created, "$.id");

        // não publicado: 404 no público e fora da lista
        mvc.perform(get("/api/public/services/" + slug)).andExpect(status().isNotFound());
        mvc.perform(get("/api/public/services")).andExpect(jsonPath("$[*].slug", not(hasItem(slug))));

        mvc.perform(patch("/api/admin/services/" + id + "/publish").header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON).content("{\"published\":true}")).andExpect(status().isOk());
        mvc.perform(get("/api/public/services/" + slug)).andExpect(status().isOk())
                .andExpect(jsonPath("$.benefits[1]").value("B"));
        mvc.perform(get("/api/public/services")).andExpect(jsonPath("$[*].slug", hasItem(slug)));

        mvc.perform(put("/api/admin/services/" + id).header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON).content(body(slug, "Marketing 2")))
                .andExpect(jsonPath("$.title").value("Marketing 2"));

        mvc.perform(delete("/api/admin/services/" + id).header("Authorization", admin)).andExpect(status().isNoContent());
        mvc.perform(get("/api/public/services/" + slug)).andExpect(status().isNotFound());
    }

    @Test
    void slugDuplicadoRetorna409ESlugInvalidoRetorna400() throws Exception {
        String admin = bearer(adminToken());
        mvc.perform(post("/api/admin/services").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content(body("recrutamento-e-selecao", "Duplicado"))).andExpect(status().isConflict());
        mvc.perform(post("/api/admin/services").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content(body("Slug Inválido", "X"))).andExpect(status().isBadRequest());
    }

    @Test
    void reordenaServicos() throws Exception {
        String admin = bearer(adminToken());
        String a = JsonPath.read(mvc.perform(post("/api/admin/services").header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON).content(body("ord-a-" + UUID.randomUUID(), "A")))
                .andReturn().getResponse().getContentAsString(), "$.id");
        String b = JsonPath.read(mvc.perform(post("/api/admin/services").header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON).content(body("ord-b-" + UUID.randomUUID(), "B")))
                .andReturn().getResponse().getContentAsString(), "$.id");
        String all = mvc.perform(get("/api/admin/services").header("Authorization", admin)).andReturn().getResponse().getContentAsString();
        java.util.List<String> ids = new java.util.ArrayList<>(JsonPath.read(all, "$[*].id"));
        ids.remove(a);
        ids.remove(b);
        ids.add(0, b); // B passa a ser o primeiro
        ids.add(1, a);
        String json = ids.stream().map(i -> "\"" + i + "\"").collect(java.util.stream.Collectors.joining(",", "[", "]"));
        mvc.perform(patch("/api/admin/services/reorder").header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON).content(json)).andExpect(status().isNoContent());
        mvc.perform(get("/api/admin/services").header("Authorization", admin))
                .andExpect(jsonPath("$[0].id").value(b)).andExpect(jsonPath("$[1].id").value(a));
    }

    @Test
    void settingsPublicasEEdicaoSoDoAdmin() throws Exception {
        mvc.perform(get("/api/public/settings")).andExpect(status().isOk()).andExpect(jsonPath("$.brand_name").isNotEmpty());
        mvc.perform(put("/api/admin/settings").header("Authorization", bearer(adminToken()))
                .contentType(MediaType.APPLICATION_JSON).content("{\"tagline\":\"Nova frase\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.tagline").value("Nova frase"));
        mvc.perform(put("/api/admin/settings").header("Authorization", bearer(adminToken()))
                .contentType(MediaType.APPLICATION_JSON).content("{\"chave_estranha\":\"x\"}")).andExpect(status().isBadRequest());
    }

    @Test
    void uploadValidaOTipoPeloConteudo() throws Exception {
        String admin = bearer(adminToken());
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0, 0, 0};
        mvc.perform(MockMvcRequestBuilders.multipart("/api/admin/uploads")
                        .file(new MockMultipartFile("file", "x.png", "image/png", png)).header("Authorization", admin))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.url").isNotEmpty());
        // extensão e Content-Type de imagem, mas conteúdo não é imagem
        mvc.perform(MockMvcRequestBuilders.multipart("/api/admin/uploads")
                        .file(new MockMultipartFile("file", "x.png", "image/png", "<script>alert(1)</script>".getBytes()))
                        .header("Authorization", admin))
                .andExpect(status().isBadRequest());
    }
}
