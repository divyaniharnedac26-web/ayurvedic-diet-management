package com.ayurai.authservice.service;

import com.ayurai.authservice.dto.request.LoginRequest;
import com.ayurai.authservice.dto.request.RegisterRequest;
import com.ayurai.authservice.dto.request.TokenRefreshRequest;
import com.ayurai.authservice.dto.response.AuthResponse;
import com.ayurai.authservice.dto.response.UserResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refresh(TokenRefreshRequest request);
    void logout(String refreshToken);
    UserResponse getProfile(String email);
    UserResponse getProfileById(Long id);
}
