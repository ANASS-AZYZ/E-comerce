package com.example.demo.store;

import com.example.demo.auth.security.JwtTokenService;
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
@CrossOrigin(origins = "http://localhost:5173")
public class StoreController {

    private final StoreRepository storeRepository;
    private final JwtTokenService jwtTokenService;

    public StoreController(StoreRepository storeRepository, JwtTokenService jwtTokenService) {
        this.storeRepository = storeRepository;
        this.jwtTokenService = jwtTokenService;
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

        String slug = requireText(request.getSlug(), "Store slug is required").toLowerCase();
        String language = requireText(request.getLanguage(), "Store language is required");
        String currency = requireText(request.getCurrency(), "Store currency is required");
        String marketingSource = requireText(request.getMarketingSource(), "Marketing source is required");

        if (!slug.matches("^[a-z0-9-]{3,60}$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Store slug must be 3-60 chars and contain only lowercase letters, numbers, and hyphens"
            );
        }

        if (storeRepository.existsBySlug(slug)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Store slug already exists");
        }

        Store store = new Store();
        store.setSlug(slug);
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
        return new StoreResponse(
                store.getId(),
                store.getSlug(),
                store.getLanguage(),
                store.getCurrency(),
                store.getMarketingSource(),
                store.getOwnerEmail(),
                store.isPaid()
        );
    }
}
