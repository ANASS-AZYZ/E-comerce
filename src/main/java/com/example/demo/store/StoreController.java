package com.example.demo.store;

import com.example.demo.auth.security.JwtTokenService;
import com.example.demo.currency.CurrencyService;
import com.example.demo.store.dto.CreateStoreRequest;
import com.example.demo.store.dto.StoreResponse;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/stores")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
})
public class StoreController {

    private static final String DEFAULT_PRIMARY_COLOR = "#f97316";
    private static final String DEFAULT_STATUS = "ACTIVE";

    private final StoreRepository storeRepository;
    private final JwtTokenService jwtTokenService;
    private final CurrencyService currencyService;

    public StoreController(
            StoreRepository storeRepository,
            JwtTokenService jwtTokenService,
            CurrencyService currencyService
    ) {
        this.storeRepository = storeRepository;
        this.jwtTokenService = jwtTokenService;
        this.currencyService = currencyService;
    }

    @GetMapping
    public List<StoreResponse> listStores(
            @RequestHeader("Authorization") String authorizationHeader
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        return storeRepository
                .findByOwnerEmailOrderByCreatedAtDesc(ownerEmail)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping
    public ResponseEntity<StoreResponse> createStore(
            @RequestHeader("Authorization") String authorizationHeader,
            @RequestBody CreateStoreRequest request
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));

        String name = requireText(request.getName(), "Store name is required");
        String slug = uniqueSlug(firstPresent(request.getSlug(), name));
        String language = requireText(request.getLanguage(), "Store language is required");
        String currency = currencyService.normalizeOrDefault(request.getCurrency());
        String marketingSource = requireText(request.getMarketingSource(), "Marketing source is required");
        String primaryColor = normalizePrimaryColor(request.getPrimaryColor());
        String status = normalizeStatus(request.getStatus());

        Store store = new Store();
        store.setName(name);
        store.setSlug(slug);
        store.setLogo(cleanOptionalText(request.getLogo()));
        store.setPrimaryColor(primaryColor);
        store.setStatus(status);
        store.setLanguage(language);
        store.setCurrency(currency);
        store.setMarketingSource(marketingSource);
        store.setOwnerEmail(ownerEmail);
        store.setCreatedAt(LocalDateTime.now());
        store.setPaid(false);

        Store saved = storeRepository.save(store);

        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    @PutMapping("/{id}/activate")
    public StoreResponse activateStore(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long id
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));

        Store store = storeRepository
            .findByIdAndOwnerEmail(id, ownerEmail)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found"));

        store.setPaid(true);
        Store saved = storeRepository.save(store);
        return toResponse(saved);
    }

    @GetMapping("/store/{storeId}")
    public List<StoreResponse> listStoreAsArray(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        return storeRepository
            .findByIdAndOwnerEmail(storeId, ownerEmail)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    private String extractBearerToken(String authorizationHeader) {
        String header = requireText(authorizationHeader, "Authorization token is required");
        if (!header.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authorization token format");
        }
        return header.substring(7);
    }

    private String requireText(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
        return value.trim();
    }

    private StoreResponse toResponse(Store store) {
        String currency = currencyService.normalizeOrDefault(store.getCurrency());
        return new StoreResponse(
                store.getId(),
                defaultText(store.getName(), formatStoreName(store.getSlug())),
                store.getSlug(),
                store.getLogo(),
                defaultText(store.getPrimaryColor(), DEFAULT_PRIMARY_COLOR),
                defaultText(store.getStatus(), DEFAULT_STATUS),
                store.getLanguage(),
                currency,
                currencyService.symbolFor(currency),
                store.getMarketingSource(),
                store.getOwnerEmail(),
                store.isPaid()
        );
    }

    private String uniqueSlug(String source) {
        String baseSlug = slugify(requireText(source, "Store name is required"));
        String slug = baseSlug;
        int suffix = 2;
        while (storeRepository.existsBySlug(slug)) {
            String suffixText = "-" + suffix;
            int maxBaseLength = Math.max(1, 60 - suffixText.length());
            slug = baseSlug.substring(0, Math.min(baseSlug.length(), maxBaseLength)) + suffixText;
            suffix++;
        }
        return slug;
    }

    private String slugify(String value) {
        String slug = value
                .trim()
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");

        if (slug.isBlank()) {
            slug = "store";
        }
        if (slug.length() > 60) {
            slug = slug.substring(0, 60).replaceAll("-+$", "");
        }
        if (slug.length() < 3) {
            slug = (slug + "-store").substring(0, Math.min(60, slug.length() + 6));
        }
        return slug;
    }

    private String normalizePrimaryColor(String primaryColor) {
        String cleaned = cleanOptionalText(primaryColor);
        if (cleaned == null) {
            return DEFAULT_PRIMARY_COLOR;
        }
        if (!cleaned.matches("^#[0-9A-Fa-f]{6}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Store primary color must be a valid hex color");
        }
        return cleaned;
    }

    private String normalizeStatus(String status) {
        String cleaned = cleanOptionalText(status);
        return cleaned == null ? DEFAULT_STATUS : cleaned.toUpperCase();
    }

    private String cleanOptionalText(String value) {
        if (value == null) {
            return null;
        }
        String cleaned = value.trim();
        return cleaned.isEmpty() ? null : cleaned;
    }

    private String defaultText(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }

    private String firstPresent(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) {
                return value.trim();
            }
        }
        return null;
    }

    private String formatStoreName(String slug) {
        if (slug == null || slug.isBlank()) {
            return "Store";
        }

        String[] parts = slug.trim().split("-");
        StringBuilder formatted = new StringBuilder();
        for (String part : parts) {
            if (part.isBlank()) {
                continue;
            }
            if (formatted.length() > 0) {
                formatted.append("-");
            }
            formatted
                    .append(part.substring(0, 1).toUpperCase())
                    .append(part.length() > 1 ? part.substring(1) : "");
        }
        return formatted.length() == 0 ? "Store" : formatted.toString();
    }
}
