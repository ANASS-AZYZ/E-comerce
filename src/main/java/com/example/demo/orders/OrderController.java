package com.example.demo.orders;

import com.example.demo.auth.security.JwtTokenService;
import com.example.demo.orders.dto.OrderChartPoint;
import com.example.demo.orders.dto.StoreOrdersSummaryResponse;
import com.example.demo.store.StoreRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class OrderController {

    private final StoreRepository storeRepository;
    private final JwtTokenService jwtTokenService;

    public OrderController(StoreRepository storeRepository, JwtTokenService jwtTokenService) {
        this.storeRepository = storeRepository;
        this.jwtTokenService = jwtTokenService;
    }

    @GetMapping("/store/{storeId}")
    public StoreOrdersSummaryResponse getStoreOrdersSummary(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));

        storeRepository
                .findByIdAndOwnerEmail(storeId, ownerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found"));

        return new StoreOrdersSummaryResponse(
                0,
                new BigDecimal("0.00"),
                0,
                new BigDecimal("0.00"),
                List.of(
                        new OrderChartPoint("Mon", 0, new BigDecimal("0.00")),
                        new OrderChartPoint("Tue", 0, new BigDecimal("0.00")),
                        new OrderChartPoint("Wed", 0, new BigDecimal("0.00")),
                        new OrderChartPoint("Thu", 0, new BigDecimal("0.00")),
                        new OrderChartPoint("Fri", 0, new BigDecimal("0.00")),
                        new OrderChartPoint("Sat", 0, new BigDecimal("0.00")),
                        new OrderChartPoint("Sun", 0, new BigDecimal("0.00"))
                )
        );
    }

    private String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null || authorizationHeader.isBlank() || !authorizationHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authorization token format");
        }
        return authorizationHeader.substring(7);
    }
}
