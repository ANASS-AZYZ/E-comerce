package com.example.demo.transaction;

import com.example.demo.store.Store;
import com.example.demo.store.StoreRepository;
import com.example.demo.subscription.StoreSubscription;
import com.example.demo.subscription.StoreSubscriptionRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TransactionService {

    private static final BigDecimal ACTIVATION_MIN_BALANCE = new BigDecimal("1.00");
    private static final BigDecimal LEGACY_DEFAULT_BALANCE = new BigDecimal("1.00");
    private static final BigDecimal LEGACY_DEFAULT_DUE_AMOUNT = new BigDecimal("0.94");

    private final StoreRepository storeRepository;
    private final StoreSubscriptionRepository storeSubscriptionRepository;
    private final OrderCommissionRepository orderCommissionRepository;
    private final BigDecimal fixedCommissionFee;
    private final BigDecimal commissionRate;

    public TransactionService(
            StoreRepository storeRepository,
            StoreSubscriptionRepository storeSubscriptionRepository,
            OrderCommissionRepository orderCommissionRepository,
            @Value("${app.commission.fixed-fee:0.20}") BigDecimal fixedCommissionFee,
            @Value("${app.commission.rate:0.00}") BigDecimal commissionRate
    ) {
        this.storeRepository = storeRepository;
        this.storeSubscriptionRepository = storeSubscriptionRepository;
        this.orderCommissionRepository = orderCommissionRepository;
        this.fixedCommissionFee = nonNegativeMoney(fixedCommissionFee);
        this.commissionRate = commissionRate == null ? BigDecimal.ZERO : commissionRate.max(BigDecimal.ZERO);
    }

    @Transactional
    public StoreSubscription rechargeBalance(Long storeId, String ownerEmail, BigDecimal amount) {
        BigDecimal normalizedAmount = positiveMoney(amount, "Recharge amount must be greater than 0");

        Store store = requireStore(storeId, ownerEmail);
        StoreSubscription subscription = getOrCreateSubscription(storeId, ownerEmail);

        subscription.setBalance(money(subscription.getBalance().add(normalizedAmount)));

        if (!store.isPaid() && subscription.getBalance().compareTo(ACTIVATION_MIN_BALANCE) >= 0) {
            store.setPaid(true);
        }

        storeRepository.save(store);
        return storeSubscriptionRepository.save(subscription);
    }

    @Transactional
    public StoreSubscription processCommission(Long storeId, String ownerEmail, String orderId, BigDecimal orderTotal) {
        String normalizedOrderId = requireText(orderId, "Order ID is required");

        if (orderCommissionRepository.findByOrderId(normalizedOrderId).isPresent()) {
            return getOrCreateSubscription(storeId, ownerEmail);
        }

        Store store = requireStore(storeId, ownerEmail);
        StoreSubscription subscription = getOrCreateSubscription(storeId, ownerEmail);

        BigDecimal normalizedOrderTotal = nonNegativeMoney(orderTotal);
        BigDecimal commissionFee = calculateCommissionFee(normalizedOrderTotal);

        subscription.setDueAmount(money(subscription.getDueAmount().add(commissionFee)));

        BigDecimal nextBalance = subscription.getBalance().subtract(commissionFee);
        if (nextBalance.compareTo(BigDecimal.ZERO) <= 0) {
            subscription.setBalance(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
            store.setPaid(false);
        } else {
            subscription.setBalance(money(nextBalance));
        }

        OrderCommission commission = new OrderCommission();
        commission.setOrderId(normalizedOrderId);
        commission.setStoreId(storeId);
        commission.setOwnerEmail(ownerEmail);
        commission.setOrderTotal(normalizedOrderTotal);
        commission.setCommissionFee(commissionFee);
        commission.setCreatedAt(LocalDateTime.now());

        orderCommissionRepository.save(commission);
        storeRepository.save(store);
        return storeSubscriptionRepository.save(subscription);
    }

    @Transactional
    public StoreSubscription consumeAICredit(Long storeId, String ownerEmail) {
        requireStore(storeId, ownerEmail);
        StoreSubscription subscription = getOrCreateSubscription(storeId, ownerEmail);

        if (subscription.getAiCredit() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Insufficient AI credits");
        }

        subscription.setAiCredit(subscription.getAiCredit() - 1);
        return storeSubscriptionRepository.save(subscription);
    }

    @Transactional
    public StoreSubscription addAICredits(Long storeId, String ownerEmail, Integer credits) {
        int normalizedCredits = credits == null ? 0 : credits;
        if (normalizedCredits <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Credits must be greater than 0");
        }

        requireStore(storeId, ownerEmail);
        StoreSubscription subscription = getOrCreateSubscription(storeId, ownerEmail);
        subscription.setAiCredit(subscription.getAiCredit() + normalizedCredits);
        return storeSubscriptionRepository.save(subscription);
    }

    @Transactional
    public StoreSubscription getOrCreateSubscription(Long storeId, String ownerEmail) {
        StoreSubscription subscription = storeSubscriptionRepository
                .findByStoreIdAndOwnerEmail(storeId, ownerEmail)
                .orElseGet(() -> createDefaultSubscription(storeId, ownerEmail));

        boolean updatedSubscription = false;
        if (isLegacyDefaultSeed(subscription)) {
            subscription.setBalance(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
            subscription.setDueAmount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
            updatedSubscription = true;
        }

        Store store = requireStore(storeId, ownerEmail);
        if (subscription.getBalance().compareTo(BigDecimal.ZERO) <= 0 && store.isPaid()) {
            store.setPaid(false);
            storeRepository.save(store);
        }

        if (updatedSubscription) {
            return storeSubscriptionRepository.save(subscription);
        }

        return subscription;
    }

    private boolean isLegacyDefaultSeed(StoreSubscription subscription) {
        if (subscription.getAiCredit() != 0) {
            return false;
        }

        if (subscription.getBalance() == null || subscription.getDueAmount() == null) {
            return false;
        }

        if (subscription.getBalance().compareTo(LEGACY_DEFAULT_BALANCE) != 0) {
            return false;
        }

        if (subscription.getDueAmount().compareTo(LEGACY_DEFAULT_DUE_AMOUNT) != 0) {
            return false;
        }

        long commissions = orderCommissionRepository.countByStoreIdAndOwnerEmail(
                subscription.getStoreId(),
                subscription.getOwnerEmail()
        );

        return commissions == 0;
    }

    private StoreSubscription createDefaultSubscription(Long storeId, String ownerEmail) {
        StoreSubscription subscription = new StoreSubscription();
        subscription.setStoreId(storeId);
        subscription.setOwnerEmail(ownerEmail);
        subscription.setAiCredit(0);
        subscription.setBalance(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
        subscription.setDueAmount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
        subscription.setPlanName("Default");
        subscription.setCreatedAt(LocalDateTime.now());
        return storeSubscriptionRepository.save(subscription);
    }

    private Store requireStore(Long storeId, String ownerEmail) {
        return storeRepository
                .findByIdAndOwnerEmail(storeId, ownerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Store not found"));
    }

    private BigDecimal calculateCommissionFee(BigDecimal orderTotal) {
        BigDecimal byRate = orderTotal.multiply(commissionRate);
        return money(fixedCommissionFee.add(byRate));
    }

    private BigDecimal positiveMoney(BigDecimal value, String message) {
        BigDecimal normalized = value == null ? BigDecimal.ZERO : value;
        if (normalized.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
        return money(normalized);
    }

    private BigDecimal nonNegativeMoney(BigDecimal value) {
        BigDecimal normalized = value == null ? BigDecimal.ZERO : value;
        return money(normalized.max(BigDecimal.ZERO));
    }

    private BigDecimal money(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private String requireText(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
        return value.trim();
    }
}
