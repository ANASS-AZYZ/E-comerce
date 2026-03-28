package com.example.demo.store.dto;

public record StoreResponse(
        Long id,
        String slug,
        String language,
        String currency,
        String marketingSource,
        String ownerEmail,
        boolean isPaid
) {
}
