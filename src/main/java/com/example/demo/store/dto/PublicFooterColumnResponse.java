package com.example.demo.store.dto;

import java.util.List;

public record PublicFooterColumnResponse(
        String title,
        List<PublicFooterLinkResponse> links
) {
}
