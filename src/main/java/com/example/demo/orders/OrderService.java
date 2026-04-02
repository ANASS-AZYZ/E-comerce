package com.example.demo.orders;

import com.example.demo.orders.dto.CreateOrderItemRequest;
import com.example.demo.orders.dto.CreateOrderRequest;
import com.example.demo.orders.dto.OrderListItemResponse;
import com.example.demo.store.StoreRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {

    private static final DateTimeFormatter REF_FORMAT = DateTimeFormatter.ofPattern("yyMMddHHmmss");

    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final StoreRepository storeRepository;

    public OrderService(
            OrderRepository orderRepository,
            CustomerRepository customerRepository,
            StoreRepository storeRepository
    ) {
        this.orderRepository = orderRepository;
        this.customerRepository = customerRepository;
        this.storeRepository = storeRepository;
    }

    @Transactional(readOnly = true)
    public List<OrderListItemResponse> getOrders(
            String ownerEmail,
            Long storeId,
            String searchOrders,
            String searchProducts,
            String confirmationStatus,
            String status
    ) {
        requireStoreOwnership(storeId, ownerEmail);

        List<Order> orders = orderRepository.findByStoreIdAndOwnerEmailOrderByCreationDateDesc(storeId, ownerEmail);
        return filterAndMap(orders, searchOrders, searchProducts, confirmationStatus, status);
    }

    @Transactional(readOnly = true)
    public List<OrderListItemResponse> getAbandonedOrders(String ownerEmail, Long storeId) {
        requireStoreOwnership(storeId, ownerEmail);
        List<Order> orders = orderRepository.findByStoreIdAndOwnerEmailAndAbandonedTrueOrderByCreationDateDesc(storeId, ownerEmail);
        return mapOrders(orders);
    }

    @Transactional
    public OrderListItemResponse createOrder(String ownerEmail, CreateOrderRequest request) {
        Long storeId = request.getStoreId();
        if (storeId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "storeId is required");
        }

        requireStoreOwnership(storeId, ownerEmail);

        Customer customer = resolveCustomer(storeId, ownerEmail, request);

        Order order = new Order();
        order.setReference(generateRef(storeId));
        order.setStoreId(storeId);
        order.setOwnerEmail(ownerEmail);
        order.setCreationDate(LocalDateTime.now());
        order.setCustomer(customer);
        order.setConfirmationStatus(defaultText(request.getConfirmationStatus(), "Open"));
        order.setPaymentStatus(defaultText(request.getPaymentStatus(), "Unpaid"));
        order.setShippingStatus(defaultText(request.getShippingStatus(), "Unfulfilled"));
        order.setTotal(money(request.getTotal()));
        order.setNote(cleanOptional(request.getNote()));
        order.setTags(cleanOptional(request.getTags()));
        order.setAbandoned(Boolean.TRUE.equals(request.getAbandoned()));

        List<OrderItem> items = buildItems(order, request.getItems());
        order.setItems(items);

        Order saved = orderRepository.save(order);
        return toResponse(saved);
    }

    private List<OrderListItemResponse> filterAndMap(
            List<Order> orders,
            String searchOrders,
            String searchProducts,
            String confirmationStatus,
            String status
    ) {
        String searchOrderValue = lower(searchOrders);
        String searchProductValue = lower(searchProducts);
        String confirmationValue = lower(confirmationStatus);
        String genericStatusValue = lower(status);

        return orders.stream()
                .filter(order -> matchesSearchOrder(order, searchOrderValue))
                .filter(order -> matchesSearchProduct(order, searchProductValue))
                .filter(order -> matchesConfirmation(order, confirmationValue))
                .filter(order -> matchesGenericStatus(order, genericStatusValue))
                .map(this::toResponse)
                .toList();
    }

    private List<OrderListItemResponse> mapOrders(List<Order> orders) {
        return orders.stream().map(this::toResponse).toList();
    }

    private boolean matchesSearchOrder(Order order, String value) {
        if (value == null) {
            return true;
        }

        String ref = lower(order.getReference());
        String customer = lower(order.getCustomer() == null ? null : order.getCustomer().getFullName());
        return contains(ref, value) || contains(customer, value);
    }

    private boolean matchesSearchProduct(Order order, String value) {
        if (value == null) {
            return true;
        }

        if (order.getItems() == null || order.getItems().isEmpty()) {
            return false;
        }

        return order.getItems().stream()
                .map(OrderItem::getProductName)
                .map(this::lower)
                .anyMatch(product -> contains(product, value));
    }

    private boolean matchesConfirmation(Order order, String value) {
        if (value == null) {
            return true;
        }

        return contains(lower(order.getConfirmationStatus()), value);
    }

    private boolean matchesGenericStatus(Order order, String value) {
        if (value == null) {
            return true;
        }

        return contains(lower(order.getConfirmationStatus()), value)
                || contains(lower(order.getPaymentStatus()), value)
                || contains(lower(order.getShippingStatus()), value);
    }

    private List<OrderItem> buildItems(Order order, List<CreateOrderItemRequest> itemRequests) {
        if (itemRequests == null || itemRequests.isEmpty()) {
            return new ArrayList<>();
        }

        return itemRequests.stream()
                .map(itemRequest -> toItem(order, itemRequest))
                .toList();
    }

    private OrderItem toItem(Order order, CreateOrderItemRequest request) {
        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProductName(defaultText(request.getProductName(), "Untitled Product"));

        int quantity = request.getQuantity() == null ? 1 : Math.max(1, request.getQuantity());
        item.setQuantity(quantity);

        BigDecimal unitPrice = money(request.getUnitPrice());
        item.setUnitPrice(unitPrice);
        item.setLineTotal(unitPrice.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP));
        return item;
    }

    private Customer resolveCustomer(Long storeId, String ownerEmail, CreateOrderRequest request) {
        String customerName = defaultText(request.getCustomerName(), "Guest");
        String customerEmail = cleanOptional(request.getCustomerEmail());

        if (customerEmail != null) {
            return customerRepository
                    .findFirstByStoreIdAndOwnerEmailAndEmailIgnoreCase(storeId, ownerEmail, customerEmail)
                    .orElseGet(() -> createCustomer(storeId, ownerEmail, customerName, customerEmail, request.getCustomerPhone()));
        }

        return createCustomer(storeId, ownerEmail, customerName, null, request.getCustomerPhone());
    }

    private Customer createCustomer(Long storeId, String ownerEmail, String customerName, String customerEmail, String phone) {
        Customer customer = new Customer();
        customer.setStoreId(storeId);
        customer.setOwnerEmail(ownerEmail);
        customer.setFullName(customerName);
        customer.setEmail(customerEmail);
        customer.setPhone(cleanOptional(phone));
        customer.setCreatedAt(LocalDateTime.now());
        return customerRepository.save(customer);
    }

    private String generateRef(Long storeId) {
        String stamp = REF_FORMAT.format(LocalDateTime.now());
        String suffix = String.valueOf(Math.abs((storeId + stamp).hashCode())).substring(0, 3);
        return "#" + stamp.substring(Math.max(0, stamp.length() - 5)).toUpperCase(Locale.ENGLISH) + suffix;
    }

    private OrderListItemResponse toResponse(Order order) {
        String customerName = order.getCustomer() == null ? "-" : order.getCustomer().getFullName();
        return new OrderListItemResponse(
                order.getId(),
                order.getReference(),
                order.getCreationDate(),
                customerName,
                defaultText(order.getConfirmationStatus(), "Open"),
                defaultText(order.getPaymentStatus(), "Unpaid"),
                defaultText(order.getShippingStatus(), "Unfulfilled"),
                money(order.getTotal())
        );
    }

    private void requireStoreOwnership(Long storeId, String ownerEmail) {
        storeRepository
                .findByIdAndOwnerEmail(storeId, ownerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found"));
    }

    private String lower(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.toLowerCase(Locale.ENGLISH);
    }

    private boolean contains(String candidate, String expected) {
        if (expected == null) {
            return true;
        }
        if (candidate == null) {
            return false;
        }
        return candidate.contains(expected);
    }

    private String defaultText(String value, String fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        return value.trim();
    }

    private String cleanOptional(String value) {
        if (value == null) {
            return null;
        }
        String cleaned = value.trim();
        return cleaned.isEmpty() ? null : cleaned;
    }

    private BigDecimal money(BigDecimal value) {
        BigDecimal normalized = value == null ? BigDecimal.ZERO : value;
        return normalized.max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }
}
