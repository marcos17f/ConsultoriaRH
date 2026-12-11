package br.com.consultoria.api.common;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/** Resposta de erro padronizada; nunca devolve stack trace nem dados do lead. */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ApiException.class)
    ResponseEntity<Object> api(ApiException e, HttpServletRequest req) {
        return build(e.status, e.getMessage(), req.getRequestURI(), List.of());
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<Object> denied(HttpServletRequest req) {
        return build(HttpStatus.FORBIDDEN, "Acesso negado", req.getRequestURI(), List.of());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Object> conflict(DataIntegrityViolationException e, HttpServletRequest req) {
        log.warn("Violação de integridade em {}: {}", req.getRequestURI(), e.getMostSpecificCause().getClass().getSimpleName());
        return build(HttpStatus.CONFLICT, "Conflito com dados existentes", req.getRequestURI(), List.of());
    }

    @ExceptionHandler({ConstraintViolationException.class, MultipartException.class})
    ResponseEntity<Object> badInput(HttpServletRequest req) {
        return build(HttpStatus.BAD_REQUEST, "Requisição inválida", req.getRequestURI(), List.of());
    }

    @ExceptionHandler(org.springframework.data.mapping.PropertyReferenceException.class)
    ResponseEntity<Object> badSort(HttpServletRequest req) {
        return build(HttpStatus.BAD_REQUEST, "Ordenação inválida", req.getRequestURI(), List.of());
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<Object> unexpected(Exception e, HttpServletRequest req) {
        log.error("Erro inesperado em {}", req.getRequestURI(), e);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Erro interno", req.getRequestURI(), List.of());
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        var fields = ex.getBindingResult().getFieldErrors().stream()
                .map(f -> new ApiError.FieldError(f.getField(), f.getDefaultMessage())).toList();
        return build(HttpStatus.BAD_REQUEST, "Dados inválidos", path(request), fields);
    }

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {
        var s = HttpStatus.valueOf(status.value());
        if (s.is5xxServerError()) {
            log.error("Erro interno em {}", path(request), ex);
        }
        return ResponseEntity.status(s).headers(headers).body(
                new ApiError(Instant.now(), s.value(), s.getReasonPhrase(),
                        s.is4xxClientError() ? "Requisição inválida" : "Erro interno", path(request), List.of()));
    }

    private static String path(WebRequest r) {
        return ((ServletWebRequest) r).getRequest().getRequestURI();
    }

    private static ResponseEntity<Object> build(HttpStatus s, String msg, String path, List<ApiError.FieldError> f) {
        return ResponseEntity.status(s).body(
                new ApiError(Instant.now(), s.value(), s.getReasonPhrase(), msg, path, f));
    }
}
