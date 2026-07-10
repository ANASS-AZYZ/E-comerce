package com.example.demo.orders;

import com.example.demo.auth.security.JwtTokenService;
import com.example.demo.orders.dto.BulkOrderRequest;
import com.example.demo.orders.dto.BulkOrderResponse;
import com.example.demo.orders.dto.CreateOrderRequest;
import com.example.demo.orders.dto.OrderChartPoint;
import com.example.demo.orders.dto.OrderDetailResponse;
import com.example.demo.orders.dto.OrderListItemResponse;
import com.example.demo.orders.dto.StoreOrdersSummaryResponse;
import com.example.demo.store.StoreRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
})
public class OrderController {

    private final StoreRepository storeRepository;
    private final JwtTokenService jwtTokenService;
    private final OrderService orderService;

    public OrderController(StoreRepository storeRepository, JwtTokenService jwtTokenService, OrderService orderService) {
        this.storeRepository = storeRepository;
        this.jwtTokenService = jwtTokenService;
        this.orderService = orderService;
    }

    @GetMapping
    public List<OrderListItemResponse> getOrders(
            @RequestHeader("Authorization") String authorizationHeader,
            @RequestParam Long storeId,
            @RequestParam(required = false) String searchOrders,
            @RequestParam(required = false) String searchProducts,
            @RequestParam(required = false) String confirmationStatus,
            @RequestParam(required = false) String paymentStatus,
            @RequestParam(required = false) String shippingStatus,
            @RequestParam(required = false) String status
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        return orderService.getOrders(ownerEmail, storeId, searchOrders, searchProducts, confirmationStatus, paymentStatus, shippingStatus, status);
    }

    @GetMapping("/abandoned")
    public List<OrderListItemResponse> getAbandonedOrders(
            @RequestHeader("Authorization") String authorizationHeader,
            @RequestParam Long storeId
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        return orderService.getAbandonedOrders(ownerEmail, storeId);
    }

    @GetMapping("/{id}")
    public OrderDetailResponse getOrder(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long id
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        return orderService.getOrder(ownerEmail, id);
    }

    @PostMapping
    public ResponseEntity<OrderDetailResponse> createOrder(
            @RequestHeader("Authorization") String authorizationHeader,
            @RequestBody CreateOrderRequest request
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(ownerEmail, request));
    }

    @PutMapping("/{id}")
    public OrderDetailResponse updateOrder(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long id,
            @RequestBody CreateOrderRequest request
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        return orderService.updateOrder(ownerEmail, id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long id
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        orderService.deleteOrder(ownerEmail, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/export")
    public ResponseEntity<String> exportOrders(
            @RequestHeader("Authorization") String authorizationHeader,
            @RequestParam Long storeId,
            @RequestParam(defaultValue = "csv") String format,
            @RequestParam(required = false) String searchOrders,
            @RequestParam(required = false) String searchProducts,
            @RequestParam(required = false) String confirmationStatus,
            @RequestParam(required = false) String paymentStatus,
            @RequestParam(required = false) String shippingStatus,
            @RequestParam(required = false) String status
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        String csv = orderService.exportOrders(ownerEmail, storeId, searchOrders, searchProducts, confirmationStatus, paymentStatus, shippingStatus, status);
        String extension = "xlsx".equalsIgnoreCase(format) ? "xls" : format.toLowerCase();
        MediaType mediaType = "pdf".equalsIgnoreCase(format)
                ? MediaType.TEXT_PLAIN
                : MediaType.parseMediaType("text/csv");
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"orders-export." + extension + "\"")
                .body(csv);
    }

    @PostMapping("/bulk")
    public BulkOrderResponse bulkOrders(
            @RequestHeader("Authorization") String authorizationHeader,
            @RequestBody BulkOrderRequest request
    ) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        return orderService.bulkOrders(ownerEmail, request);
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

        return orderService.getStoreOrdersSummary(ownerEmail, storeId);
    }

    private String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null || authorizationHeader.isBlank() || !authorizationHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authorization token format");
        }
        return authorizationHeader.substring(7);
    }
}
