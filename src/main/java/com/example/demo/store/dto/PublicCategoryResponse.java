package com.example.demo.store.dto;

public record PublicCategoryResponse(
        Long id,
        String name,
        String slug,
        String imageUrl
) {
    public PublicCategoryResponse(Long id, String name, String imageUrl) {
        this(id, name, slugify(name), imageUrl);
    }

    private static String slugify(String value) {
        if (value == null || value.isBlank()) {
            return "category";
        }
        String slug = value.trim()
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return slug.isBlank() ? "category" : slug;
    }
}
