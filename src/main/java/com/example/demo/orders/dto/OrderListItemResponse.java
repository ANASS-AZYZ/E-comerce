package com.example.demo.orders.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OrderListItemResponse(
        Long id,
        String reference,
        LocalDateTime creationDate,
        String customer,
        String confirmationStatus,
        String paymentStatus,
        String shippingStatus,
        BigDecimal total
) {
}
