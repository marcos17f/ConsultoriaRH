package br.com.consultoria.api.upload;

import br.com.consultoria.api.common.ApiException;
import br.com.consultoria.api.config.AppProps;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/uploads")
public class UploadController {
    private static final long MAX = 2L * 1024 * 1024;
    private final AppProps props;

    public UploadController(AppProps props) {
        if (!"local".equals(props.storageProvider())) {
            // shortcut: só storage local por enquanto; Cloudinary/S3 entram implementando outro provedor aqui.
            throw new IllegalStateException("STORAGE_PROVIDER suportado: local");
        }
        this.props = props;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty() || file.getSize() > MAX) throw new ApiException(HttpStatus.BAD_REQUEST, "Arquivo vazio ou maior que 2 MB");
        byte[] bytes = file.getBytes();
        String ext = extensionByContent(bytes);
        if (ext == null) throw new ApiException(HttpStatus.BAD_REQUEST, "Use imagem JPEG, PNG ou WebP");
        Path dir = Path.of(props.uploadDir()).toAbsolutePath().normalize();
        Files.createDirectories(dir);
        String name = UUID.randomUUID() + "." + ext; // nome gerado: ignora o nome enviado pelo cliente
        Files.write(dir.resolve(name), bytes);
        return Map.of("url", props.publicBaseUrl() + "/uploads/" + name);
    }

    /** Valida pelo conteúdo (assinatura completa do arquivo), não pelo Content-Type informado. */
    static String extensionByContent(byte[] b) {
        if (b.length > 12 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) return "jpg";
        if (b.length > 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'
                && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A) return "png";
        if (b.length > 12 && new String(b, 0, 4, StandardCharsets.US_ASCII).equals("RIFF")
                && new String(b, 8, 4, StandardCharsets.US_ASCII).equals("WEBP")) return "webp";
        return null;
    }
}
