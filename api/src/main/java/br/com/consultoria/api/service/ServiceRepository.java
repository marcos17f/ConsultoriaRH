package br.com.consultoria.api.service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ServiceRepository extends JpaRepository<ServiceOffer, UUID> {
    List<ServiceOffer> findByPublishedTrueOrderBySortOrderAsc();

    List<ServiceOffer> findAllByOrderBySortOrderAsc();

    Optional<ServiceOffer> findBySlug(String slug);

    @Query("select coalesce(max(s.sortOrder), -1) from ServiceOffer s")
    int maxSortOrder();
}
