package com.edutrack.service;

import com.edutrack.dto.LoginRequest;
import com.edutrack.dto.UserDto;
import com.edutrack.model.User;
import com.edutrack.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public UserDto authenticate(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            // Using plain text comparison since no encoder is installed yet.
            if (user.getPassword().equals(request.getPassword())) {
                return new UserDto(user);
            }
        }
        throw new RuntimeException("Invalid credentials");
    }

    public User getUserById(Integer userId) {
        return userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
    }
}
