package com.example.demo.orders;

import com.example.demo.orders.dto.CreateOrderItemRequest;
import com.example.demo.orders.dto.CreateOrderRequest;
import com.example.demo.orders.dto.BulkOrderRequest;
import com.example.demo.orders.dto.BulkOrderResponse;
import com.example.demo.orders.dto.OrderChartPoint;
import com.example.demo.orders.dto.OrderDetailResponse;
import com.example.demo.orders.dto.OrderItemResponse;
import com.example.demo.orders.dto.OrderListItemResponse;
import com.example.demo.orders.dto.StoreOrdersSummaryResponse;
import com.example.demo.store.StoreRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {

    private static final DateTimeFormatter REF_FORMAT = DateTimeFormatter.ofPattern("yyMMddHHmmss");
    private static final Set<String> CONFIRMATION_STATUSES = Set.of("Pending", "Confirmed", "Cancelled");
    private static final Set<String> PAYMENT_STATUSES = Set.of("Paid", "Pending", "Cash on Delivery", "Refunded");
    private static final Set<String> SHIPPING_STATUSES = Set.of("Preparing", "Shipped", "Delivered", "Returned");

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
            String paymentStatus,
            String shippingStatus,
            String status
    ) {
        requireStoreOwnership(storeId, ownerEmail);

        List<Order> orders = orderRepository.findByStoreIdAndOwnerEmailOrderByCreationDateDesc(storeId, ownerEmail);
        return filterAndMap(orders, searchOrders, searchProducts, confirmationStatus, paymentStatus, shippingStatus, status);
    }

    @Transactional(readOnly = true)
    public List<OrderListItemResponse> getAbandonedOrders(String ownerEmail, Long storeId) {
        requireStoreOwnership(storeId, ownerEmail);
        List<Order> orders = orderRepository.findByStoreIdAndOwnerEmailAndAbandonedTrueOrderByCreationDateDesc(storeId, ownerEmail);
        return mapOrders(orders);
    }

    @Transactional
    public OrderDetailResponse getOrder(String ownerEmail, Long id) {
        Order order = findOwnedOrder(ownerEmail, id);
        return toDetailResponse(order);
    }

    @Transactional
    public OrderDetailResponse createOrder(String ownerEmail, CreateOrderRequest request) {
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
        applyOrderRequest(order, customer, request, true);

        Order saved = orderRepository.save(order);
        return toDetailResponse(saved);
    }

    @Transactional
    public OrderDetailResponse updateOrder(String ownerEmail, Long id, CreateOrderRequest request) {
        Order order = findOwnedOrder(ownerEmail, id);
        Long storeId = request.getStoreId() == null ? order.getStoreId() : request.getStoreId();
        requireStoreOwnership(storeId, ownerEmail);

        Customer customer = resolveCustomer(storeId, ownerEmail, request);
        order.setStoreId(storeId);
        applyOrderRequest(order, customer, request, false);

        Order saved = orderRepository.save(order);
        return toDetailResponse(saved);
    }

    @Transactional
    public void deleteOrder(String ownerEmail, Long id) {
        Order order = findOwnedOrder(ownerEmail, id);
        orderRepository.delete(order);
    }

    @Transactional(readOnly = true)
    public String exportOrders(
            String ownerEmail,
            Long storeId,
            String searchOrders,
            String searchProducts,
            String confirmationStatus,
            String paymentStatus,
            String shippingStatus,
            String status
    ) {
        List<OrderListItemResponse> orders = getOrders(ownerEmail, storeId, searchOrders, searchProducts, confirmationStatus, paymentStatus, shippingStatus, status);
        List<String> rows = new ArrayList<>();
        rows.add("Reference,Creation Date,Customer,Confirmation Status,Payment Status,Shipping Status,Total");
        for (OrderListItemResponse order : orders) {
            rows.add(csv(order.reference()) + ","
                    + csv(order.creationDate().toString()) + ","
                    + csv(order.customer()) + ","
                    + csv(order.confirmationStatus()) + ","
                    + csv(order.paymentStatus()) + ","
                    + csv(order.shippingStatus()) + ","
                    + csv(order.total().toPlainString()));
        }
        return String.join("\n", rows);
    }

    @Transactional
    public BulkOrderResponse bulkOrders(String ownerEmail, BulkOrderRequest request) {
        if (request.getStoreId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "storeId is required");
        }
        requireStoreOwnership(request.getStoreId(), ownerEmail);
        if (request.getOrderIds() == null || request.getOrderIds().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select at least one order");
        }

        String operation = lower(request.getOperation());
        if (operation == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Operation is required");
        }

        int affected = 0;
        for (Long orderId : new HashSet<>(request.getOrderIds())) {
            Order order = findOwnedOrder(ownerEmail, orderId);
            if (!order.getStoreId().equals(request.getStoreId())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found in active store");
            }

            switch (operation) {
                case "delete" -> orderRepository.delete(order);
                case "confirm" -> order.setConfirmationStatus("Confirmed");
                case "cancel" -> order.setConfirmationStatus("Cancelled");
                case "mark_paid" -> order.setPaymentStatus("Paid");
                case "mark_delivered" -> order.setShippingStatus("Delivered");
                default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported bulk operation");
            }
            affected++;
        }
        return new BulkOrderResponse(affected, affected + " order(s) updated");
    }

    @Transactional(readOnly = true)
    public StoreOrdersSummaryResponse getStoreOrdersSummary(String ownerEmail, Long storeId) {
        requireStoreOwnership(storeId, ownerEmail);
        List<Order> orders = orderRepository.findByStoreIdAndOwnerEmailOrderByCreationDateDesc(storeId, ownerEmail);
        BigDecimal sales = orders.stream()
                .map(Order::getTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal average = orders.isEmpty()
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : sales.divide(BigDecimal.valueOf(orders.size()), 2, RoundingMode.HALF_UP);
        return new StoreOrdersSummaryResponse(
                orders.size(),
                average,
                0,
                sales,
                chartForCurrentWeek(orders)
        );
    }

    private void applyOrderRequest(Order order, Customer customer, CreateOrderRequest request, boolean creating) {
        if (creating) {
            order.setCreationDate(LocalDateTime.now());
        }
        order.setCustomer(customer);
        order.setConfirmationStatus(normalizeStatus(request.getConfirmationStatus(), CONFIRMATION_STATUSES, "Pending", "confirmationStatus"));
        order.setPaymentStatus(normalizeStatus(request.getPaymentStatus(), PAYMENT_STATUSES, "Pending", "paymentStatus"));
        order.setShippingStatus(normalizeStatus(request.getShippingStatus(), SHIPPING_STATUSES, "Preparing", "shippingStatus"));
        order.setNote(cleanOptional(request.getNote()));
        order.setTags(cleanOptional(request.getTags()));
        order.setAbandoned(Boolean.TRUE.equals(request.getAbandoned()));

        if (request.getItems() != null) {
            order.getItems().clear();
            order.getItems().addAll(buildItems(order, request.getItems()));
        }

        BigDecimal calculatedSubtotal = order.getItems().stream()
                .map(OrderItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal subtotal = request.getSubtotal() == null ? calculatedSubtotal : money(request.getSubtotal());
        BigDecimal total = request.getTotal() == null
                ? subtotal.add(money(request.getShippingFee())).add(money(request.getTax())).subtract(money(request.getDiscount()))
                : money(request.getTotal());
        order.setTotal(total);
    }

    private List<OrderListItemResponse> filterAndMap(
            List<Order> orders,
            String searchOrders,
            String searchProducts,
            String confirmationStatus,
            String paymentStatus,
            String shippingStatus,
            String status
    ) {
        String searchOrderValue = lower(searchOrders);
        String searchProductValue = lower(searchProducts);
        String confirmationValue = lower(confirmationStatus);
        String paymentValue = lower(paymentStatus);
        String shippingValue = lower(shippingStatus);
        String genericStatusValue = lower(status);

        return orders.stream()
                .filter(order -> matchesSearchOrder(order, searchOrderValue))
                .filter(order -> matchesSearchProduct(order, searchProductValue))
                .filter(order -> matchesConfirmation(order, confirmationValue))
                .filter(order -> matchesPayment(order, paymentValue))
                .filter(order -> matchesShipping(order, shippingValue))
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
        String phone = lower(order.getCustomer() == null ? null : order.getCustomer().getPhone());
        String email = lower(order.getCustomer() == null ? null : order.getCustomer().getEmail());
        return contains(ref, value) || contains(customer, value) || contains(phone, value) || contains(email, value);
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

    private boolean matchesPayment(Order order, String value) {
        if (value == null) {
            return true;
        }
        return contains(lower(order.getPaymentStatus()), value);
    }

    private boolean matchesShipping(Order order, String value) {
        if (value == null) {
            return true;
        }
        return contains(lower(order.getShippingStatus()), value);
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
        BigDecimal discount = money(request.getDiscount());
        BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(quantity)).subtract(discount);
        item.setLineTotal(lineTotal.max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP));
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

    private OrderDetailResponse toDetailResponse(Order order) {
        Customer customer = order.getCustomer();
        return new OrderDetailResponse(
                order.getId(),
                order.getReference(),
                order.getStoreId(),
                order.getCreationDate(),
                customer == null ? "-" : customer.getFullName(),
                customer == null ? null : customer.getEmail(),
                customer == null ? null : customer.getPhone(),
                defaultText(order.getConfirmationStatus(), "Pending"),
                defaultText(order.getPaymentStatus(), "Pending"),
                defaultText(order.getShippingStatus(), "Preparing"),
                money(order.getTotal()),
                order.getNote(),
                order.getTags(),
                order.getItems().stream()
                        .map(item -> new OrderItemResponse(item.getId(), item.getProductName(), item.getQuantity(), money(item.getUnitPrice()), money(item.getLineTotal())))
                        .toList()
        );
    }

    private Order findOwnedOrder(String ownerEmail, Long id) {
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Order id is required");
        }
        return orderRepository.findById(id)
                .filter(order -> order.getOwnerEmail().equalsIgnoreCase(ownerEmail))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    }

    private List<OrderChartPoint> chartForCurrentWeek(List<Order> orders) {
        List<OrderChartPoint> chart = new ArrayList<>();
        LocalDateTime today = LocalDateTime.now();
        for (int index = 6; index >= 0; index--) {
            LocalDateTime day = today.minusDays(index);
            List<Order> dayOrders = orders.stream()
                    .filter(order -> order.getCreationDate().toLocalDate().equals(day.toLocalDate()))
                    .toList();
            BigDecimal sales = dayOrders.stream()
                    .map(Order::getTotal)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .setScale(2, RoundingMode.HALF_UP);
            String label = day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            chart.add(new OrderChartPoint(label, dayOrders.size(), sales));
        }
        return chart;
    }

    private void requireStoreOwnership(Long storeId, String ownerEmail) {
        storeRepository
                .findByIdAndOwnerEmail(storeId, ownerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found"));
    }

    private String normalizeStatus(String status, Set<String> allowed, String fallback, String field) {
        String value = defaultText(status, fallback);
        return allowed.stream()
                .filter(option -> option.equalsIgnoreCase(value))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid " + field));
    }

    private String csv(String value) {
        String escaped = value == null ? "" : value.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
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
