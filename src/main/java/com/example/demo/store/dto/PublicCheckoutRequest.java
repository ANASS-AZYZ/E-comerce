package com.example.demo.store.dto;

import java.util.List;

public class PublicCheckoutRequest {

    private String customerName;
    private String customerEmail;
    private String note;
    private List<PublicCheckoutItemRequest> items;

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public List<PublicCheckoutItemRequest> getItems() {
        return items;
    }

    public void setItems(List<PublicCheckoutItemRequest> items) {
        this.items = items;
    }
}
