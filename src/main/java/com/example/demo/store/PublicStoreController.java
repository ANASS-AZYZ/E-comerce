package com.example.demo.store;

import com.example.demo.currency.CurrencyService;
import com.example.demo.orders.Order;
import com.example.demo.orders.OrderItem;
import com.example.demo.orders.OrderRepository;
import com.example.demo.store.dto.PublicCategoryResponse;
import com.example.demo.store.dto.PublicCheckoutItemRequest;
import com.example.demo.store.dto.PublicCheckoutRequest;
import com.example.demo.store.dto.PublicCheckoutResponse;
import com.example.demo.store.dto.PublicFaqResponse;
import com.example.demo.store.dto.PublicFooterColumnResponse;
import com.example.demo.store.dto.PublicFooterLinkResponse;
import com.example.demo.store.dto.PublicHeroResponse;
import com.example.demo.store.dto.PublicProductResponse;
import com.example.demo.store.dto.PublicSocialLinkResponse;
import com.example.demo.store.dto.PublicStoreResponse;
import com.example.demo.store.dto.ProductImageResponse;
import com.example.demo.store.dto.ProductReviewRequest;
import com.example.demo.store.dto.ProductReviewResponse;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/public/stores")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
})
public class PublicStoreController {

    private static final String DEMO_SLUG = "anass";
    private static final String DEFAULT_PRIMARY_COLOR = "#f97316";

    private final StoreRepository storeRepository;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private final ProductReviewRepository productReviewRepository;
    private final CategoryRepository categoryRepository;
    private final OrderRepository orderRepository;
    private final CurrencyService currencyService;

    public PublicStoreController(
            StoreRepository storeRepository,
            ProductRepository productRepository,
            ProductImageRepository productImageRepository,
            ProductReviewRepository productReviewRepository,
            CategoryRepository categoryRepository,
            OrderRepository orderRepository,
            CurrencyService currencyService
    ) {
        this.storeRepository = storeRepository;
        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
        this.productReviewRepository = productReviewRepository;
        this.categoryRepository = categoryRepository;
        this.orderRepository = orderRepository;
        this.currencyService = currencyService;
    }

    @GetMapping("/{slug}")
    public PublicStoreResponse getStoreBySlug(@PathVariable String slug) {
        Optional<Store> store = storeRepository.findBySlug(normalizeSlug(slug));
        if (store.isPresent()) {
            return toStoreResponse(store.get());
        }

        if (isDemoSlug(slug)) {
            return demoStoreResponse();
        }

        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found");
    }

    @GetMapping("/{slug}/products")
    public List<PublicProductResponse> getProductsByStoreSlug(@PathVariable String slug) {
        Optional<Store> store = storeRepository.findBySlug(normalizeSlug(slug));
        if (store.isEmpty()) {
            return demoOrNotFound(slug, demoProducts());
        }

        List<PublicProductResponse> products = productRepository.findByStoreIdAndStatus(store.get().getId(), "Active")
                .stream()
                .map(this::toProductResponse)
                .toList();

        return products;
    }

    @GetMapping("/{slug}/products/best-selling")
    public List<PublicProductResponse> getBestSellingProductsByStoreSlug(@PathVariable String slug) {
        Optional<Store> store = storeRepository.findBySlug(normalizeSlug(slug));
        if (store.isEmpty()) {
            return demoOrNotFound(slug, demoProducts());
        }

        return productRepository.findByStoreIdAndStatusAndBestSellingTrue(store.get().getId(), "Active")
                .stream()
                .map(this::toProductResponse)
                .toList();
    }

    @GetMapping("/{slug}/products/{productId}")
    public PublicProductResponse getProductBySlug(
            @PathVariable String slug,
            @PathVariable Long productId
    ) {
        Optional<Store> store = storeRepository.findBySlug(normalizeSlug(slug));
        if (store.isEmpty()) {
            return demoProducts()
                    .stream()
                    .filter(product -> product.id().equals(productId))
                    .findFirst()
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        }

        Product product = productRepository
                .findByIdAndStoreIdAndStatus(productId, store.get().getId(), "Active")
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        return toProductResponse(product);
    }

