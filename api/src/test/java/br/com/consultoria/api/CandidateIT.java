package br.com.consultoria.api;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;

class CandidateIT extends AbstractIT {
    private static final String PDF = "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF";

    private static int ip = 0;

    /** Cada envio vem de um IP diferente: o limite é por IP (5 por 10 min) e os testes enviam vários. */
    private static org.springframework.test.web.servlet.request.RequestPostProcessor novoIp() {
        String addr = "10.1.0." + (++ip);
        return r -> {
            r.setRemoteAddr(addr);
            return r;
        };
    }

    private static org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder envio() {
        return (org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder)
                multipart("/api/public/candidates").with(novoIp());
    }

    private static MockMultipartFile file(String content) {
        return new MockMultipartFile("resume", "cv.pdf", "application/pdf", content.getBytes(StandardCharsets.US_ASCII));
    }

    @Test
    void curriculoEmPdfComConsentimentoApareceNoPainel() throws Exception {
        mvc.perform(envio().file(file(PDF)).param("name", "Maria Teste")
                .param("email", "maria@teste.com").param("area", "ADMINISTRATIVA").param("consent", "true"))
                .andExpect(status().isCreated());

        String admin = bearer(adminToken());
        mvc.perform(get("/api/admin/candidates").header("Authorization", admin)).andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].name", hasItem("Maria Teste")));
        mvc.perform(get("/api/admin/candidates")).andExpect(status().isUnauthorized());
    }

    @Test
    void rejeitaArquivoQueNaoEPdfESemConsentimento() throws Exception {
        mvc.perform(envio().file(file("texto qualquer")).param("name", "João")
                .param("email", "joao@teste.com").param("consent", "true")).andExpect(status().isBadRequest());
        mvc.perform(envio().file(file(PDF)).param("name", "João")
                .param("email", "joao@teste.com").param("consent", "false")).andExpect(status().isBadRequest());
    }

    @Test
    void rejeitaPdfComScriptEVagaEmRascunho() throws Exception {
        mvc.perform(envio().file(file(PDF.replace("<<>>", "<</JS (app.alert(1))>>")))
                .param("name", "João").param("email", "joao@teste.com").param("consent", "true"))
                .andExpect(status().isBadRequest());

        String admin = bearer(adminToken());
        String job = mvc.perform(post("/api/admin/jobs").header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Rascunho\",\"description\":\"d\",\"published\":false,\"sortOrder\":0}"))
                .andReturn().getResponse().getContentAsString();
        String id = com.jayway.jsonpath.JsonPath.read(job, "$.id");
        mvc.perform(envio().file(file(PDF)).param("name", "João")
                .param("email", "joao@teste.com").param("consent", "true").param("jobId", id))
                .andExpect(status().isBadRequest());
    }

    @Test
    void curriculoBaixaComoAnexoEExclusaoRemoveOArquivo() throws Exception {
        mvc.perform(envio().file(file(PDF)).param("name", "Ana Download")
                .param("email", "ana@teste.com").param("consent", "true")).andExpect(status().isCreated());
        String admin = bearer(adminToken());
        String list = mvc.perform(get("/api/admin/candidates").header("Authorization", admin)).andReturn().getResponse().getContentAsString();
        java.util.List<String> ids = com.jayway.jsonpath.JsonPath.read(list, "$.content[?(@.name=='Ana Download')].id");
        String id = ids.get(0);

        mvc.perform(get("/api/admin/candidates/" + id + "/resume").header("Authorization", admin)).andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", org.hamcrest.Matchers.startsWith("attachment")));
        mvc.perform(delete("/api/admin/candidates/" + id).header("Authorization", admin)).andExpect(status().isNoContent());
        mvc.perform(get("/api/admin/candidates/" + id + "/resume").header("Authorization", admin)).andExpect(status().isNotFound());
    }
}
