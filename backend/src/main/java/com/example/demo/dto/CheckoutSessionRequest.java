package com.example.demo.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for creating a Stripe checkout session
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutSessionRequest {
    
    @NotNull(message = "Order ID is required")
    private Long orderId;
}
