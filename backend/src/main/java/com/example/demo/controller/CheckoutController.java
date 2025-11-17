package com.example.demo.controller;

import com.example.demo.dto.CheckoutSessionRequest;
import com.example.demo.dto.CheckoutSessionResponse;
import com.example.demo.dto.ErrorResponse;
import com.example.demo.service.StripeService;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.checkout.Session;
import com.stripe.net.Webhook;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for Stripe checkout and webhook handling
 */
@RestController
@RequestMapping("/api/checkout")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class CheckoutController {
    
    private static final Logger logger = LoggerFactory.getLogger(CheckoutController.class);
    
    @Autowired
    private StripeService stripeService;
    
    @Value("${stripe.webhook.secret}")
    private String webhookSecret;
    
    /**
     * Create Stripe checkout session
     * POST /api/checkout/session
     */
    @PostMapping("/session")
    public ResponseEntity<?> createCheckoutSession(@Valid @RequestBody CheckoutSessionRequest request) {
        try {
            logger.info("Creating checkout session for order: {}", request.getOrderId());
            CheckoutSessionResponse response = stripeService.createCheckoutSession(request.getOrderId());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Error creating checkout session: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        } catch (Exception e) {
            logger.error("Error creating checkout session", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to create checkout session"));
        }
    }
    
    /**
     * Verify payment status by session ID
     * GET /api/checkout/verify/{sessionId}
     */
    @GetMapping("/verify/{sessionId}")
    public ResponseEntity<?> verifyPayment(@PathVariable String sessionId) {
        try {
            logger.info("Verifying payment for session: {}", sessionId);
            stripeService.handlePaymentSuccess(sessionId);
            return ResponseEntity.ok("Payment verified and order updated");
        } catch (Exception e) {
            logger.error("Error verifying payment: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to verify payment"));
        }
    }
    
    /**
     * Stripe webhook endpoint for payment events
     * POST /api/checkout/webhook
     */
    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {
        
        Event event;
        
        try {
            // Verify webhook signature
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            logger.error("Invalid signature: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid signature");
        }
        
        // Handle the event
        logger.info("Received webhook event: {}", event.getType());
        
        switch (event.getType()) {
            case "checkout.session.completed":
                Session session = (Session) event.getDataObjectDeserializer().getObject().orElse(null);
                if (session != null) {
                    logger.info("Payment succeeded for session: {}", session.getId());
                    stripeService.handlePaymentSuccess(session.getId());
                }
                break;
                
            case "checkout.session.expired":
            case "checkout.session.async_payment_failed":
                Session failedSession = (Session) event.getDataObjectDeserializer().getObject().orElse(null);
                if (failedSession != null) {
                    logger.info("Payment failed for session: {}", failedSession.getId());
                    stripeService.handlePaymentFailure(failedSession.getId());
                }
                break;
                
            default:
                logger.info("Unhandled event type: {}", event.getType());
        }
        
        return ResponseEntity.ok("Webhook received");
    }
}
