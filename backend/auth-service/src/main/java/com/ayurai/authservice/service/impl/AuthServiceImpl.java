package com.ayurai.authservice.service.impl;

import com.ayurai.authservice.dto.request.LoginRequest;
import com.ayurai.authservice.dto.request.RegisterRequest;
import com.ayurai.authservice.dto.request.TokenRefreshRequest;
import com.ayurai.authservice.dto.response.AuthResponse;
import com.ayurai.authservice.dto.response.UserResponse;
import com.ayurai.authservice.entity.User;
import com.ayurai.authservice.exception.BadRequestException;
import com.ayurai.authservice.exception.ResourceNotFoundException;
import com.ayurai.authservice.mapper.UserMapper;
import com.ayurai.authservice.repository.UserRepository;
import com.ayurai.authservice.security.JwtService;
import com.ayurai.authservice.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.info("[DB READ] Checking if email already exists: {}", request.getEmail());
        if (userRepository.existsByEmail(request.getEmail())) {
            log.warn("Registration failed. Email {} is already registered.", request.getEmail());
            throw new BadRequestException("Email is already registered");
        }

        User user = userMapper.toEntity(request);
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        log.info("[DB WRITE] Saving new user to the database with email: {}", request.getEmail());
        User savedUser = userRepository.save(user);
        log.info("[DB WRITE] Saved user successfully with ID: {}", savedUser.getId());

        String accessToken = jwtService.generateToken(savedUser.getEmail(), savedUser.getId());
        String refreshToken = jwtService.generateRefreshToken(savedUser.getEmail(), savedUser.getId());

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .email(savedUser.getEmail())
                .firstName(savedUser.getFirstName())
                .lastName(savedUser.getLastName())
                .gender(savedUser.getGender())
                .dateOfBirth(savedUser.getDateOfBirth())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        log.info("[DB READ] Fetching user by email: {}", request.getEmail());
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("Login failed. No user found for email: {}", request.getEmail());
                    return new BadRequestException("Invalid email or password");
                });

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            log.warn("Login failed. Password mismatch for email: {}", request.getEmail());
            throw new BadRequestException("Invalid email or password");
        }

        log.info("Login successful for email: {}", user.getEmail());
        String accessToken = jwtService.generateToken(user.getEmail(), user.getId());
        String refreshToken = jwtService.generateRefreshToken(user.getEmail(), user.getId());

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .gender(user.getGender())
                .dateOfBirth(user.getDateOfBirth())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse refresh(TokenRefreshRequest request) {
        String token = request.getRefreshToken();
        try {
            if (jwtService.isTokenExpired(token)) {
                log.warn("Token refresh failed. Refresh token is expired.");
                throw new BadRequestException("Refresh token is expired");
            }
            String email = jwtService.extractUsername(token);
            log.info("[DB READ] Fetching user for token refresh: {}", email);
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));

            String accessToken = jwtService.generateToken(user.getEmail(), user.getId());
            String newRefreshToken = jwtService.generateRefreshToken(user.getEmail(), user.getId());

            return AuthResponse.builder()
                    .accessToken(accessToken)
                    .refreshToken(newRefreshToken)
                    .email(user.getEmail())
                    .firstName(user.getFirstName())
                    .lastName(user.getLastName())
                    .gender(user.getGender())
                    .dateOfBirth(user.getDateOfBirth())
                    .build();
        } catch (Exception ex) {
            log.error("Error during token refresh: {}", ex.getMessage());
            throw new BadRequestException("Invalid refresh token: " + ex.getMessage());
        }
    }

    @Override
    public void logout(String refreshToken) {
        log.info("Logging out session associated with refresh token.");
        // JWT is stateless; in a real-world production system, we could blacklist this token in Redis
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getProfile(String email) {
        log.info("[DB READ] Fetching profile for email: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return userMapper.toResponse(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getProfileById(Long id) {
        log.info("[DB READ] Fetching profile for user ID: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return userMapper.toResponse(user);
    }
}
