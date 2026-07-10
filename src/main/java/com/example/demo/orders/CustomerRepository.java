package com.example.demo.orders;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findFirstByStoreIdAndOwnerEmailAndEmailIgnoreCase(Long storeId, String ownerEmail, String email);
}
