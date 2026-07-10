package com.example.demo.subscription.dto;

import java.math.BigDecimal;

public record StoreSubscriptionSummaryResponse(
        int aiCredit,
        BigDecimal balance,
        BigDecimal dueAmount,
        String planName
) {
}
