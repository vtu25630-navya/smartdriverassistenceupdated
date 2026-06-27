package com.project.SmartDriver.Service.Impl;

import com.project.SmartDriver.Entity.User;
import com.project.SmartDriver.Repository.UserRepository;
import com.project.SmartDriver.Service.IUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class UserService implements IUserService {

    @Autowired
    private UserRepository repo;


    @Override
    public User registerTheUser(User user) {
        Optional<User> existingUser = repo.findByEmail(user.getEmail());
        if (existingUser.isPresent()) {
            throw new RuntimeException("User already exists with this email. Please login.");
        }

        // Encode password before saving
        user.setPassword(user.getPassword());
        return repo.save(user);
    }

    @Override
    public Optional<User> loginTheUser(String email, String password) {
        Optional<User> user = repo.findByEmail(email);

        if (user.isEmpty() || user.get().getPassword() == password) {
            throw new RuntimeException("Invalid email or password");
        }

        return user;
    }

    @Override
    public User changeThePassword(String email, String newPassword) {
        Optional<User> user = repo.findByEmail(email);
        if (user.isEmpty()) {
            throw new RuntimeException("No user found with email: " + email);
        }

        User userToUpdate = user.get();
        userToUpdate.setPassword(newPassword);
        return repo.save(userToUpdate);
    }

    @Override
    public User updateUserProfile(User user, Long userId) {
        Optional<User> existingUser = repo.findById(userId);
        if (existingUser.isEmpty()) {
            throw new RuntimeException("No user found with id: " + userId);
        }

        User userToUpdate = existingUser.get();
        userToUpdate.setUsername(user.getUsername());
        userToUpdate.setEmail(user.getEmail());

        // Only update password if provided and not empty
        if (user.getPassword() != null && !user.getPassword().trim().isEmpty()) {
            userToUpdate.setPassword(user.getPassword());
        }

        return repo.save(userToUpdate);
    }

    @Override
    public List<User> getAllUsers() {
        return repo.findAll();
    }

    @Override
    public User getUserById(Long userId) {
        return repo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
    }
}