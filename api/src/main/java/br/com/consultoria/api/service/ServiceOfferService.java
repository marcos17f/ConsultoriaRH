package br.com.consultoria.api.service;

import br.com.consultoria.api.audit.AuditService;
import br.com.consultoria.api.common.ApiException;
import br.com.consultoria.api.settings.SettingsService;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ServiceOfferService {
    private final ServiceRepository repo;
    private final AuditService audit;

    public ServiceOfferService(ServiceRepository repo, AuditService audit) {
        this.repo = repo;
        this.audit = audit;
    }

    public List<ServiceDto> publicList() {
        return repo.findByPublishedTrueOrderBySortOrderAsc().stream().map(ServiceDto::from).toList();
    }

    public ServiceDto publicBySlug(String slug) {
        return repo.findBySlug(slug).filter(s -> s.published).map(ServiceDto::from)
                .orElseThrow(() -> ApiException.notFound("Serviço"));
    }

    public List<ServiceDto> adminList() {
        return repo.findAllByOrderBySortOrderAsc().stream().map(ServiceDto::from).toList();
    }

    public ServiceDto get(UUID id) {
        return ServiceDto.from(find(id));
    }

    @Transactional
    public ServiceDto create(ServiceDto.Save r) {
        validateCoverUrl(r.coverImageUrl());
        checkSlug(r.slug(), null);
        var s = new ServiceOffer();
        s.sortOrder = repo.maxSortOrder() + 1;
        return ServiceDto.from(repo.save(apply(s, r)));
    }

    @Transactional
    public ServiceDto update(UUID id, ServiceDto.Save r) {
        validateCoverUrl(r.coverImageUrl());
        var s = find(id);
        checkSlug(r.slug(), id);
        return ServiceDto.from(apply(s, r));
    }

    @Transactional
    public void delete(UUID id, UUID userId) {
        var s = find(id);
        audit.log(userId, "SERVICE_DELETED", "service", id, s.slug);
        repo.delete(s);
    }

    @Transactional
    public void reorder(List<UUID> ids) {
        if (ids == null || ids.isEmpty() || ids.stream().anyMatch(java.util.Objects::isNull)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Lista de serviços inválida");
        }
        Map<UUID, ServiceOffer> byId = repo.findAllById(ids).stream().collect(Collectors.toMap(s -> s.id, Function.identity()));
        if (byId.size() != ids.size() || byId.size() != repo.count()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Lista de serviços inválida");
        }
        for (int i = 0; i < ids.size(); i++) byId.get(ids.get(i)).sortOrder = i;
    }

    @Transactional
    public ServiceDto publish(UUID id, boolean published, UUID userId) {
        var s = find(id);
        s.published = published;
        audit.log(userId, published ? "SERVICE_PUBLISHED" : "SERVICE_UNPUBLISHED", "service", id, s.slug);
        return ServiceDto.from(s);
    }

    private ServiceOffer find(UUID id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Serviço"));
    }

    private void checkSlug(String slug, UUID selfId) {
        repo.findBySlug(slug).filter(o -> !o.id.equals(selfId)).ifPresent(o -> {
            throw new ApiException(HttpStatus.CONFLICT, "Já existe um serviço com este slug");
        });
    }

    private static void validateCoverUrl(String url) {
        if (url == null || url.isBlank()) return;
        String clean = url.strip();
        if (!clean.startsWith("/uploads/") && !SettingsService.isHttpUrl(clean)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "URL de imagem de capa inválida");
        }
    }

    private static ServiceOffer apply(ServiceOffer s, ServiceDto.Save r) {
        s.slug = r.slug();
        s.area = r.area();
        s.title = r.title();
        s.summary = r.summary();
        s.description = r.description() == null ? "" : r.description();
        s.benefits = r.benefits() == null ? new ArrayList<>() : new ArrayList<>(r.benefits());
        s.icon = r.icon();
        s.coverImageUrl = r.coverImageUrl() == null || r.coverImageUrl().isBlank() ? null : r.coverImageUrl().strip();
        s.seoTitle = r.seoTitle();
        s.seoDescription = r.seoDescription();
        return s;
    }
}
