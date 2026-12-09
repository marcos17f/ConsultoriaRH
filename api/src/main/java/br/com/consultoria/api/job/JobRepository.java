package br.com.consultoria.api.job;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRepository extends JpaRepository<Job, UUID> {
    List<Job> findByPublishedTrueOrderBySortOrderAsc();

    List<Job> findAllByOrderBySortOrderAsc();

    boolean existsByIdAndPublishedTrue(UUID id);
}
