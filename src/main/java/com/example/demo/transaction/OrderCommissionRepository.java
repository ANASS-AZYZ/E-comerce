package com.example.demo.transaction;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface OrderCommissionRepository extends JpaRepository<OrderCommission, Long> {

    Optional<OrderCommission> findByOrderId(String orderId);

    long countByStoreIdAndOwnerEmail(Long storeId, String ownerEmail);

    @Query("select coalesce(sum(c.orderTotal), 0) from OrderCommission c where c.storeId = ?1 and c.ownerEmail = ?2")
    BigDecimal sumOrderTotalByStoreIdAndOwnerEmail(Long storeId, String ownerEmail);

    List<OrderCommission> findByStoreIdAndOwnerEmailAndCreatedAtGreaterThanEqualOrderByCreatedAtAsc(
            Long storeId,
            String ownerEmail,
            LocalDateTime fromDate
    );
}
