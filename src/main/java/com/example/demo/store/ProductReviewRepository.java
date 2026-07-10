package com.example.demo.store;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {
    List<ProductReview> findByStoreIdOrderByCreatedAtDesc(Long storeId);
    List<ProductReview> findByStoreIdAndProductIdAndStatusOrderByCreatedAtDesc(Long storeId, Long productId, String status);
    Optional<ProductReview> findByIdAndStoreId(Long id, Long storeId);
}
