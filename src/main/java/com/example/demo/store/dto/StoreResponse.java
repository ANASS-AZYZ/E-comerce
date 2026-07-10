package com.example.demo.store.dto;

public record StoreResponse(
        Long id,
        String name,
        String slug,
        String logo,
        String primaryColor,
        String status,
        String language,
        String currency,
        String currencySymbol,
        String marketingSource,
        String ownerEmail,
        boolean isPaid
) {
}
