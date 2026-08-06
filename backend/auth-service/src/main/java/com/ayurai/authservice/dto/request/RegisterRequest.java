package com.ayurai.authservice.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @NotBlank(message = "Gender is required")
    private String gender;

    @NotNull(message = "Date of birth is required")
    private LocalDate dateOfBirth;

    @NotNull(message = "Height is required")
    @Min(value = 30, message = "Height must be valid")
    private Double height;

    @NotNull(message = "Weight is required")
    @Min(value = 10, message = "Weight must be valid")
    private Double weight;

    private String country;
    private String state;
    private String city;

    @NotBlank(message = "Dietary preference is required")
    private String dietaryPreference;

    private List<String> allergies;
}
