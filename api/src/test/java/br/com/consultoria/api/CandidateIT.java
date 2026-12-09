package br.com.consultoria.api;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

class CandidateIT extends AbstractIT {
    private static MockMultipartFile file(String content) {
        return new MockMultipartFile("resume", "cv.pdf", "application/pdf", content.getBytes(StandardCharsets.US_ASCII));
    }

    @Test
    void curriculoEmPdfComConsentimentoApareceNoPainel() throws Exception {
        mvc.perform(multipart("/api/public/candidates").file(file("%PDF-1.4 conteudo")).param("name", "Maria Teste")
                .param("email", "maria@teste.com").param("area", "ADMINISTRATIVA").param("consent", "true"))
                .andExpect(status().isCreated());

        String admin = bearer(adminToken());
        mvc.perform(get("/api/admin/candidates").header("Authorization", admin)).andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].name", hasItem("Maria Teste")));
        mvc.perform(get("/api/admin/candidates")).andExpect(status().isUnauthorized());
    }

    @Test
    void rejeitaArquivoQueNaoEPdfESemConsentimento() throws Exception {
        mvc.perform(multipart("/api/public/candidates").file(file("texto qualquer")).param("name", "João")
                .param("email", "joao@teste.com").param("consent", "true")).andExpect(status().isBadRequest());
        mvc.perform(multipart("/api/public/candidates").file(file("%PDF-1.4 x")).param("name", "João")
                .param("email", "joao@teste.com").param("consent", "false")).andExpect(status().isBadRequest());
    }
}
