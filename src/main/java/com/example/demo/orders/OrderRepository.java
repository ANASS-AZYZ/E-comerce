package com.example.demo.orders;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByStoreIdAndOwnerEmailOrderByCreationDateDesc(Long storeId, String ownerEmail);

    List<Order> findByStoreIdAndOwnerEmailAndAbandonedTrueOrderByCreationDateDesc(Long storeId, String ownerEmail);
}
