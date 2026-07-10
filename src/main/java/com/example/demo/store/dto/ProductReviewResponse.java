package com.example.demo.store.dto;

import java.time.LocalDateTime;

public record ProductReviewResponse(
        Long id,
        Long storeId,
        Long productId,
        String productName,
        String productImageUrl,
        String customerName,
        String customerEmail,
        int rating,
        String comment,
        String status,
        LocalDateTime createdAt
) {
}
