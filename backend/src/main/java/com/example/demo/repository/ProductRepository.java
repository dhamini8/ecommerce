package com.example.demo.repository;

import com.example.demo.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Product entity
 * Provides CRUD operations and custom query methods
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    
    /**
     * Find product by SKU
     */
    Optional<Product> findBySku(String sku);
    
    /**
     * Find all products by category
     */
    List<Product> findByCategory(String category);
    
    /**
     * Find products by name containing search term (case insensitive)
     */
    List<Product> findByNameContainingIgnoreCase(String name);
    
    /**
     * Check if product exists by SKU
     */
    boolean existsBySku(String sku);
    
    /**
     * Find all products with stock greater than zero
     */
    List<Product> findByStockGreaterThan(Integer minStock);
}
