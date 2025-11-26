package com.example.demo.controller;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.ErrorResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.model.User;
import com.example.demo.security.JwtTokenProvider;
import com.example.demo.service.UserService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

/**
 * REST Controller for authentication endpoints
 * Handles user registration and login
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = { "http://localhost:3000", "http://localhost:3001" })
public class AuthController {

        private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

        @Autowired
        private AuthenticationManager authenticationManager;

        @Autowired
        private UserService userService;

        @Autowired
        private JwtTokenProvider tokenProvider;

        /**
         * Register a new user
         * POST /api/auth/register
         * 
         * @param registerRequest the registration data
         * @return ResponseEntity with user data and JWT token
         */
        @PostMapping("/register")
        public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest registerRequest) {
                try {
                        logger.info("Registration attempt for email: {}", registerRequest.getEmail());

                        // Register new user
                        User user = userService.registerUser(
                                        registerRequest.getUsername(),
                                        registerRequest.getEmail(),
                                        registerRequest.getPassword());

                        // Authenticate the newly registered user
                        Authentication authentication = authenticationManager.authenticate(
                                        new UsernamePasswordAuthenticationToken(
                                                        registerRequest.getEmail(),
                                                        registerRequest.getPassword()));

                        SecurityContextHolder.getContext().setAuthentication(authentication);

                        // Generate JWT token
                        List<String> roles = authentication.getAuthorities().stream()
                                        .map(GrantedAuthority::getAuthority)
                                        .collect(Collectors.toList());

                        String jwt = tokenProvider.generateTokenFromUsername(user.getEmail(), roles);

                        // Build response
                        AuthResponse response = new AuthResponse(
                                        jwt,
                                        user.getId(),
                                        user.getUsername(),
                                        user.getEmail(),
                                        user.getRoles());

                        logger.info("User registered successfully: {}", user.getEmail());
                        return ResponseEntity.status(HttpStatus.CREATED).body(response);

                } catch (IllegalArgumentException e) {
                        logger.error("Registration failed: {}", e.getMessage());
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                        .body(new ErrorResponse(e.getMessage(), HttpStatus.BAD_REQUEST.value()));
                } catch (Exception e) {
                        logger.error("Registration error", e);
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                        .body(new ErrorResponse("Registration failed: " + e.getMessage(),
                                                        HttpStatus.INTERNAL_SERVER_ERROR.value()));
                }
        }

        /**
         * Authenticate user and return JWT token
         * POST /api/auth/login
         * 
         * @param loginRequest the login credentials
         * @return ResponseEntity with user data and JWT token
         */
        @PostMapping("/login")
        public ResponseEntity<?> loginUser(@Valid @RequestBody LoginRequest loginRequest) {
                try {
                        logger.info("Login attempt for email: {}", loginRequest.getEmail());

                        // Authenticate user
                        Authentication authentication = authenticationManager.authenticate(
                                        new UsernamePasswordAuthenticationToken(
                                                        loginRequest.getEmail(),
                                                        loginRequest.getPassword()));

                        SecurityContextHolder.getContext().setAuthentication(authentication);

                        // Get user details
                        User user = userService.findByEmail(loginRequest.getEmail())
                                        .orElseThrow(() -> new RuntimeException("User not found"));

                        // Generate JWT token
                        List<String> roles = authentication.getAuthorities().stream()
                                        .map(GrantedAuthority::getAuthority)
                                        .collect(Collectors.toList());

                        String jwt = tokenProvider.generateTokenFromUsername(user.getEmail(), roles);

                        // Build response
                        AuthResponse response = new AuthResponse(
                                        jwt,
                                        user.getId(),
                                        user.getUsername(),
                                        user.getEmail(),
                                        user.getRoles());

                        logger.info("User logged in successfully: {}", user.getEmail());
                        return ResponseEntity.ok(response);

                } catch (BadCredentialsException e) {
                        logger.error("Login failed - invalid credentials for: {}", loginRequest.getEmail());
                        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                        .body(new ErrorResponse("Invalid email or password",
                                                        HttpStatus.UNAUTHORIZED.value()));
                } catch (Exception e) {
                        logger.error("Login error", e);
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                        .body(new ErrorResponse("Login failed: " + e.getMessage(),
                                                        HttpStatus.INTERNAL_SERVER_ERROR.value()));
                }
        }

        /**
         * Get current authenticated user info
         * GET /api/auth/me
         * 
         * @return ResponseEntity with current user data
         */
        @GetMapping("/me")
        public ResponseEntity<?> getCurrentUser() {
                try {
                        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                        String email = authentication.getName();

                        User user = userService.findByEmail(email)
                                        .orElseThrow(() -> new RuntimeException("User not found"));

                        AuthResponse response = AuthResponse.builder()
                                        .id(user.getId())
                                        .username(user.getUsername())
                                        .email(user.getEmail())
                                        .roles(user.getRoles())
                                        .build();

                        return ResponseEntity.ok(response);

                } catch (Exception e) {
                        logger.error("Error fetching current user", e);
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                        .body(new ErrorResponse("Failed to fetch user data",
                                                        HttpStatus.INTERNAL_SERVER_ERROR.value()));
                }
        }
}
