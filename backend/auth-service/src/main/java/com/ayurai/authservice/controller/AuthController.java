package com.ayurai.authservice.controller;

import com.ayurai.authservice.dto.request.LoginRequest;
import com.ayurai.authservice.dto.request.RegisterRequest;
import com.ayurai.authservice.dto.request.TokenRefreshRequest;
import com.ayurai.authservice.dto.response.AuthResponse;
import com.ayurai.authservice.dto.response.UserResponse;
import com.ayurai.authservice.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        log.info("Request received: Register user with email {}", request.getEmail());
        AuthResponse response = authService.register(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        log.info("Request received: Login user with email {}", request.getEmail());
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@Valid @RequestBody TokenRefreshRequest request) {
        log.info("Request received: Refreshing JWT access token");
        AuthResponse response = authService.refresh(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(@RequestBody Map<String, String> body) {
        String refreshToken = body.get("refreshToken");
        log.info("Request received: Logout user");
        authService.logout(refreshToken);
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getMe(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        log.info("Request received: Get profile details for authenticated user {}", principal.getName());
        UserResponse response = authService.getProfile(principal.getName());
        return ResponseEntity.ok(response);
    }

    // Internal Feign Client Endpoints
    @GetMapping("/internal/user/{id}")
    public ResponseEntity<UserResponse> getInternalUserById(@PathVariable Long id) {
        log.info("Internal Request: Fetch user by ID {}", id);
        UserResponse response = authService.getProfileById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/internal/user/email/{email}")
    public ResponseEntity<UserResponse> getInternalUserByEmail(@PathVariable String email) {
        log.info("Internal Request: Fetch user by email {}", email);
        UserResponse response = authService.getProfile(email);
        return ResponseEntity.ok(response);
    }
}
