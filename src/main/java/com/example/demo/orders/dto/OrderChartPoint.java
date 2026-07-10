package com.example.demo.orders.dto;

import java.math.BigDecimal;

public record OrderChartPoint(
        String label,
        long orders,
        BigDecimal sales
) {
}
