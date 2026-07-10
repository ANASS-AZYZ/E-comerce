package com.example.demo.auth.dto;

public record OAuthConfigResponse(
        boolean googleEnabled,
        String googleClientId,
        boolean appleEnabled,
        String appleClientId
) {
}
