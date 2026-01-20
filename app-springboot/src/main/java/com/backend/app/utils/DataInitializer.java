package com.backend.app.utils;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.backend.app.modal.Role;
import com.backend.app.modal.User;
import com.backend.app.repo.UserRepository;

@Configuration
public class DataInitializer {

    private final UserRepository userRepository;

    DataInitializer(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
    @Bean
    CommandLineRunner initDatabase(
            UserRepository userRepo,
            PasswordEncoder passwordEncoder) {
        return args -> {
            if (!userRepo.findByRole(Role.ADMIN).isPresent()) {
                User admin = User.builder()
                        .email("admin@example.com")
                        .password(passwordEncoder.encode("admin123"))
                        .role(Role.ADMIN)
                        .build();

                userRepo.save(admin);

                System.out.println("✅ Default admin created");
            }

            if (!userRepo.findByRole(Role.USER).isPresent()) {
                User user = User.builder()
                        .email("user@example.com")
                        .password(passwordEncoder.encode("user123"))
                        .role(Role.USER)
                        .build();

                userRepo.save(user);

                System.out.println("✅ Default user created");
            }
        };
    }
}
