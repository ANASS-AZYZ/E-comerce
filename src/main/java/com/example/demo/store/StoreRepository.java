package com.example.demo.store;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StoreRepository extends JpaRepository<Store, Long> {
    boolean existsBySlug(String slug);
    List<Store> findByOwnerEmailOrderByCreatedAtDesc(String ownerEmail);
    Optional<Store> findByIdAndOwnerEmail(Long id, String ownerEmail);
    Optional<Store> findBySlug(String slug);
}
