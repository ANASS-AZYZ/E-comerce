package com.example.demo.orders.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderDetailResponse(
        Long id,
        String reference,
        Long storeId,
        LocalDateTime creationDate,
        String customer,
        String customerEmail,
        String customerPhone,
        String confirmationStatus,
        String paymentStatus,
        String shippingStatus,
        BigDecimal total,
        String note,
        String tags,
        List<OrderItemResponse> items
) {
}
