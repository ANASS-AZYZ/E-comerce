package com.example.demo.transaction.dto;

import java.math.BigDecimal;

public class ProcessCommissionRequest {

    private String orderId;
    private BigDecimal orderTotal;

    public String getOrderId() {
        return orderId;
    }

    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public BigDecimal getOrderTotal() {
        return orderTotal;
    }

    public void setOrderTotal(BigDecimal orderTotal) {
        this.orderTotal = orderTotal;
    }
}
