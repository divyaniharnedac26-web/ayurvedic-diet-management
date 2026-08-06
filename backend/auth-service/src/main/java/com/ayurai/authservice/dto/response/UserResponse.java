package com.ayurai.authservice.dto.response;

import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String gender;
    private LocalDate dateOfBirth;
    private Double height;
    private Double weight;
    private String country;
    private String state;
    private String city;
    private String dietaryPreference;
    private List<String> allergies;
}
