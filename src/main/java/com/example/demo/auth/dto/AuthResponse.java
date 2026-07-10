package com.example.demo.auth.dto;

public record AuthResponse(
        String token,
        String message,
        String email,
        String firstName,
        String lastName,
        String planType
) {
    public AuthResponse(String token, String message, String email) {
        this(token, message, email, null, null, null);
    }
}
