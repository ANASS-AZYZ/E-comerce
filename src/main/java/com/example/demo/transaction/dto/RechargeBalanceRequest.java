package com.example.demo.transaction.dto;

import java.math.BigDecimal;

public class RechargeBalanceRequest {

    private BigDecimal amount;

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}
