package com.example.demo.store;

import com.example.demo.auth.security.JwtTokenService;
import com.example.demo.store.dto.ProductReviewResponse;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/stores/{storeId}/reviews")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
})
public class StoreReviewController {

    private final StoreRepository storeRepository;
    private final ProductReviewRepository reviewRepository;
    private final JwtTokenService jwtTokenService;

    public StoreReviewController(StoreRepository storeRepository, ProductReviewRepository reviewRepository, JwtTokenService jwtTokenService) {
        this.storeRepository = storeRepository;
        this.reviewRepository = reviewRepository;
        this.jwtTokenService = jwtTokenService;
    }

    @GetMapping
    public List<ProductReviewResponse> listReviews(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) String status
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        String query = lower(search);
        String statusFilter = normalizeStatusFilter(status);
        return reviewRepository.findByStoreIdOrderByCreatedAtDesc(storeId)
                .stream()
                .filter(review -> query == null || contains(review.getProductName(), query) || contains(review.getCustomerName(), query) || contains(review.getComment(), query))
                .filter(review -> rating == null || review.getRating() == rating)
                .filter(review -> statusFilter == null || review.getStatus().equalsIgnoreCase(statusFilter))
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public ProductReviewResponse getReview(@RequestHeader("Authorization") String authorizationHeader, @PathVariable Long storeId, @PathVariable Long id) {
        requireStoreOwnership(storeId, authorizationHeader);
        return toResponse(findReview(storeId, id));
    }

    @PutMapping("/{id}/approve")
    public ProductReviewResponse approveReview(@RequestHeader("Authorization") String authorizationHeader, @PathVariable Long storeId, @PathVariable Long id) {
        requireStoreOwnership(storeId, authorizationHeader);
        ProductReview review = findReview(storeId, id);
        review.setStatus("Approved");
        return toResponse(reviewRepository.save(review));
    }

    @PutMapping("/{id}/reject")
    public ProductReviewResponse rejectReview(@RequestHeader("Authorization") String authorizationHeader, @PathVariable Long storeId, @PathVariable Long id) {
        requireStoreOwnership(storeId, authorizationHeader);
        ProductReview review = findReview(storeId, id);
        review.setStatus("Rejected");
        return toResponse(reviewRepository.save(review));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReview(@RequestHeader("Authorization") String authorizationHeader, @PathVariable Long storeId, @PathVariable Long id) {
        requireStoreOwnership(storeId, authorizationHeader);
        reviewRepository.delete(findReview(storeId, id));
        return ResponseEntity.noContent().build();
    }

    private ProductReview findReview(Long storeId, Long id) {
        return reviewRepository.findByIdAndStoreId(id, storeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Review not found"));
    }

    private void requireStoreOwnership(Long storeId, String authorizationHeader) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        storeRepository.findByIdAndOwnerEmail(storeId, ownerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found"));
    }

    private ProductReviewResponse toResponse(ProductReview review) {
        return new ProductReviewResponse(
                review.getId(),
                review.getStoreId(),
                review.getProductId(),
                review.getProductName(),
                review.getProductImageUrl(),
                review.getCustomerName(),
                review.getCustomerEmail(),
                review.getRating(),
                review.getComment(),
                review.getStatus(),
                review.getCreatedAt()
        );
    }

    private String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authorization token format");
        }
        return authorizationHeader.substring(7);
    }

    private boolean contains(String source, String query) {
        return source != null && source.toLowerCase(Locale.ENGLISH).contains(query);
    }

    private String lower(String value) {
        return value == null || value.isBlank() ? null : value.trim().toLowerCase(Locale.ENGLISH);
    }

    private String normalizeStatusFilter(String status) {
        return status == null || status.isBlank() ? null : status.trim();
    }
}
