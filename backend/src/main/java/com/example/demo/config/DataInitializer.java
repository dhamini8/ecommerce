package com.example.demo.config;

import com.example.demo.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Data Initializer for application startup tasks
 * Can be used to seed initial data if needed
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private UserService userService;

    @Override
    public void run(String... args) throws Exception {
        logger.info("Application initialized successfully");

        // Create or promote admin user
        String adminEmail = "admin@ecommerce.com";
        if (userService.existsByEmail(adminEmail)) {
            userService.findByEmail(adminEmail).ifPresent(user -> {
                if (!user.isAdmin()) {
                    logger.info("Promoting existing user {} to ADMIN", adminEmail);
                    userService.addRoleToUser(user.getId(), com.example.demo.model.Role.ADMIN);
                } else {
                    logger.info("Admin user {} already exists", adminEmail);
                }
            });
        } else {
            logger.info("Creating default admin user: {}", adminEmail);
            userService.registerAdmin("Admin", adminEmail, "admin123");
        }

        logger.info("Users can register via /api/auth/register endpoint");
    }
}
