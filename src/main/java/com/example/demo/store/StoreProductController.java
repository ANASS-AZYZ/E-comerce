package com.example.demo.store;

import com.example.demo.auth.security.JwtTokenService;
import com.example.demo.store.dto.CategoryResponse;
import com.example.demo.store.dto.ProductImageResponse;
import com.example.demo.store.dto.ProductRequest;
import com.example.demo.store.dto.ProductResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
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
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/stores/{storeId}")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
})
public class StoreProductController {

    private static final long MAX_CATEGORY_IMAGE_BYTES = 5L * 1024L * 1024L;
    private static final Path CATEGORY_UPLOAD_DIR = Path.of("uploads", "categories");
    private static final Path PRODUCT_UPLOAD_DIR = Path.of("uploads", "products");
    private static final Set<String> ALLOWED_CATEGORY_IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final StoreRepository storeRepository;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private final CategoryRepository categoryRepository;
    private final JwtTokenService jwtTokenService;

    public StoreProductController(
            StoreRepository storeRepository,
            ProductRepository productRepository,
            ProductImageRepository productImageRepository,
            CategoryRepository categoryRepository,
            JwtTokenService jwtTokenService
    ) {
        this.storeRepository = storeRepository;
        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
        this.categoryRepository = categoryRepository;
        this.jwtTokenService = jwtTokenService;
    }

    @GetMapping("/products")
    public List<ProductResponse> listProducts(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        String query = lower(search);
        String statusFilter = lower(status);
        return productRepository.findByStoreId(storeId)
                .stream()
                .filter(product -> matchesSearch(product, query))
                .filter(product -> matchesStatus(product, statusFilter))
                .map(this::toProductResponse)
                .toList();
    }

    @GetMapping("/products/{id}")
    public ProductResponse getProduct(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @PathVariable Long id
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        return toProductResponse(findProduct(storeId, id));
    }

