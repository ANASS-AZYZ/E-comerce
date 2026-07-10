package com.example.demo.store.dto;

import java.math.BigDecimal;

public record PublicCheckoutResponse(
        String reference,
        BigDecimal total,
        String currency
) {
}
