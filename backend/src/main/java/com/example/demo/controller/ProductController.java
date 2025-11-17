package com.example.demo.controller;

import com.example.demo.dto.ErrorResponse;
import com.example.demo.dto.ProductRequest;
import com.example.demo.dto.ProductResponse;
import com.example.demo.model.Product;
import com.example.demo.service.ProductService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * REST Controller for product management
 * Handles product CRUD operations and catalog browsing
 */
@RestController
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class ProductController {
    
    private static final Logger logger = LoggerFactory.getLogger(ProductController.class);
    
    @Autowired
    private ProductService productService;
    
    /**
     * Get all products
     * GET /api/products
     * Public endpoint - anyone can view products
     */
    @GetMapping("/api/products")
    public ResponseEntity<List<ProductResponse>> getAllProducts() {
        try {
            logger.info("Fetching all products");
            List<Product> products = productService.getAllProducts();
            List<ProductResponse> response = products.stream()
                    .map(ProductResponse::fromEntity)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error fetching products", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Get product by ID
     * GET /api/products/{id}
     * Public endpoint
     */
    @GetMapping("/api/products/{id}")
    public ResponseEntity<?> getProductById(@PathVariable Long id) {
        try {
            logger.info("Fetching product with id: {}", id);
            Product product = productService.getProductById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
            
            return ResponseEntity.ok(ProductResponse.fromEntity(product));
        } catch (IllegalArgumentException e) {
            logger.error("Product not found: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(e.getMessage(), HttpStatus.NOT_FOUND.value()));
        } catch (Exception e) {
            logger.error("Error fetching product", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch product", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Search products by name
     * GET /api/products/search?q=searchTerm
     * Public endpoint
     */
    @GetMapping("/api/products/search")
    public ResponseEntity<List<ProductResponse>> searchProducts(@RequestParam String q) {
        try {
            logger.info("Searching products with term: {}", q);
            List<Product> products = productService.searchProducts(q);
            List<ProductResponse> response = products.stream()
                    .map(ProductResponse::fromEntity)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error searching products", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Get products by category
     * GET /api/products/category/{category}
     * Public endpoint
     */
    @GetMapping("/api/products/category/{category}")
    public ResponseEntity<List<ProductResponse>> getProductsByCategory(@PathVariable String category) {
        try {
            logger.info("Fetching products for category: {}", category);
            List<Product> products = productService.getProductsByCategory(category);
            List<ProductResponse> response = products.stream()
                    .map(ProductResponse::fromEntity)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error fetching products by category", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Create new product
     * POST /api/admin/products
     * Admin only
     */
    @PostMapping("/api/admin/products")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createProduct(@Valid @RequestBody ProductRequest request) {
        try {
            logger.info("Creating new product: {}", request.getName());
            Product product = productService.createProduct(request);
            logger.info("Product created successfully with id: {}", product.getId());
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ProductResponse.fromEntity(product));
        } catch (IllegalArgumentException e) {
            logger.error("Product creation failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage(), HttpStatus.BAD_REQUEST.value()));
        } catch (Exception e) {
            logger.error("Error creating product", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to create product: " + e.getMessage(),
                            HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Update existing product
     * PUT /api/admin/products/{id}
     * Admin only
     */
    @PutMapping("/api/admin/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, 
                                          @Valid @RequestBody ProductRequest request) {
        try {
            logger.info("Updating product with id: {}", id);
            Product product = productService.updateProduct(id, request);
            logger.info("Product updated successfully");
            return ResponseEntity.ok(ProductResponse.fromEntity(product));
        } catch (IllegalArgumentException e) {
            logger.error("Product update failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage(), HttpStatus.BAD_REQUEST.value()));
        } catch (Exception e) {
            logger.error("Error updating product", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to update product: " + e.getMessage(),
                            HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Delete product
     * DELETE /api/admin/products/{id}
     * Admin only
     */
    @DeleteMapping("/api/admin/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        try {
            logger.info("Deleting product with id: {}", id);
            productService.deleteProduct(id);
            logger.info("Product deleted successfully");
            return ResponseEntity.ok().body("Product deleted successfully");
        } catch (IllegalArgumentException e) {
            logger.error("Product deletion failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(e.getMessage(), HttpStatus.NOT_FOUND.value()));
        } catch (Exception e) {
            logger.error("Error deleting product", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to delete product: " + e.getMessage(),
                            HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
}
