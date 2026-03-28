package com.example.demo.auth.dto;

public record ProfileResponse(
        String token,
        String message,
        String email,
        String firstName,
        String lastName,
        String phone,
        String country,
        String city,
        String address
) {
}
