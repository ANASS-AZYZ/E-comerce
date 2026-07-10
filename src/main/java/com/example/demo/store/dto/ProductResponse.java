package com.example.demo.store.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record ProductResponse(
        Long id,
        Long storeId,
        String name,
        String description,
        String sku,
        BigDecimal price,
        BigDecimal compareAtPrice,
        BigDecimal discount,
        int stock,
        String category,
        Long categoryId,
        String imageUrl,
        String status,
        boolean bestSelling,
        boolean featured,
        LocalDateTime createdAt,
        List<ProductImageResponse> images
) {
}
