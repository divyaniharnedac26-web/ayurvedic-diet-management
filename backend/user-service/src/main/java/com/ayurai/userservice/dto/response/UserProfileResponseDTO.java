package com.ayurai.userservice.dto.response;

import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponseDTO {
    private String firstName;
    private String lastName;
    private String email;
    private LocalDate dateOfBirth;
    private String gender;
    private Double heightCm;
    private Double weightKg;
    private String activityLevel;
    private String foodPreference;
    private String goal;
    private String country;
    private String state;
    private String city;
    private String season;
    private Boolean hasCompletedAssessment;
    private List<String> allergies;
    private AssessmentResultDTO assessmentResult;
}
