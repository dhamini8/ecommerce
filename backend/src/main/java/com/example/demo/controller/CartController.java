package com.example.demo.controller;

import com.example.demo.dto.AddToCartRequest;
import com.example.demo.dto.CartResponse;
import com.example.demo.dto.ErrorResponse;
import com.example.demo.dto.UpdateCartRequest;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.CartService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for cart management
 * Handles cart operations: add, update, remove items
 */
@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class CartController {
    
    private static final Logger logger = LoggerFactory.getLogger(CartController.class);
    
    @Autowired
    private CartService cartService;
    
    @Autowired
    private UserRepository userRepository;
    
    /**
     * Get current user's cart
     * GET /api/cart
     */
    @GetMapping
    public ResponseEntity<?> getCart(@AuthenticationPrincipal UserDetails userDetails) {
        try {
            logger.info("Fetching cart for user: {}", userDetails.getUsername());
            User user = getUserFromDetails(userDetails);
            CartResponse cart = cartService.getCartForUser(user.getId());
            return ResponseEntity.ok(cart);
        } catch (Exception e) {
            logger.error("Error fetching cart", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch cart: " + e.getMessage()));
        }
    }
    
    /**
     * Add item to cart
     * POST /api/cart/add
     */
    @PostMapping("/add")
    public ResponseEntity<?> addToCart(
            @Valid @RequestBody AddToCartRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            logger.info("Adding item to cart for user: {}", userDetails.getUsername());
            User user = getUserFromDetails(userDetails);
            CartResponse cart = cartService.addToCart(user.getId(), request);
            return ResponseEntity.ok(cart);
        } catch (RuntimeException e) {
            logger.error("Error adding to cart: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            logger.error("Error adding to cart", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to add item to cart"));
        }
    }
    
    /**
     * Update cart item quantity
     * PUT /api/cart/update
     */
    @PutMapping("/update")
    public ResponseEntity<?> updateCartItem(
            @Valid @RequestBody UpdateCartRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            logger.info("Updating cart item for user: {}", userDetails.getUsername());
            User user = getUserFromDetails(userDetails);
            CartResponse cart = cartService.updateCartItem(user.getId(), request);
            return ResponseEntity.ok(cart);
        } catch (RuntimeException e) {
            logger.error("Error updating cart: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            logger.error("Error updating cart", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to update cart item"));
        }
    }
    
    /**
     * Remove item from cart
     * DELETE /api/cart/remove/{cartItemId}
     */
    @DeleteMapping("/remove/{cartItemId}")
    public ResponseEntity<?> removeFromCart(
            @PathVariable Long cartItemId,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            logger.info("Removing item from cart for user: {}", userDetails.getUsername());
            User user = getUserFromDetails(userDetails);
            CartResponse cart = cartService.removeFromCart(user.getId(), cartItemId);
            return ResponseEntity.ok(cart);
        } catch (RuntimeException e) {
            logger.error("Error removing from cart: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            logger.error("Error removing from cart", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to remove item from cart"));
        }
    }
    
    /**
     * Clear entire cart
     * DELETE /api/cart/clear
     */
    @DeleteMapping("/clear")
    public ResponseEntity<?> clearCart(@AuthenticationPrincipal UserDetails userDetails) {
        try {
            logger.info("Clearing cart for user: {}", userDetails.getUsername());
            User user = getUserFromDetails(userDetails);
            cartService.clearCart(user.getId());
            return ResponseEntity.ok().body("Cart cleared successfully");
        } catch (Exception e) {
            logger.error("Error clearing cart", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to clear cart"));
        }
    }
    
    /**
     * Helper method to get User entity from UserDetails
     */
    private User getUserFromDetails(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
