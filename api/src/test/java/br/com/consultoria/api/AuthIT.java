package br.com.consultoria.api;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class AuthIT extends AbstractIT {
    private static final String LOGIN = "{\"email\":\"admin@test.local\",\"password\":\"%s\"}";

    @Test
    void loginDevolveTokenECookieHttpOnly() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(LOGIN.formatted("admin12345")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(header().string("Set-Cookie", containsString("HttpOnly")))
                .andExpect(header().string("Set-Cookie", containsString("SameSite=Lax")));
    }

    @Test
    void senhaErradaRetorna401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(LOGIN.formatted("errada123")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refreshRotacionaEOTokenAntigoNaoVale() throws Exception {
        var res = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(LOGIN.formatted("admin12345")))
                .andReturn().getResponse();
        Cookie old = res.getCookie("refresh_token");

        var refreshed = mvc.perform(post("/api/auth/refresh").cookie(old)).andExpect(status().isOk())
                .andReturn().getResponse();
        Cookie novo = refreshed.getCookie("refresh_token");
        org.junit.jupiter.api.Assertions.assertNotEquals(old.getValue(), novo.getValue());

        mvc.perform(post("/api/auth/refresh").cookie(old)).andExpect(status().isUnauthorized());

        mvc.perform(post("/api/auth/logout").cookie(novo)).andExpect(status().isNoContent());
        mvc.perform(post("/api/auth/refresh").cookie(novo)).andExpect(status().isUnauthorized());
    }

    @Test
    void meExigeTokenEAdminRoutesRecusamSemToken() throws Exception {
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/leads")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me").header("Authorization", bearer(adminToken())))
                .andExpect(status().isOk()).andExpect(jsonPath("$.role").value("ADMIN"));
        mvc.perform(get("/api/admin/leads").header("Authorization", "Bearer lixo")).andExpect(status().isUnauthorized());
    }

    @Test
    void editorNaoAcessaConfiguracoesNemUsuarios() throws Exception {
        String editor = bearer(editorToken());
        mvc.perform(get("/api/admin/users").header("Authorization", editor)).andExpect(status().isForbidden());
        mvc.perform(put("/api/admin/settings").header("Authorization", editor).contentType(MediaType.APPLICATION_JSON)
                .content("{\"brand_name\":\"X\"}")).andExpect(status().isForbidden());
        mvc.perform(get("/api/admin/leads").header("Authorization", editor)).andExpect(status().isOk());
    }

    @Test
    void bloqueiaApos5FalhasDeLogin() throws Exception {
        String body = "{\"email\":\"alvo@test.local\",\"password\":\"x\"}";
        for (int i = 0; i < 5; i++) {
            mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isUnauthorized());
        }
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isTooManyRequests());
    }

    @Test
    void naoDesativaOUltimoAdmin() throws Exception {
        String admin = bearer(adminToken());
        String me = mvc.perform(get("/api/auth/me").header("Authorization", admin)).andReturn().getResponse().getContentAsString();
        String id = com.jayway.jsonpath.JsonPath.read(me, "$.id");
        mvc.perform(put("/api/admin/users/" + id).header("Authorization", admin).contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Administrador\",\"role\":\"ADMIN\",\"active\":false}")).andExpect(status().isConflict());
    }

    @Test
    void esqueciSenhaSempreResponde202() throws Exception {
        mvc.perform(post("/api/auth/forgot-password").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"naoexiste@test.local\"}")).andExpect(status().isAccepted());
        mvc.perform(post("/api/auth/reset-password").contentType(MediaType.APPLICATION_JSON)
                .content("{\"token\":\"invalido\",\"password\":\"novasenha123\"}")).andExpect(status().isBadRequest());
    }
}
