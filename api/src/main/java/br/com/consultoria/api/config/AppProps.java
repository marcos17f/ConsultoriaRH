package br.com.consultoria.api.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Toda a configuração vem de variáveis de ambiente (ver application.yml). */
@ConfigurationProperties("app")
public record AppProps(
        String jwtSecret, int jwtAccessMinutes, int refreshDays,
        String adminEmail, String adminPassword,
        List<String> corsOrigins, String mailFrom, String leadNotifyTo,
        String ipHashSalt, String siteUrl, boolean cookieSecure, int leadRateLimit,
        String storageProvider, String uploadDir, String publicBaseUrl) {}
