package com.example.demo.currency;

import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CurrencyService {

    public static final String DEFAULT_CURRENCY = "MAD";

    private static final Map<String, String> SYMBOLS = Map.of(
            "MAD", "DH",
            "USD", "$",
            "EUR", "€",
            "GBP", "£",
            "SAR", "ر.س",
            "AED", "د.إ"
    );

    public String normalizeOrDefault(String currency) {
        if (currency == null || currency.isBlank()) {
            return DEFAULT_CURRENCY;
        }

        String normalized = currency.trim().toUpperCase();
        if (!normalized.matches("^[A-Z]{3,8}$")) {
            return DEFAULT_CURRENCY;
        }

        return normalized;
    }

    public String symbolFor(String currency) {
        String normalized = normalizeOrDefault(currency);
        return SYMBOLS.getOrDefault(normalized, normalized);
    }
}
