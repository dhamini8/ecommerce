package com.example.demo.repository;

import com.example.demo.model.Cart;
import com.example.demo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository interface for Cart entity
 */
@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {
    
    /**
     * Find cart by user
     */
    Optional<Cart> findByUser(User user);
    
    /**
     * Find cart by user ID
     */
    Optional<Cart> findByUserId(Long userId);
    
    /**
     * Check if cart exists for user
     */
    boolean existsByUserId(Long userId);
}
