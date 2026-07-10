package com.example.demo.store;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByStoreIdAndStatus(Long storeId, String status);
    List<Product> findByStoreIdAndStatusAndBestSellingTrue(Long storeId, String status);
    List<Product> findByStoreId(Long storeId);
    Optional<Product> findByIdAndStoreIdAndStatus(Long id, Long storeId, String status);
    Optional<Product> findByIdAndStoreId(Long id, Long storeId);
    boolean existsByStoreIdAndSkuIgnoreCase(Long storeId, String sku);
}