    @GetMapping("/{slug}/products/{productId}/reviews")
    public List<ProductReviewResponse> getApprovedProductReviews(
            @PathVariable String slug,
            @PathVariable Long productId
    ) {
        Optional<Store> store = storeRepository.findBySlug(normalizeSlug(slug));
        if (store.isEmpty()) {
            return demoOrNotFound(slug, List.of());
        }
        productRepository.findByIdAndStoreIdAndStatus(productId, store.get().getId(), "Active")
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        return productReviewRepository.findByStoreIdAndProductIdAndStatusOrderByCreatedAtDesc(store.get().getId(), productId, "Approved")
                .stream()
                .map(this::toReviewResponse)
                .toList();
    }

    @PostMapping("/{slug}/products/{productId}/reviews")
    public ProductReviewResponse submitProductReview(
            @PathVariable String slug,
            @PathVariable Long productId,
            @RequestBody ProductReviewRequest request
    ) {
        Optional<Store> store = storeRepository.findBySlug(normalizeSlug(slug));
        if (store.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found");
        }
        Product product = productRepository.findByIdAndStoreIdAndStatus(productId, store.get().getId(), "Active")
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        ProductReview review = new ProductReview();
        review.setStoreId(store.get().getId());
        review.setProductId(product.getId());
        review.setProductName(product.getName());
        review.setProductImageUrl(product.getImageUrl());
        review.setCustomerName(requireText(request.getName(), "Name is required"));
        review.setCustomerEmail(requireText(request.getEmail(), "Email is required"));
        review.setRating(clampRating(request.getRating()));
        review.setComment(requireText(request.getComment(), "Comment is required"));
        review.setStatus("Pending");
        return toReviewResponse(productReviewRepository.save(review));
    }

    @GetMapping("/{slug}/categories")
    public List<PublicCategoryResponse> getCategoriesByStoreSlug(@PathVariable String slug) {
        Optional<Store> store = storeRepository.findBySlug(normalizeSlug(slug));
        if (store.isEmpty()) {
            return demoOrNotFound(slug, demoCategories());
        }

        List<PublicCategoryResponse> explicitCategories = categoryRepository.findByStoreIdAndActiveTrueOrderByCreatedAtDesc(store.get().getId())
                .stream()
                .map(category -> new PublicCategoryResponse(category.getId(), category.getName(), defaultText(category.getSlug(), slugify(category.getName())), defaultText(category.getImageUrl(), categoryImage(category.getName()))))
                .toList();

        if (explicitCategories != null) {
            return explicitCategories;
        }

        List<PublicCategoryResponse> categories = productRepository.findByStoreIdAndStatus(store.get().getId(), "Active")
                .stream()
                .map(product -> defaultText(product.getCategory(), "الأكثر طلباً"))
                .distinct()
                .sorted()
                .map(name -> new PublicCategoryResponse((long) Math.abs(name.hashCode()), name, slugify(name), categoryImage(name)))
                .toList();

        return categories;
    }

    @GetMapping("/{slug}/categories/{categorySlug}/products")
    public List<PublicProductResponse> getProductsByStoreSlugAndCategory(
            @PathVariable String slug,
            @PathVariable String categorySlug
    ) {
        Optional<Store> store = storeRepository.findBySlug(normalizeSlug(slug));
        if (store.isEmpty()) {
            return demoOrNotFound(slug, demoProductsByCategory(categorySlug));
        }

        Long storeId = store.get().getId();
        String normalizedCategorySlug = normalizeSlug(categorySlug);
        Optional<Category> category = categoryRepository.findByStoreIdAndSlugIgnoreCase(storeId, normalizedCategorySlug);
        Long categoryId = category.map(Category::getId).orElse(null);
        String categoryName = category.map(Category::getName).orElse(null);

        return productRepository.findByStoreIdAndStatus(storeId, "Active")
                .stream()
                .filter(product -> matchesPublicCategory(product, categoryId, categoryName, normalizedCategorySlug))
                .map(this::toProductResponse)
                .toList();
    }

