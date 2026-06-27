package com.project.SmartDriver.Service;

import com.project.SmartDriver.Entity.User;

import java.util.List;
import java.util.Optional;

public interface IUserService {
    User registerTheUser(User user);
    Optional<User> loginTheUser(String email, String password);
    User changeThePassword(String email, String encodedPassword);
    User updateUserProfile(User user, Long userId);
    List<User> getAllUsers();
    User getUserById(Long userId);
}