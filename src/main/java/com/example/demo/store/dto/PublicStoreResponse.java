package com.example.demo.store.dto;

import java.util.List;

public record PublicStoreResponse(
        Long id,
        String name,
        String slug,
        String logo,
        String primaryColor,
        String language,
        String currency,
        String currencySymbol,
        PublicHeroResponse hero,
        List<PublicFooterColumnResponse> footer,
        List<PublicSocialLinkResponse> socialLinks
) {
}