    @GetMapping("/{slug}/faqs")
    public List<PublicFaqResponse> getFaqsByStoreSlug(@PathVariable String slug) {
        if (storeRepository.findBySlug(normalizeSlug(slug)).isEmpty() && !isDemoSlug(slug)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found");
        }

        return demoFaqs();
    }

    @PostMapping("/{slug}/checkout")
    public PublicCheckoutResponse checkout(
            @PathVariable String slug,
            @RequestBody PublicCheckoutRequest request
    ) {
        Optional<Store> store = storeRepository.findBySlug(normalizeSlug(slug));
        if (store.isEmpty() && isDemoSlug(slug)) {
            return new PublicCheckoutResponse(
                    "DEMO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                    cartTotalFromDemoProducts(request).setScale(2, RoundingMode.HALF_UP),
                    CurrencyService.DEFAULT_CURRENCY
            );
        }
        if (store.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found");
        }
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cart is empty");
        }

        Order order = new Order();
        order.setReference("WEB-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        order.setStoreId(store.get().getId());
        order.setOwnerEmail(store.get().getOwnerEmail());
        order.setCreationDate(LocalDateTime.now());
        order.setConfirmationStatus("Open");
        order.setPaymentStatus("Unpaid");
        order.setShippingStatus("Unfulfilled");
        order.setAbandoned(false);
        order.setNote(defaultText(request.getNote(), null));
        order.setTags("public-checkout");

        BigDecimal total = BigDecimal.ZERO;
        for (PublicCheckoutItemRequest itemRequest : request.getItems()) {
            Product product = productRepository
                    .findByIdAndStoreIdAndStatus(itemRequest.getProductId(), store.get().getId(), "Active")
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid product in cart"));
            int quantity = Math.max(1, itemRequest.getQuantity());
            BigDecimal unitPrice = product.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP);

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProductName(product.getName());
            item.setQuantity(quantity);
            item.setUnitPrice(unitPrice);
            item.setLineTotal(lineTotal);
            order.getItems().add(item);
            total = total.add(lineTotal);
        }

