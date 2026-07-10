package com.example.demo.orders.dto;

public record BulkOrderResponse(
        int affected,
        String message
) {
}
