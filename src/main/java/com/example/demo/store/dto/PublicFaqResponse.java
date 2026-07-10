package com.example.demo.store.dto;

public record PublicFaqResponse(
        Long id,
        String question,
        String answer
) {
}
