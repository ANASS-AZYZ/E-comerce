package com.example.demo.store;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByStoreIdOrderByCreatedAtDesc(Long storeId);
    List<Category> findByStoreIdAndActiveTrueOrderByCreatedAtDesc(Long storeId);
    Optional<Category> findByIdAndStoreId(Long id, Long storeId);
    Optional<Category> findByStoreIdAndSlugIgnoreCase(Long storeId, String slug);
    boolean existsByStoreIdAndSlugIgnoreCase(Long storeId, String slug);
    boolean existsByStoreIdAndSlugIgnoreCaseAndIdNot(Long storeId, String slug, Long id);
}
