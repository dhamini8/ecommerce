package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main Spring Boot Application class for E-commerce Backend
 * Configures and launches the Spring Boot application
 */
@SpringBootApplication
public class DemoApplication {

	public static void main(String[] args) {
		SpringApplication.run(DemoApplication.class, args);
		System.out.println("========================================");
		System.out.println("E-commerce Backend Started Successfully!");
		System.out.println("Server running on: http://localhost:8080");
		System.out.println("API Documentation: http://localhost:8080/api");
		System.out.println("========================================");
	}

}
