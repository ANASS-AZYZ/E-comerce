package com.example.demo.subscription;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StoreSubscriptionRepository extends JpaRepository<StoreSubscription, Long> {
    Optional<StoreSubscription> findByStoreIdAndOwnerEmail(Long storeId, String ownerEmail);
}
