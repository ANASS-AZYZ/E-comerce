package com.example.demo.orders.dto;

import java.math.BigDecimal;
import java.util.List;

public record StoreOrdersSummaryResponse(
        long orders,
        BigDecimal averageOrderValue,
        long visits,
        BigDecimal sales,
        List<OrderChartPoint> chart
) {
}
