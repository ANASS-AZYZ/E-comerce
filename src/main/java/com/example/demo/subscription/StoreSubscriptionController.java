package com.example.demo.subscription;

import com.example.demo.auth.security.JwtTokenService;
import com.example.demo.store.StoreRepository;
import com.example.demo.subscription.dto.StoreSubscriptionSummaryResponse;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/subscriptions")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
})
public class StoreSubscriptionController {

    private final StoreRepository storeRepository;
    private final StoreSubscriptionRepository storeSubscriptionRepository;
    private final JwtTokenService jwtTokenService;

    public StoreSubscriptionController(
            StoreRepository storeRepository,
            StoreSubscriptionRepository storeSubscriptionRepository,
            JwtTokenService jwtTokenService
    ) {
        this.storeRepository = storeRepository;
        this.storeSubscriptionRepository = storeSubscriptionRepository;
        this.jwtTokenService = jwtTokenService;
    }

    @GetMapping("/store/{storeId}/summary")
    public StoreSubscriptionSummaryResponse getStoreSummary(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));

        storeRepository
                .findByIdAndOwnerEmail(storeId, ownerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found"));

        StoreSubscription subscription = storeSubscriptionRepository
                .findByStoreIdAndOwnerEmail(storeId, ownerEmail)
                .orElseGet(() -> createDefaultSubscription(storeId, ownerEmail));

        return new StoreSubscriptionSummaryResponse(
                subscription.getAiCredit(),
                subscription.getBalance(),
                subscription.getDueAmount(),
                subscription.getPlanName()
        );
    }

    private StoreSubscription createDefaultSubscription(Long storeId, String ownerEmail) {
        StoreSubscription subscription = new StoreSubscription();
        subscription.setStoreId(storeId);
        subscription.setOwnerEmail(ownerEmail);
        subscription.setAiCredit(0);
        subscription.setBalance(new BigDecimal("1.00"));
        subscription.setDueAmount(new BigDecimal("0.94"));
        subscription.setPlanName("Default");
        subscription.setCreatedAt(LocalDateTime.now());
        return storeSubscriptionRepository.save(subscription);
    }

    private String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null || authorizationHeader.isBlank() || !authorizationHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authorization token format");
        }
        return authorizationHeader.substring(7);
    }
}
