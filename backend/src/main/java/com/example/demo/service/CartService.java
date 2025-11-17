package com.example.demo.service;

import com.example.demo.dto.AddToCartRequest;
import com.example.demo.dto.CartResponse;
import com.example.demo.dto.UpdateCartRequest;
import com.example.demo.model.*;
import com.example.demo.repository.CartItemRepository;
import com.example.demo.repository.CartRepository;
import com.example.demo.repository.ProductRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

/**
 * Service layer for Cart-related business logic
 * Handles cart operations: add, update, remove items
 */
@Service
@Transactional
public class CartService {
    
    @Autowired
    private CartRepository cartRepository;
    
    @Autowired
    private CartItemRepository cartItemRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    /**
     * Get or create cart for user
     */
    public Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new RuntimeException("User not found"));
                    Cart cart = new Cart();
                    cart.setUser(user);
                    return cartRepository.save(cart);
                });
    }
    
    /**
     * Get cart response for user
     */
    @Transactional(readOnly = true)
    public CartResponse getCartForUser(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return buildCartResponse(cart);
    }
    
    /**
     * Add item to cart
     */
    public CartResponse addToCart(Long userId, AddToCartRequest request) {
        Cart cart = getOrCreateCart(userId);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        // Check stock availability
        if (!product.hasStock(request.getQuantity())) {
            throw new RuntimeException("Insufficient stock available");
        }
        
        // Check if item already exists in cart
        CartItem existingItem = cartItemRepository
                .findByCartIdAndProductId(cart.getId(), product.getId())
                .orElse(null);
        
        if (existingItem != null) {
            // Update existing item
            int newQuantity = existingItem.getQuantity() + request.getQuantity();
            if (!product.hasStock(newQuantity)) {
                throw new RuntimeException("Insufficient stock available");
            }
            existingItem.setQuantity(newQuantity);
            cartItemRepository.save(existingItem);
        } else {
            // Create new cart item
            CartItem cartItem = new CartItem();
            cartItem.setCart(cart);
            cartItem.setProduct(product);
            cartItem.setQuantity(request.getQuantity());
            cartItem.setPrice(product.getPrice());
            cart.addItem(cartItem);
            cartItemRepository.save(cartItem);
        }
        
        cart = cartRepository.save(cart);
        return buildCartResponse(cart);
    }
    
    /**
     * Update cart item quantity
     */
    public CartResponse updateCartItem(Long userId, UpdateCartRequest request) {
        Cart cart = getOrCreateCart(userId);
        CartItem cartItem = cartItemRepository.findById(request.getCartItemId())
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        // Verify cart item belongs to user's cart
        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new RuntimeException("Cart item does not belong to user");
        }
        
        // Check stock availability
        if (!cartItem.getProduct().hasStock(request.getQuantity())) {
            throw new RuntimeException("Insufficient stock available");
        }
        
        cartItem.setQuantity(request.getQuantity());
        cartItemRepository.save(cartItem);
        
        return buildCartResponse(cart);
    }
    
    /**
     * Remove item from cart
     */
    public CartResponse removeFromCart(Long userId, Long cartItemId) {
        Cart cart = getOrCreateCart(userId);
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        // Verify cart item belongs to user's cart
        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new RuntimeException("Cart item does not belong to user");
        }
        
        cart.removeItem(cartItem);
        cartItemRepository.delete(cartItem);
        
        return buildCartResponse(cart);
    }
    
    /**
     * Clear entire cart
     */
    public void clearCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cart.clearItems();
        cartItemRepository.deleteByCartId(cart.getId());
        cartRepository.save(cart);
    }
    
    /**
     * Build cart response DTO
     */
    private CartResponse buildCartResponse(Cart cart) {
        return CartResponse.builder()
                .cartId(cart.getId())
                .items(cart.getItems().stream()
                        .map(this::buildCartItemResponse)
                        .collect(Collectors.toList()))
                .total(cart.getTotal())
                .totalItems(cart.getTotalItems())
                .build();
    }
    
    /**
     * Build cart item response DTO
     */
    private CartResponse.CartItemResponse buildCartItemResponse(CartItem item) {
        return CartResponse.CartItemResponse.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .productImage(item.getProduct().getImageURL())
                .price(item.getPrice())
                .quantity(item.getQuantity())
                .subtotal(item.getSubtotal())
                .availableStock(item.getProduct().getStock())
                .build();
    }
}
