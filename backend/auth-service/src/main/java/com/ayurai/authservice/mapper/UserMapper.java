package com.ayurai.authservice.mapper;

import com.ayurai.authservice.dto.request.RegisterRequest;
import com.ayurai.authservice.dto.response.UserResponse;
import com.ayurai.authservice.entity.User;
import org.springframework.stereotype.Component;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class UserMapper {

    public User toEntity(RegisterRequest request) {
        if (request == null) {
            return null;
        }
        
        String allergiesStr = "";
        if (request.getAllergies() != null && !request.getAllergies().isEmpty()) {
            allergiesStr = String.join(",", request.getAllergies());
        }

        return User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(request.getPassword())
                .gender(request.getGender())
                .dateOfBirth(request.getDateOfBirth())
                .height(request.getHeight())
                .weight(request.getWeight())
                .country(request.getCountry())
                .state(request.getState())
                .city(request.getCity())
                .dietaryPreference(request.getDietaryPreference())
                .allergies(allergiesStr)
                .build();
    }

    public UserResponse toResponse(User entity) {
        if (entity == null) {
            return null;
        }

        List<String> allergiesList = Collections.emptyList();
        if (entity.getAllergies() != null && !entity.getAllergies().isBlank()) {
            allergiesList = Arrays.stream(entity.getAllergies().split(","))
                    .map(String::trim)
                    .collect(Collectors.toList());
        }

        return UserResponse.builder()
                .id(entity.getId())
                .firstName(entity.getFirstName())
                .lastName(entity.getLastName())
                .email(entity.getEmail())
                .gender(entity.getGender())
                .dateOfBirth(entity.getDateOfBirth())
                .height(entity.getHeight())
                .weight(entity.getWeight())
                .country(entity.getCountry())
                .state(entity.getState())
                .city(entity.getCity())
                .dietaryPreference(entity.getDietaryPreference())
                .allergies(allergiesList)
                .build();
    }
}
