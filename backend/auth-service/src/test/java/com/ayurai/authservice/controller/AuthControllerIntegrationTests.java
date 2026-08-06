package com.ayurai.authservice.controller;

import com.ayurai.authservice.dto.request.LoginRequest;
import com.ayurai.authservice.dto.request.RegisterRequest;
import com.ayurai.authservice.entity.User;
import com.ayurai.authservice.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.Collections;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1L)
                .firstName("Ayur")
                .lastName("User")
                .email("test@ayurai.com")
                .password(passwordEncoder.encode("password123"))
                .gender("Female")
                .dateOfBirth(LocalDate.of(1995, 5, 15))
                .height(165.0)
                .weight(58.0)
                .dietaryPreference("Vegetarian")
                .allergies("")
                .build();
    }

    @Test
    void testRegisterUser_Success() throws Exception {
        Mockito.when(userRepository.existsByEmail("newuser@ayurai.com")).thenReturn(false);
        Mockito.when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(2L);
            return u;
        });

        RegisterRequest request = RegisterRequest.builder()
                .firstName("New")
                .lastName("User")
                .email("newuser@ayurai.com")
                .password("securePass123")
                .gender("Male")
                .dateOfBirth(LocalDate.of(1990, 1, 1))
                .height(180.0)
                .weight(75.0)
                .dietaryPreference("Vegetarian")
                .allergies(Collections.emptyList())
                .build();

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("newuser@ayurai.com"))
                .andExpect(jsonPath("$.accessToken").exists())
                .andExpect(jsonPath("$.refreshToken").exists());
    }

    @Test
    void testRegisterUser_DuplicateEmail_ThrowsBadRequest() throws Exception {
        Mockito.when(userRepository.existsByEmail("test@ayurai.com")).thenReturn(true);

        RegisterRequest request = RegisterRequest.builder()
                .firstName("Ayur")
                .lastName("User")
                .email("test@ayurai.com")
                .password("password123")
                .gender("Female")
                .dateOfBirth(LocalDate.of(1995, 5, 15))
                .height(165.0)
                .weight(58.0)
                .dietaryPreference("Vegetarian")
                .allergies(Collections.emptyList())
                .build();

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Email is already registered"));
    }

    @Test
    void testLoginUser_Success() throws Exception {
        Mockito.when(userRepository.findByEmail("test@ayurai.com")).thenReturn(Optional.of(sampleUser));

        LoginRequest request = LoginRequest.builder()
                .email("test@ayurai.com")
                .password("password123")
                .build();

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("test@ayurai.com"))
                .andExpect(jsonPath("$.accessToken").exists());
    }

    @Test
    void testLoginUser_WrongPassword_ThrowsBadRequest() throws Exception {
        Mockito.when(userRepository.findByEmail("test@ayurai.com")).thenReturn(Optional.of(sampleUser));

        LoginRequest request = LoginRequest.builder()
                .email("test@ayurai.com")
                .password("wrongpassword")
                .build();

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid email or password"));
    }
}
