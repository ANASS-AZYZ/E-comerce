package com.example.demo.store.dto;

import java.util.List;

public record PublicHeroResponse(
        String title,
        String subtitle,
        String imageUrl,
        String backgroundColor,
        List<String> badges
) {
}