        order.setTotal(total.setScale(2, RoundingMode.HALF_UP));
        Order saved = orderRepository.save(order);
        return new PublicCheckoutResponse(
                saved.getReference(),
                saved.getTotal(),
                currencyService.normalizeOrDefault(store.get().getCurrency())
        );
    }

    private PublicStoreResponse toStoreResponse(Store store) {
        String currency = currencyService.normalizeOrDefault(store.getCurrency());
        String primaryColor = defaultText(store.getPrimaryColor(), DEFAULT_PRIMARY_COLOR);
        return new PublicStoreResponse(
                store.getId(),
                defaultText(store.getName(), formatStoreName(store.getSlug())),
                store.getSlug(),
                store.getLogo(),
                primaryColor,
                store.getLanguage(),
                currency,
                currencyService.symbolFor(currency),
                demoHero(primaryColor),
                demoFooter(),
                demoSocialLinks()
        );
    }

    private PublicProductResponse toProductResponse(Product product) {
        return new PublicProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                defaultText(product.getCategory(), "الأكثر طلباً"),
                product.getPrice(),
                product.getCompareAtPrice(),
                product.getImageUrl(),
                product.getStock(),
                5.0,
                discountPercent(product.getPrice(), product.getCompareAtPrice()),
                productImages(product)
        );
    }

    private List<ProductImageResponse> productImages(Product product) {
        List<ProductImageResponse> images = productImageRepository.findByProductIdOrderBySortOrderAscIdAsc(product.getId())
                .stream()
                .map(image -> new ProductImageResponse(image.getId(), image.getImageUrl(), image.getSortOrder()))
                .toList();
        if (images.isEmpty() && product.getImageUrl() != null && !product.getImageUrl().isBlank()) {
            return List.of(new ProductImageResponse(null, product.getImageUrl(), 0));
        }
        return images;
    }

    private ProductReviewResponse toReviewResponse(ProductReview review) {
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

    private PublicStoreResponse demoStoreResponse() {
        return new PublicStoreResponse(
                0L,
                "Anass",
                DEMO_SLUG,
                null,
                DEFAULT_PRIMARY_COLOR,
                "ar",
                CurrencyService.DEFAULT_CURRENCY,
                currencyService.symbolFor(CurrencyService.DEFAULT_CURRENCY),
                demoHero(DEFAULT_PRIMARY_COLOR),
                demoFooter(),
                demoSocialLinks()
        );
    }

    private PublicHeroResponse demoHero(String primaryColor) {
        return new PublicHeroResponse(
                "تسوق بكل سهولة وأمان",
                "متجرنا وجهتك لاكتشاف الفرق والتمتع بالأناقة والراحة",
                "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
                primaryColor,
                List.of("مكتب المساعدة", "التوصيل مجاني", "ضمان 100%", "الدفع عند الاستلام")
        );
    }

    private List<PublicCategoryResponse> demoCategories() {
        return List.of(
                new PublicCategoryResponse(1L, "لوازم البيت", "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=700&q=80"),
                new PublicCategoryResponse(2L, "العناية بالجسم", "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=80"),
                new PublicCategoryResponse(3L, "المنزل والديكور", "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=700&q=80"),
                new PublicCategoryResponse(4L, "الإلكترونيات", "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=700&q=80")
        );
    }

    private List<PublicProductResponse> demoProducts() {
        return List.of(
                new PublicProductResponse(101L, "ماكينة القشار", "أداة عملية وسهلة الاستعمال للمطبخ اليومي.", "لوازم البيت", new BigDecimal("229.00"), new BigDecimal("329.00"), "https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=700&q=80", 25, 5.0, 30, List.of()),
                new PublicProductResponse(102L, "لصقة الأعشاب الطبيعية", "راحة يومية بجودة عالية ومكونات طبيعية.", "العناية بالجسم", new BigDecimal("179.00"), new BigDecimal("200.00"), "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=80", 18, 5.0, 11, List.of()),
                new PublicProductResponse(103L, "جهاز تدليك الرأس الذكي", "تصميم عصري لتجربة استرخاء مريحة.", "الإلكترونيات", new BigDecimal("229.00"), new BigDecimal("300.00"), "https://images.unsplash.com/photo-1518444065439-e933c06ce9cd?auto=format&fit=crop&w=700&q=80", 10, 5.0, 24, List.of()),
                new PublicProductResponse(104L, "كريم الريتينول", "عناية بالبشرة بتركيبة ناعمة ومناسبة.", "العناية بالجسم", new BigDecimal("129.00"), new BigDecimal("214.00"), "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=700&q=80", 40, 5.0, 40, List.of())
        );
    }

    private List<PublicFaqResponse> demoFaqs() {
        return List.of(
                new PublicFaqResponse(1L, "هل لديكم الدفع عند الاستلام؟", "نعم، نوفر خيار الدفع عند الاستلام لمعظم المدن."),
                new PublicFaqResponse(2L, "كم فترة التوصيل؟", "عادة تصل الطلبات خلال 2 إلى 5 أيام عمل حسب المدينة."),
                new PublicFaqResponse(3L, "هل أقدر أرجع المنتج لو ما عجبني؟", "نعم، يمكنك طلب الإرجاع حسب سياسة الاستبدال والاسترجاع."),
                new PublicFaqResponse(4L, "هل يوجد ضمان على المنتج؟", "نعم، المنتجات تشمل ضمان الجودة حسب نوع المنتج.")
        );
    }

    private List<PublicFooterColumnResponse> demoFooter() {
        return List.of(
                new PublicFooterColumnResponse("عن المتجر", List.of(
                        new PublicFooterLinkResponse("عن المتجر", "#"),
                        new PublicFooterLinkResponse("طرق الدفع", "#"),
                        new PublicFooterLinkResponse("الشحن والتسليم", "#")
                )),
                new PublicFooterColumnResponse("اتصل بنا", List.of(
                        new PublicFooterLinkResponse("اتصل بنا", "#"),
                        new PublicFooterLinkResponse("الأسئلة المتكررة", "#")
                )),
                new PublicFooterColumnResponse("الشروط والسياسات", List.of(
                        new PublicFooterLinkResponse("شروط الاستخدام", "#"),
                        new PublicFooterLinkResponse("سياسة الاستبدال والاسترجاع", "#"),
                        new PublicFooterLinkResponse("سياسة الخصوصية", "#")
                ))
        );
    }

    private List<PublicSocialLinkResponse> demoSocialLinks() {
        return List.of(
                new PublicSocialLinkResponse("tiktok", "#"),
                new PublicSocialLinkResponse("instagram", "#"),
                new PublicSocialLinkResponse("x", "#"),
                new PublicSocialLinkResponse("facebook", "#")
        );
    }

    private <T> T demoOrNotFound(String slug, T value) {
        if (isDemoSlug(slug)) {
            return value;
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found");
    }

    private BigDecimal cartTotalFromDemoProducts(PublicCheckoutRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cart is empty");
        }

        BigDecimal total = BigDecimal.ZERO;
        for (PublicCheckoutItemRequest item : request.getItems()) {
            PublicProductResponse product = demoProducts()
                    .stream()
                    .filter(candidate -> candidate.id().equals(item.getProductId()))
                    .findFirst()
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid product in cart"));
            total = total.add(product.price().multiply(BigDecimal.valueOf(Math.max(1, item.getQuantity()))));
        }
        return total;
    }

    private String categoryImage(String category) {
        return demoCategories()
                .stream()
                .filter(item -> item.name().equals(category))
                .map(PublicCategoryResponse::imageUrl)
                .findFirst()
                .orElse("https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=700&q=80");
    }

    private List<PublicProductResponse> demoProductsByCategory(String categorySlug) {
        String normalizedCategorySlug = normalizeSlug(categorySlug);
        return demoProducts()
                .stream()
                .filter(product -> slugify(product.category()).equals(normalizedCategorySlug))
                .toList();
    }

    private boolean matchesPublicCategory(Product product, Long categoryId, String categoryName, String categorySlug) {
        if (categoryId != null) {
            return categoryId.equals(product.getCategoryId());
        }
        String productCategory = defaultText(product.getCategory(), "");
        if (categoryName != null && productCategory.equalsIgnoreCase(categoryName)) {
            return true;
        }
        return slugify(productCategory).equals(categorySlug);
    }

    private String slugify(String value) {
        String slug = defaultText(value, "category")
                .toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return slug.isBlank() ? "category" : slug;
    }

    private int discountPercent(BigDecimal price, BigDecimal compareAtPrice) {
        if (price == null || compareAtPrice == null || compareAtPrice.compareTo(price) <= 0) {
            return 0;
        }

        return compareAtPrice.subtract(price)
                .multiply(BigDecimal.valueOf(100))
                .divide(compareAtPrice, 0, RoundingMode.HALF_UP)
                .intValue();
    }

    private boolean isDemoSlug(String slug) {
        return DEMO_SLUG.equals(normalizeSlug(slug));
    }

    private String normalizeSlug(String slug) {
        return slug == null ? "" : slug.trim().toLowerCase();
    }

    private String formatStoreName(String slug) {
        if (slug == null || slug.isBlank()) {
            return "Store";
        }
        String normalized = slug.replace("-", " ").trim();
        return normalized.substring(0, 1).toUpperCase() + normalized.substring(1);
    }

    private String defaultText(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }

    private String requireText(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
        return value.trim();
    }

    private int clampRating(Integer rating) {
        if (rating == null || rating < 1 || rating > 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rating must be between 1 and 5");
        }
        return rating;
    }
}
