package com.ayurai.userservice.service.impl;

import com.ayurai.userservice.client.AuthClient;
import com.ayurai.userservice.dto.request.UserProfileDTO;
import com.ayurai.userservice.dto.response.AssessmentResultDTO;
import com.ayurai.userservice.dto.response.AuthUserDTO;
import com.ayurai.userservice.dto.response.UserProfileResponseDTO;
import com.ayurai.userservice.entity.ClinicalConstraints;
import com.ayurai.userservice.entity.UserProfile;
import com.ayurai.userservice.exception.ResourceNotFoundException;
import com.ayurai.userservice.repository.ClinicalConstraintsRepository;
import com.ayurai.userservice.repository.UserProfileRepository;
import com.ayurai.userservice.service.AssessmentService;
import com.ayurai.userservice.service.UserProfileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserProfileServiceImpl implements UserProfileService {

    private final UserProfileRepository userProfileRepository;
    private final ClinicalConstraintsRepository clinicalConstraintsRepository;
    private final AuthClient authClient;
    private final AssessmentService assessmentService;

    @Override
    @Transactional
    public UserProfileResponseDTO getProfile(Long userId, String email) {
        log.info("[DB READ] Checking if profile exists for user ID: {}", userId);
        UserProfile profile = userProfileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    log.info("Profile not found. Lazily initializing profile for user ID: {}", userId);
                    return initializeDefaultProfile(userId, email);
                });

        return buildProfileResponse(profile);
    }

    @Override
    @Transactional
    public UserProfileResponseDTO updateProfile(Long userId, String email, UserProfileDTO updateDto) {
        log.info("[DB READ] Fetching profile to update for user ID: {}", userId);
        UserProfile profile = userProfileRepository.findByUserId(userId)
                .orElseGet(() -> initializeDefaultProfile(userId, email));

        profile.setHeightCm(updateDto.getHeightCm());
        profile.setWeightKg(updateDto.getWeightKg());
        profile.setActivityLevel(updateDto.getActivityLevel());
        profile.setFoodPreference(updateDto.getFoodPreference());
        profile.setGoal(updateDto.getGoal());
        profile.setCountry(updateDto.getCountry());
        profile.setState(updateDto.getState());
        profile.setCity(updateDto.getCity());

        log.info("[DB WRITE] Saving updated profile for user ID: {}", userId);
        UserProfile savedProfile = userProfileRepository.save(profile);

        return buildProfileResponse(savedProfile);
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponseDTO getProfileByEmail(String email) {
        log.info("[DB READ] Fetching profile for email: {}", email);
        UserProfile profile = userProfileRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for email: " + email));
        return buildProfileResponse(profile);
    }

    @Transactional
    protected UserProfile initializeDefaultProfile(Long userId, String email) {
        log.info("Initializing default profile. Calling AuthClient for email: {}", email);
        AuthUserDTO authUser = null;
        try {
            ResponseEntity<AuthUserDTO> authResponse = authClient.getInternalUserByEmail(email);
            if (authResponse.getStatusCode().is2xxSuccessful()) {
                authUser = authResponse.getBody();
            }
        } catch (Exception ex) {
            log.error("Failed to fetch user details from Auth Service: {}", ex.getMessage());
        }

        double height = 170.0;
        double weight = 60.0;
        String diet = "Vegetarian";
        String country = "India";
        String allergiesStr = "";

        if (authUser != null) {
            if (authUser.getHeight() != null) height = authUser.getHeight();
            if (authUser.getWeight() != null) weight = authUser.getWeight();
            if (authUser.getDietaryPreference() != null) diet = authUser.getDietaryPreference();
            if (authUser.getCountry() != null) country = authUser.getCountry();
            if (authUser.getAllergies() != null && !authUser.getAllergies().isEmpty()) {
                allergiesStr = String.join(",", authUser.getAllergies());
            }
        }

        UserProfile newProfile = UserProfile.builder()
                .userId(userId)
                .email(email)
                .heightCm(height)
                .weightKg(weight)
                .activityLevel("Moderate")
                .foodPreference(diet)
                .goal("7-Day Weekly Rhythm Plan")
                .country(country)
                .state("")
                .city("")
                .season("Vasanta (Spring)")
                .hasCompletedAssessment(false)
                .retainsQuizResults(true)
                .build();

        log.info("[DB WRITE] Initializing default UserProfile row for ID: {}", userId);
        UserProfile savedProfile = userProfileRepository.save(newProfile);

        if (clinicalConstraintsRepository.findByUserId(userId).isEmpty()) {
            ClinicalConstraints constraints = ClinicalConstraints.builder()
                    .userId(userId)
                    .allergies(allergiesStr)
                    .medicalConditions("")
                    .foodIntolerances("")
                    .recentHealthEvents("")
                    .prescriptionUploaded(false)
                    .prescriptionFileUrl("")
                    .build();

            log.info("[DB WRITE] Initializing default ClinicalConstraints row for ID: {}", userId);
            clinicalConstraintsRepository.save(constraints);
        }

        return savedProfile;
    }

    private UserProfileResponseDTO buildProfileResponse(UserProfile profile) {
        AuthUserDTO authUser = null;
        try {
            log.info("Fetching auth details via Feign for email: {}", profile.getEmail());
            ResponseEntity<AuthUserDTO> authResponse = authClient.getInternalUserByEmail(profile.getEmail());
            if (authResponse.getStatusCode().is2xxSuccessful()) {
                authUser = authResponse.getBody();
            }
        } catch (Exception ex) {
            log.error("Failed to load auth user details via Feign for profile: {}", ex.getMessage());
        }

        String firstName = authUser != null ? authUser.getFirstName() : "User";
        String lastName = authUser != null ? authUser.getLastName() : "";
        LocalDate dob = authUser != null ? authUser.getDateOfBirth() : LocalDate.of(1990, 1, 1);
        String gender = authUser != null ? authUser.getGender() : "Female";

        List<String> allergiesList = new ArrayList<>();
        ClinicalConstraints constraints = clinicalConstraintsRepository.findByUserId(profile.getUserId()).orElse(null);
        if (constraints != null && constraints.getAllergies() != null && !constraints.getAllergies().isBlank()) {
            allergiesList.addAll(Arrays.stream(constraints.getAllergies().split(","))
                    .map(String::trim)
                    .collect(Collectors.toList()));
        } else if (authUser != null && authUser.getAllergies() != null) {
            allergiesList.addAll(authUser.getAllergies());
        }

        AssessmentResultDTO assessmentResult = null;
        try {
            assessmentResult = assessmentService.getLatestAssessment(profile.getUserId());
        } catch (Exception ex) {
            log.error("Failed to load latest assessment: {}", ex.getMessage());
        }

        return UserProfileResponseDTO.builder()
                .firstName(firstName)
                .lastName(lastName)
                .email(profile.getEmail())
                .dateOfBirth(dob)
                .gender(gender)
                .heightCm(profile.getHeightCm())
                .weightKg(profile.getWeightKg())
                .activityLevel(profile.getActivityLevel())
                .foodPreference(profile.getFoodPreference())
                .goal(profile.getGoal())
                .country(profile.getCountry())
                .state(profile.getState())
                .city(profile.getCity())
                .season(profile.getSeason())
                .hasCompletedAssessment(profile.getHasCompletedAssessment())
                .allergies(allergiesList)
                .assessmentResult(assessmentResult)
                .build();
    }
}
