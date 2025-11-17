package com.example.demo.service;

import com.example.demo.dto.CheckoutSessionResponse;
import com.example.demo.model.Order;
import com.example.demo.model.OrderItem;
import com.example.demo.model.OrderStatus;
import com.example.demo.repository.OrderRepository;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Service for handling Stripe payment operations
 */
@Service
@Transactional
public class StripeService {
    
    private static final Logger logger = LoggerFactory.getLogger(StripeService.class);
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Value("${stripe.success.url}")
    private String successUrl;
    
    @Value("${stripe.cancel.url}")
    private String cancelUrl;
    
    /**
     * Create a Stripe checkout session for an order
     */
    public CheckoutSessionResponse createCheckoutSession(Long orderId) throws StripeException {
        // Get the order
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        // Verify order is in PENDING status
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new RuntimeException("Order is not in PENDING status");
        }
        
        // Build line items for Stripe
        List<SessionCreateParams.LineItem> lineItems = new ArrayList<>();
        for (OrderItem item : order.getItems()) {
            SessionCreateParams.LineItem lineItem = SessionCreateParams.LineItem.builder()
                    .setPriceData(
                            SessionCreateParams.LineItem.PriceData.builder()
                                    .setCurrency("usd")
                                    .setUnitAmount((long) (item.getPrice().doubleValue() * 100)) // Convert to cents
                                    .setProductData(
                                            SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                                    .setName(item.getProductName())
                                                    .build()
                                    )
                                    .build()
                    )
                    .setQuantity((long) item.getQuantity())
                    .build();
            lineItems.add(lineItem);
        }
        
        // Create Stripe checkout session
        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setSuccessUrl(successUrl + "=" + orderId + "&session_id={CHECKOUT_SESSION_ID}")
                .setCancelUrl(cancelUrl)
                .addAllLineItem(lineItems)
                .putMetadata("orderId", String.valueOf(orderId))
                .putMetadata("orderNumber", order.getOrderNumber())
                .build();
        
        Session session = Session.create(params);
        
        logger.info("Created Stripe checkout session: {} for order: {}", session.getId(), orderId);
        
        // Update order with session ID
        order.setPaymentMethod("STRIPE");
        order.setPaymentStatus("PENDING");
        orderRepository.save(order);
        
        return CheckoutSessionResponse.builder()
                .sessionId(session.getId())
                .sessionUrl(session.getUrl())
                .orderId(orderId)
                .build();
    }
    
    /**
     * Handle successful payment webhook
     */
    public void handlePaymentSuccess(String sessionId) {
        try {
            Session session = Session.retrieve(sessionId);
            String orderIdStr = session.getMetadata().get("orderId");
            
            if (orderIdStr != null) {
                Long orderId = Long.parseLong(orderIdStr);
                Order order = orderRepository.findById(orderId).orElse(null);
                
                if (order != null) {
                    order.setPaymentStatus("COMPLETED");
                    order.setStatus(OrderStatus.CONFIRMED);
                    orderRepository.save(order);
                    logger.info("Updated order {} payment status to COMPLETED", orderId);
                }
            }
        } catch (Exception e) {
            logger.error("Error handling payment success: {}", e.getMessage());
            throw new RuntimeException("Failed to process payment success", e);
        }
    }
    
    /**
     * Handle failed/cancelled payment webhook
     */
    public void handlePaymentFailure(String sessionId) {
        try {
            Session session = Session.retrieve(sessionId);
            String orderIdStr = session.getMetadata().get("orderId");
            
            if (orderIdStr != null) {
                Long orderId = Long.parseLong(orderIdStr);
                Order order = orderRepository.findById(orderId).orElse(null);
                
                if (order != null) {
                    order.setPaymentStatus("FAILED");
                    orderRepository.save(order);
                    logger.info("Updated order {} payment status to FAILED", orderId);
                }
            }
        } catch (Exception e) {
            logger.error("Error handling payment failure: {}", e.getMessage());
        }
    }
}
