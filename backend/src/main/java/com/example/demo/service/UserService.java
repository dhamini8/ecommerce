package com.example.demo.service;

import com.example.demo.model.Role;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

/**
 * Service layer for User-related business logic
 * Handles user registration, authentication, and management
 */
@Service
@Transactional
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    /**
     * Register a new user with USER role by default
     * 
     * @param username the username
     * @param email the email address
     * @param rawPassword the plain text password (will be hashed)
     * @return the created User entity
     * @throws IllegalArgumentException if email or username already exists
     */
    public User registerUser(String username, String email, String rawPassword) {
        // Check if email already exists
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already in use: " + email);
        }
        
        // Check if username already exists
        if (userRepository.existsByUsername(username)) {
            throw new IllegalArgumentException("Username already taken: " + username);
        }
        
        // Create new user
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(rawPassword));
        
        // Set default role
        Set<Role> roles = new HashSet<>();
        roles.add(Role.USER);
        user.setRoles(roles);
        user.setEnabled(true);
        
        return userRepository.save(user);
    }
    
    /**
     * Register a new admin user
     * 
     * @param username the username
     * @param email the email address
     * @param rawPassword the plain text password (will be hashed)
     * @return the created User entity
     * @throws IllegalArgumentException if email or username already exists
     */
    public User registerAdmin(String username, String email, String rawPassword) {
        User user = registerUser(username, email, rawPassword);
        user.addRole(Role.ADMIN);
        return userRepository.save(user);
    }
    
    /**
     * Find user by email
     * 
     * @param email the email address
     * @return Optional containing the user if found
     */
    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    
    /**
     * Find user by username
     * 
     * @param username the username
     * @return Optional containing the user if found
     */
    @Transactional(readOnly = true)
    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }
    
    /**
     * Find user by ID
     * 
     * @param id the user ID
     * @return Optional containing the user if found
     */
    @Transactional(readOnly = true)
    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }
    
    /**
     * Check if email exists
     * 
     * @param email the email to check
     * @return true if exists, false otherwise
     */
    @Transactional(readOnly = true)
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }
    
    /**
     * Check if username exists
     * 
     * @param username the username to check
     * @return true if exists, false otherwise
     */
    @Transactional(readOnly = true)
    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }
    
    /**
     * Update user password
     * 
     * @param user the user entity
     * @param newPassword the new password (will be hashed)
     * @return updated user
     */
    public User updatePassword(User user, String newPassword) {
        user.setPassword(passwordEncoder.encode(newPassword));
        return userRepository.save(user);
    }
    
    /**
     * Enable or disable user account
     * 
     * @param userId the user ID
     * @param enabled true to enable, false to disable
     * @return updated user
     * @throws IllegalArgumentException if user not found
     */
    public User setUserEnabled(Long userId, boolean enabled) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        user.setEnabled(enabled);
        return userRepository.save(user);
    }
    
    /**
     * Add role to user
     * 
     * @param userId the user ID
     * @param role the role to add
     * @return updated user
     * @throws IllegalArgumentException if user not found
     */
    public User addRoleToUser(Long userId, Role role) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        user.addRole(role);
        return userRepository.save(user);
    }
}
