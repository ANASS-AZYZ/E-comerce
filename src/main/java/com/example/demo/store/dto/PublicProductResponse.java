package com.example.demo.store.dto;

import java.math.BigDecimal;
import java.util.List;

public record PublicProductResponse(
        Long id,
        String name,
        String description,
        String category,
        BigDecimal price,
        BigDecimal compareAtPrice,
        String imageUrl,
        int stock,
        double rating,
        int discountPercent,
        List<ProductImageResponse> images
) {
}
