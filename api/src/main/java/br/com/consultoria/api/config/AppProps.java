package br.com.consultoria.api.config;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/** Toda a configuração vem de variáveis de ambiente (ver application.yml). */
@Validated
@ConfigurationProperties("app")
public record AppProps(
        @NotBlank @Size(min = 32) String jwtSecret,
        @Positive int jwtAccessMinutes,
        @Positive int refreshDays,
        String adminEmail, String adminPassword,
        List<String> corsOrigins, String mailFrom, String leadNotifyTo,
        @NotBlank @Size(min = 16) String ipHashSalt,
        String siteUrl, boolean cookieSecure,
        @Positive int leadRateLimit,
        String storageProvider,
        @NotBlank String uploadDir,
        @NotBlank String resumeDir,
        String publicBaseUrl) {}
