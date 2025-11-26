package com.example.demo.repository;

import com.example.demo.model.Role;
import com.example.demo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository interface for managing users with specific roles
 * Provides queries to find users by their assigned roles
 */
@Repository
public interface RoleRepository extends JpaRepository<User, Long> {

    /**
     * Find all users with a specific role
     * 
     * @param role the role to search for
     * @return list of users with the specified role
     */
    @Query("SELECT u FROM User u WHERE u.role = :role")
    List<User> findByRole(Role role);

    /**
     * Find all admin users
     * 
     * @return list of users with ADMIN role
     */
    @Query("SELECT u FROM User u WHERE u.role = 'ADMIN'")
    List<User> findAllAdmins();

    /**
     * Find all regular users (non-admin)
     * 
     * @return list of users with USER role only
     */
    @Query("SELECT u FROM User u WHERE u.role = 'USER'")
    List<User> findAllRegularUsers();
}
