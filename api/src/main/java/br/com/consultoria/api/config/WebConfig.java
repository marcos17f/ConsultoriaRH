package br.com.consultoria.api.config;

import java.nio.file.Path;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Serve as imagens enviadas pelo painel (storage local). */
@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final AppProps props;

    public WebConfig(AppProps props) {
        this.props = props;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(Path.of(props.uploadDir()).toAbsolutePath().toUri().toString());
    }
}
