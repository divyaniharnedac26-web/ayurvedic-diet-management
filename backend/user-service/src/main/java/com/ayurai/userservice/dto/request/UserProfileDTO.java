package com.ayurai.userservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileDTO {
    @NotNull(message = "Height is required")
    private Double heightCm;

    @NotNull(message = "Weight is required")
    private Double weightKg;

    @NotBlank(message = "Activity level is required")
    private String activityLevel;

    @NotBlank(message = "Food preference is required")
    private String foodPreference;

    @NotBlank(message = "Goal is required")
    private String goal;

    @NotBlank(message = "Country is required")
    private String country;

    private String state;
    private String city;
}
