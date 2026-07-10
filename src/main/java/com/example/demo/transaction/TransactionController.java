package com.example.demo.transaction;

import com.example.demo.auth.security.JwtTokenService;
import com.example.demo.subscription.StoreSubscription;
import com.example.demo.subscription.dto.StoreSubscriptionSummaryResponse;
import com.example.demo.transaction.dto.ProcessCommissionRequest;
import com.example.demo.transaction.dto.RechargeAICreditsRequest;
import com.example.demo.transaction.dto.RechargeBalanceRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
})
public class TransactionController {

    private final TransactionService transactionService;
    private final JwtTokenService jwtTokenService;

    public TransactionController(TransactionService transactionService, JwtTokenService jwtTokenService) {
        this.transactionService = transactionService;
        this.jwtTokenService = jwtTokenService;
    }

    @PostMapping("/store/{storeId}/recharge")
    public StoreSubscriptionSummaryResponse rechargeBalance(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @RequestBody RechargeBalanceRequest request
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        StoreSubscription subscription = transactionService.rechargeBalance(storeId, ownerEmail, request.getAmount());
        return toSummary(subscription);
    }

    @PostMapping("/store/{storeId}/commission")
    public StoreSubscriptionSummaryResponse processCommission(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @RequestBody ProcessCommissionRequest request
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        StoreSubscription subscription = transactionService.processCommission(
                storeId,
                ownerEmail,
                request.getOrderId(),
                request.getOrderTotal()
        );
        return toSummary(subscription);
    }

    @PostMapping("/store/{storeId}/ai-credits/consume")
    public StoreSubscriptionSummaryResponse consumeAiCredit(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        StoreSubscription subscription = transactionService.consumeAICredit(storeId, ownerEmail);
        return toSummary(subscription);
    }

    @PostMapping("/store/{storeId}/ai-credits/recharge")
    public StoreSubscriptionSummaryResponse rechargeAiCredits(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @RequestBody RechargeAICreditsRequest request
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        StoreSubscription subscription = transactionService.addAICredits(storeId, ownerEmail, request.getCredits());
        return toSummary(subscription);
    }

    private StoreSubscriptionSummaryResponse toSummary(StoreSubscription subscription) {
        return new StoreSubscriptionSummaryResponse(
                subscription.getAiCredit(),
                subscription.getBalance(),
                subscription.getDueAmount(),
                subscription.getPlanName()
        );
    }

    private String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null || authorizationHeader.isBlank() || !authorizationHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authorization token format");
        }
        return authorizationHeader.substring(7);
    }
}
