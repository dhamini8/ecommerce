package com.example.demo.controller;

import com.example.demo.dto.ErrorResponse;
import com.example.demo.model.Role;
import com.example.demo.model.User;
import com.example.demo.repository.RoleRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for admin-only operations
 * All endpoints require ADMIN role
 */
@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    
    private static final Logger logger = LoggerFactory.getLogger(AdminController.class);
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private RoleRepository roleRepository;
    
    @Autowired
    private UserService userService;
    
    /**
     * Get all users
     * GET /api/admin/users
     * 
     * @return list of all users
     */
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userRepository.findAll();
            logger.info("Retrieved {} users", users.size());
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            logger.error("Error fetching users", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch users", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Get all admin users
     * GET /api/admin/users/admins
     * 
     * @return list of admin users
     */
    @GetMapping("/users/admins")
    public ResponseEntity<?> getAllAdmins() {
        try {
            List<User> admins = roleRepository.findAllAdmins();
            logger.info("Retrieved {} admin users", admins.size());
            return ResponseEntity.ok(admins);
        } catch (Exception e) {
            logger.error("Error fetching admin users", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch admin users", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Get all regular (non-admin) users
     * GET /api/admin/users/regular
     * 
     * @return list of regular users
     */
    @GetMapping("/users/regular")
    public ResponseEntity<?> getRegularUsers() {
        try {
            List<User> regularUsers = roleRepository.findAllRegularUsers();
            logger.info("Retrieved {} regular users", regularUsers.size());
            return ResponseEntity.ok(regularUsers);
        } catch (Exception e) {
            logger.error("Error fetching regular users", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch regular users", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Get user by ID
     * GET /api/admin/users/{id}
     * 
     * @param id the user ID
     * @return user details
     */
    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
            return ResponseEntity.ok(user);
        } catch (IllegalArgumentException e) {
            logger.error("User not found: {}", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(e.getMessage(), HttpStatus.NOT_FOUND.value()));
        } catch (Exception e) {
            logger.error("Error fetching user", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch user", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Promote user to admin
     * POST /api/admin/users/{id}/promote
     * 
     * @param id the user ID
     * @return updated user
     */
    @PostMapping("/users/{id}/promote")
    public ResponseEntity<?> promoteToAdmin(@PathVariable Long id) {
        try {
            User user = userService.addRoleToUser(id, Role.ADMIN);
            logger.info("User {} promoted to admin", id);
            return ResponseEntity.ok(user);
        } catch (IllegalArgumentException e) {
            logger.error("User not found: {}", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(e.getMessage(), HttpStatus.NOT_FOUND.value()));
        } catch (Exception e) {
            logger.error("Error promoting user to admin", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to promote user", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Enable or disable user account
     * PUT /api/admin/users/{id}/status
     * 
     * @param id the user ID
     * @param enabled true to enable, false to disable
     * @return updated user
     */
    @PutMapping("/users/{id}/status")
    public ResponseEntity<?> setUserStatus(@PathVariable Long id, @RequestParam boolean enabled) {
        try {
            User user = userService.setUserEnabled(id, enabled);
            logger.info("User {} status changed to: {}", id, enabled ? "enabled" : "disabled");
            return ResponseEntity.ok(user);
        } catch (IllegalArgumentException e) {
            logger.error("User not found: {}", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(e.getMessage(), HttpStatus.NOT_FOUND.value()));
        } catch (Exception e) {
            logger.error("Error changing user status", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to change user status", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Delete user
     * DELETE /api/admin/users/{id}
     * 
     * @param id the user ID
     * @return success message
     */
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            if (!userRepository.existsById(id)) {
                throw new IllegalArgumentException("User not found with id: " + id);
            }
            userRepository.deleteById(id);
            logger.info("User {} deleted", id);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "User deleted successfully");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            logger.error("User not found: {}", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new ErrorResponse(e.getMessage(), HttpStatus.NOT_FOUND.value()));
        } catch (Exception e) {
            logger.error("Error deleting user", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to delete user", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
    
    /**
     * Get user statistics
     * GET /api/admin/stats
     * 
     * @return user statistics
     */
    @GetMapping("/stats")
    public ResponseEntity<?> getUserStats() {
        try {
            long totalUsers = userRepository.count();
            long adminCount = roleRepository.findAllAdmins().size();
            long regularUserCount = roleRepository.findAllRegularUsers().size();
            
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalUsers", totalUsers);
            stats.put("adminCount", adminCount);
            stats.put("regularUserCount", regularUserCount);
            
            logger.info("Retrieved user statistics");
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            logger.error("Error fetching user statistics", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch statistics", HttpStatus.INTERNAL_SERVER_ERROR.value()));
        }
    }
}
