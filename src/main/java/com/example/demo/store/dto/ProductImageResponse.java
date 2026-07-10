package com.example.demo.store.dto;

public record ProductImageResponse(
        Long id,
        String imageUrl,
        int sortOrder
) {
}
