package com.example.demo.store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class CreateStoreRequest {

    private String slug;
    private String language;
    private String currency;

    @JsonProperty("marketing_source")
    private String marketingSource;

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getMarketingSource() {
        return marketingSource;
    }

    public void setMarketingSource(String marketingSource) {
        this.marketingSource = marketingSource;
    }
}