    @PostMapping(value = "/products", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ProductResponse> createProduct(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @RequestBody ProductRequest request
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        Product product = new Product();
        product.setStoreId(storeId);
        product.setCreatedAt(LocalDateTime.now());
        applyProductRequest(product, request, true);
        return ResponseEntity.status(HttpStatus.CREATED).body(toProductResponse(productRepository.save(product)));
    }

    @PostMapping(value = "/products", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProductResponse> createProductWithImages(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @RequestParam String name,
            @RequestParam String sku,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal price,
            @RequestParam(required = false) BigDecimal compareAtPrice,
            @RequestParam(required = false) Integer stock,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Boolean bestSelling,
            @RequestParam(required = false) Boolean featured,
            @RequestParam(required = false) List<MultipartFile> images
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        Product product = new Product();
        product.setStoreId(storeId);
        product.setCreatedAt(LocalDateTime.now());
        applyProductFields(product, name, sku, description, category, categoryId, price, compareAtPrice, stock, status, bestSelling, featured, true);
        Product saved = productRepository.save(product);
        addProductImages(saved, images);
        return ResponseEntity.status(HttpStatus.CREATED).body(toProductResponse(saved));
    }

    @PutMapping(value = "/products/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ProductResponse updateProduct(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @PathVariable Long id,
            @RequestBody ProductRequest request
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        Product product = findProduct(storeId, id);
        applyProductRequest(product, request, false);
        return toProductResponse(productRepository.save(product));
    }

    @PutMapping(value = "/products/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ProductResponse updateProductWithImages(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @PathVariable Long id,
            @RequestParam String name,
            @RequestParam String sku,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) BigDecimal price,
            @RequestParam(required = false) BigDecimal compareAtPrice,
            @RequestParam(required = false) Integer stock,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Boolean bestSelling,
            @RequestParam(required = false) Boolean featured,
            @RequestParam(required = false) List<Long> removeImageIds,
            @RequestParam(required = false, defaultValue = "false") boolean removeAllImages,
            @RequestParam(required = false) List<MultipartFile> images
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        Product product = findProduct(storeId, id);
        applyProductFields(product, name, sku, description, category, categoryId, price, compareAtPrice, stock, status, bestSelling, featured, false);
        Product saved = productRepository.save(product);
        if (removeAllImages) {
            productImageRepository.deleteByProductId(saved.getId());
        } else if (removeImageIds != null && !removeImageIds.isEmpty()) {
            productImageRepository.deleteByIdInAndProductId(removeImageIds, saved.getId());
        }
        addProductImages(saved, images);
        refreshMainProductImage(saved);
        return toProductResponse(productRepository.save(saved));
    }

    @DeleteMapping("/products/{id}")
    @Transactional
    public ResponseEntity<Void> deleteProduct(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @PathVariable Long id
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        Product product = findProduct(storeId, id);
        productImageRepository.deleteByProductId(product.getId());
        productRepository.delete(product);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/categories")
    public List<CategoryResponse> listCategories(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        return categoryRepository.findByStoreIdOrderByCreatedAtDesc(storeId).stream().map(this::toCategoryResponse).toList();
    }

    @PostMapping(value = "/categories", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CategoryResponse> createCategory(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @RequestParam String name,
            @RequestParam(required = false) String slug,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) MultipartFile image
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        Category category = new Category();
        category.setStoreId(storeId);
        applyCategoryRequest(category, name, slug, description, status, active, image, false);
        return ResponseEntity.status(HttpStatus.CREATED).body(toCategoryResponse(categoryRepository.save(category)));
    }

    @PutMapping(value = "/categories/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CategoryResponse updateCategory(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @PathVariable Long id,
            @RequestParam String name,
            @RequestParam(required = false) String slug,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false, defaultValue = "false") boolean removeImage,
            @RequestParam(required = false) MultipartFile image
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        Category category = categoryRepository.findByIdAndStoreId(id, storeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
        applyCategoryRequest(category, name, slug, description, status, active, image, removeImage);
        return toCategoryResponse(categoryRepository.save(category));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(
            @RequestHeader("Authorization") String authorizationHeader,
            @PathVariable Long storeId,
            @PathVariable Long id
    ) {
        requireStoreOwnership(storeId, authorizationHeader);
        Category category = categoryRepository.findByIdAndStoreId(id, storeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
        categoryRepository.delete(category);
        return ResponseEntity.noContent().build();
    }

    private void applyProductRequest(Product product, ProductRequest request, boolean creating) {
        String name = requireText(request.getName(), "Product name is required");
        String sku = requireText(request.getSku(), "SKU is required");
        if ((creating || !sku.equalsIgnoreCase(product.getSku())) && productRepository.existsByStoreIdAndSkuIgnoreCase(product.getStoreId(), sku)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists in this store");
        }
        product.setName(name);
        product.setSku(sku);
        product.setDescription(cleanOptional(request.getDescription()));
        applyProductCategory(product, request.getCategoryId(), request.getCategory());
        product.setPrice(money(request.getPrice()));
        product.setCompareAtPrice(request.getCompareAtPrice() == null ? null : money(request.getCompareAtPrice()));
        product.setStock(Math.max(0, request.getStock() == null ? 0 : request.getStock()));
        product.setImageUrl(cleanOptional(request.getImageUrl()));
        product.setStatus(normalizeStatus(request.getStatus(), product.getStock()));
        product.setBestSelling(Boolean.TRUE.equals(request.getBestSelling()));
        product.setFeatured(Boolean.TRUE.equals(request.getFeatured()));
    }

    private void applyProductFields(
            Product product,
            String name,
            String sku,
            String description,
            String category,
            Long categoryId,
            BigDecimal price,
            BigDecimal compareAtPrice,
            Integer stock,
            String status,
            Boolean bestSelling,
            Boolean featured,
            boolean creating
    ) {
        String cleanedName = requireText(name, "Product name is required");
        String cleanedSku = requireText(sku, "SKU is required");
        if ((creating || !cleanedSku.equalsIgnoreCase(product.getSku())) && productRepository.existsByStoreIdAndSkuIgnoreCase(product.getStoreId(), cleanedSku)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists in this store");
        }
        product.setName(cleanedName);
        product.setSku(cleanedSku);
        product.setDescription(cleanOptional(description));
        applyProductCategory(product, categoryId, category);
        product.setPrice(money(price));
        product.setCompareAtPrice(compareAtPrice == null ? null : money(compareAtPrice));
        product.setStock(Math.max(0, stock == null ? 0 : stock));
        product.setStatus(normalizeStatus(status, product.getStock()));
        product.setBestSelling(Boolean.TRUE.equals(bestSelling));
        product.setFeatured(Boolean.TRUE.equals(featured));
    }

    private void applyProductCategory(Product product, Long categoryId, String fallbackCategoryName) {
        if (categoryId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select a category");
        }
        Category category = categoryRepository.findByIdAndStoreId(categoryId, product.getStoreId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select a category"));
        if (!category.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select a category");
        }
        product.setCategoryId(category.getId());
        product.setCategory(defaultText(category.getName(), fallbackCategoryName == null ? "Featured" : fallbackCategoryName));
    }

    private void applyCategoryRequest(
            Category category,
            String name,
            String slug,
            String description,
            String status,
            Boolean active,
            MultipartFile image,
            boolean removeImage
    ) {
        String cleanedName = requireText(name, "Category name is required");
        category.setName(cleanedName);
        category.setSlug(uniqueCategorySlug(category.getStoreId(), defaultText(slug, cleanedName), category.getId()));
        category.setDescription(cleanOptional(description));
        category.setActive(resolveCategoryActive(status, active));
        if (removeImage) {
            category.setImageUrl(null);
        }
        if (image != null && !image.isEmpty()) {
            category.setImageUrl(storeCategoryImage(image));
        }
    }

    private Product findProduct(Long storeId, Long id) {
        return productRepository.findByIdAndStoreId(id, storeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    private void requireStoreOwnership(Long storeId, String authorizationHeader) {
        String ownerEmail = jwtTokenService.extractEmail(extractBearerToken(authorizationHeader));
        storeRepository.findByIdAndOwnerEmail(storeId, ownerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found"));
    }

    private boolean matchesSearch(Product product, String query) {
        if (query == null) {
            return true;
        }
        return contains(product.getName(), query) || contains(product.getSku(), query) || contains(product.getCategory(), query);
    }

    private boolean matchesStatus(Product product, String status) {
        if (status == null) {
            return true;
        }
        if ("out of stock".equals(status)) {
            return product.getStock() <= 0;
        }
        if ("best selling".equals(status)) {
            return product.isBestSelling();
        }
        if ("featured".equals(status)) {
            return product.isFeatured();
        }
        return product.getStatus() != null && product.getStatus().toLowerCase(Locale.ENGLISH).equals(status);
    }

    private ProductResponse toProductResponse(Product product) {
        BigDecimal compare = product.getCompareAtPrice();
        BigDecimal discount = compare != null && compare.compareTo(product.getPrice()) > 0 ? compare.subtract(product.getPrice()) : BigDecimal.ZERO;
        return new ProductResponse(
                product.getId(),
                product.getStoreId(),
                product.getName(),
                product.getDescription(),
                product.getSku(),
                money(product.getPrice()),
                compare == null ? null : money(compare),
                discount.setScale(2, RoundingMode.HALF_UP),
                product.getStock(),
                product.getCategory(),
                product.getCategoryId(),
                product.getImageUrl(),
                product.getStock() <= 0 ? "Out of stock" : product.getStatus(),
                product.isBestSelling(),
                product.isFeatured(),
                product.getCreatedAt(),
                productImages(product)
        );
    }

    private List<ProductImageResponse> productImages(Product product) {
        List<ProductImage> images = productImageRepository.findByProductIdOrderBySortOrderAscIdAsc(product.getId());
        if (images.isEmpty() && product.getImageUrl() != null && !product.getImageUrl().isBlank()) {
            return List.of(new ProductImageResponse(null, product.getImageUrl(), 0));
        }
        return images.stream().map(this::toProductImageResponse).toList();
    }

    private ProductImageResponse toProductImageResponse(ProductImage image) {
        return new ProductImageResponse(image.getId(), image.getImageUrl(), image.getSortOrder());
    }

    private CategoryResponse toCategoryResponse(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getStoreId(),
                category.getName(),
                defaultText(category.getSlug(), slugify(category.getName())),
                category.getDescription(),
                category.getImageUrl(),
                category.isActive(),
                category.getCreatedAt(),
                category.getUpdatedAt() == null ? category.getCreatedAt() : category.getUpdatedAt()
        );
    }

    private boolean resolveCategoryActive(String status, Boolean active) {
        if (status != null && !status.isBlank()) {
            if (status.equalsIgnoreCase("Active")) {
                return true;
            }
            if (status.equalsIgnoreCase("Draft")) {
                return false;
            }
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid category status");
        }
        return active == null || active;
    }

    private String uniqueCategorySlug(Long storeId, String value, Long currentCategoryId) {
        String base = slugify(value);
        String candidate = base;
        int suffix = 2;
        while (categorySlugExists(storeId, candidate, currentCategoryId)) {
            candidate = base + "-" + suffix;
            suffix++;
        }
        return candidate;
    }

    private boolean categorySlugExists(Long storeId, String slug, Long currentCategoryId) {
        if (currentCategoryId == null) {
            return categoryRepository.existsByStoreIdAndSlugIgnoreCase(storeId, slug);
        }
        return categoryRepository.existsByStoreIdAndSlugIgnoreCaseAndIdNot(storeId, slug, currentCategoryId);
    }

    private String slugify(String value) {
        String slug = defaultText(value, "category")
                .toLowerCase(Locale.ENGLISH)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return slug.isBlank() ? "category" : slug;
    }

    private String storeCategoryImage(MultipartFile image) {
        validateCategoryImage(image);
        String originalName = image.getOriginalFilename() == null ? "" : image.getOriginalFilename().toLowerCase(Locale.ENGLISH);
        String extension = originalName.endsWith(".webp") ? ".webp" : originalName.endsWith(".png") ? ".png" : ".jpg";
        String filename = UUID.randomUUID() + extension;
        try {
            Files.createDirectories(CATEGORY_UPLOAD_DIR);
            Files.copy(image.getInputStream(), CATEGORY_UPLOAD_DIR.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/categories/" + filename;
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to save category image");
        }
    }

    private void validateCategoryImage(MultipartFile image) {
        if (image.getSize() > MAX_CATEGORY_IMAGE_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category image must be 5MB or smaller");
        }
        String contentType = image.getContentType() == null ? "" : image.getContentType().toLowerCase(Locale.ENGLISH);
        if (!ALLOWED_CATEGORY_IMAGE_TYPES.contains(contentType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category image must be jpg, jpeg, png, or webp");
        }
    }

    private void addProductImages(Product product, List<MultipartFile> images) {
        List<MultipartFile> uploadImages = images == null ? List.of() : images.stream().filter(image -> image != null && !image.isEmpty()).toList();
        if (uploadImages.isEmpty()) {
            refreshMainProductImage(product);
            return;
        }
        List<ProductImage> existing = productImageRepository.findByProductIdOrderBySortOrderAscIdAsc(product.getId());
        int nextSortOrder = existing.stream().map(ProductImage::getSortOrder).max(Comparator.naturalOrder()).orElse(-1) + 1;
        List<ProductImage> savedImages = new ArrayList<>();
        for (MultipartFile image : uploadImages) {
            ProductImage productImage = new ProductImage();
            productImage.setProductId(product.getId());
            productImage.setImageUrl(storeProductImage(image));
            productImage.setSortOrder(nextSortOrder);
            nextSortOrder++;
            savedImages.add(productImageRepository.save(productImage));
        }
        if (existing.isEmpty() && !savedImages.isEmpty()) {
            product.setImageUrl(savedImages.get(0).getImageUrl());
            productRepository.save(product);
        } else {
            refreshMainProductImage(product);
        }
    }

    private void refreshMainProductImage(Product product) {
        List<ProductImage> images = productImageRepository.findByProductIdOrderBySortOrderAscIdAsc(product.getId());
        product.setImageUrl(images.isEmpty() ? null : images.get(0).getImageUrl());
    }

    private String storeProductImage(MultipartFile image) {
        validateProductImage(image);
        String originalName = image.getOriginalFilename() == null ? "" : image.getOriginalFilename().toLowerCase(Locale.ENGLISH);
        String extension = originalName.endsWith(".webp") ? ".webp" : originalName.endsWith(".png") ? ".png" : ".jpg";
        String filename = UUID.randomUUID() + extension;
        try {
            Files.createDirectories(PRODUCT_UPLOAD_DIR);
            Files.copy(image.getInputStream(), PRODUCT_UPLOAD_DIR.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/products/" + filename;
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to save product image");
        }
    }

    private void validateProductImage(MultipartFile image) {
        if (image.getSize() > MAX_CATEGORY_IMAGE_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product image must be 5MB or smaller");
        }
        String contentType = image.getContentType() == null ? "" : image.getContentType().toLowerCase(Locale.ENGLISH);
        if (!ALLOWED_CATEGORY_IMAGE_TYPES.contains(contentType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product image must be jpg, jpeg, png, or webp");
        }
    }

    private String normalizeStatus(String status, int stock) {
        if (stock <= 0) {
            return "Out of stock";
        }
        String value = defaultText(status, "Active");
        if (!value.equalsIgnoreCase("Active") && !value.equalsIgnoreCase("Draft") && !value.equalsIgnoreCase("Out of stock")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid product status");
        }
        return value.equalsIgnoreCase("Draft") ? "Draft" : value.equalsIgnoreCase("Out of stock") ? "Out of stock" : "Active";
    }

    private String extractBearerToken(String authorizationHeader) {
        String header = requireText(authorizationHeader, "Authorization token is required");
        if (!header.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid authorization token format");
        }
        return header.substring(7);
    }

    private BigDecimal money(BigDecimal value) {
        return (value == null ? BigDecimal.ZERO : value).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    private boolean contains(String source, String query) {
        return source != null && source.toLowerCase(Locale.ENGLISH).contains(query);
    }

    private String lower(String value) {
        return value == null || value.isBlank() ? null : value.trim().toLowerCase(Locale.ENGLISH);
    }

    private String requireText(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
        return value.trim();
    }

    private String cleanOptional(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private String defaultText(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }
}
