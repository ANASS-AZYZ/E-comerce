package com.example.demo.store.dto;

import java.time.LocalDateTime;

public record CategoryResponse(
        Long id,
        Long storeId,
        String name,
        String slug,
        String description,
        String imageUrl,
        boolean active,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
