package com.ayurai.userservice.controller;

import com.ayurai.userservice.dto.request.PrakritiSubmissionDTO;
import com.ayurai.userservice.dto.request.UserProfileDTO;
import com.ayurai.userservice.dto.request.VikritiAgniClinicalSubmissionDTO;
import com.ayurai.userservice.dto.response.AssessmentResultDTO;
import com.ayurai.userservice.dto.response.UserProfileResponseDTO;
import com.ayurai.userservice.entity.ClinicalConstraints;
import com.ayurai.userservice.repository.ClinicalConstraintsRepository;
import com.ayurai.userservice.repository.UserProfileRepository;
import com.ayurai.userservice.service.AssessmentService;
import com.ayurai.userservice.service.UserProfileService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/patients")
@RequiredArgsConstructor
@Slf4j
public class PatientController {

    private final UserProfileService userProfileService;
    private final AssessmentService assessmentService;
    private final ClinicalConstraintsRepository clinicalConstraintsRepository;
    private final UserProfileRepository userProfileRepository;

    @GetMapping("/profile/me")
    public ResponseEntity<UserProfileResponseDTO> getMyProfile(HttpServletRequest request) {
        Long userId = getUserId(request);
        String email = getUserEmail(request);
        log.info("Request received: Get profile details for user ID {}", userId);
        UserProfileResponseDTO response = userProfileService.getProfile(userId, email);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/profile/me")
    public ResponseEntity<UserProfileResponseDTO> updateMyProfile(
            @Valid @RequestBody UserProfileDTO updateDto,
            HttpServletRequest request
    ) {
        Long userId = getUserId(request);
        String email = getUserEmail(request);
        log.info("Request received: Update profile details for user ID {}", userId);
        UserProfileResponseDTO response = userProfileService.updateProfile(userId, email, updateDto);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/profile/context")
    public ResponseEntity<Map<String, Object>> getPatientContext(HttpServletRequest request) {
        Long userId = getUserId(request);
        log.info("Request received: Get patient context for user ID {}", userId);
        UserProfileResponseDTO profile = userProfileService.getProfile(userId, getUserEmail(request));
        
        ClinicalConstraints constraints = clinicalConstraintsRepository.findByUserId(userId).orElse(null);
        List<String> medicalConditions = new ArrayList<>();
        if (constraints != null && constraints.getMedicalConditions() != null && !constraints.getMedicalConditions().isBlank()) {
            medicalConditions.add(constraints.getMedicalConditions());
        }

        Map<String, Object> context = new HashMap<>();
        context.put("userId", userId);
        context.put("heightCm", profile.getHeightCm());
        context.put("weightKg", profile.getWeightKg());
        context.put("foodPreference", profile.getFoodPreference());
        context.put("allergies", profile.getAllergies());
        context.put("medicalConditions", medicalConditions);

        return ResponseEntity.ok(context);
    }

    @PostMapping("/assessment/prakriti")
    public ResponseEntity<Map<String, String>> submitPrakriti(
            @Valid @RequestBody PrakritiSubmissionDTO submission,
            HttpServletRequest request
    ) {
        Long userId = getUserId(request);
        log.info("Request received: Submit Prakriti assessment for user ID {}", userId);
        assessmentService.submitPrakriti(userId, submission.getAnswers());
        return ResponseEntity.ok(Map.of("message", "Prakriti baseline submitted successfully"));
    }

    @PostMapping("/assessment/vikriti-agni-clinical")
    public ResponseEntity<Map<String, String>> submitVikritiAgniClinical(
            @RequestBody VikritiAgniClinicalSubmissionDTO submission,
            HttpServletRequest request
    ) {
        Long userId = getUserId(request);
        log.info("Request received: Submit Vikriti/Agni/Clinical for user ID {}", userId);
        assessmentService.submitVikritiAgniClinical(
                userId,
                submission.getVikritiAnswers(),
                submission.getAgniAnswers(),
                submission.getClinicalAnswers(),
                submission.isPrescriptionUploaded(),
                submission.getPrescriptionFileUrl()
        );
        return ResponseEntity.ok(Map.of("message", "Imbalance and digestive parameters submitted successfully"));
    }

    @GetMapping("/assessment/latest")
    public ResponseEntity<AssessmentResultDTO> getLatestAssessment(HttpServletRequest request) {
        Long userId = getUserId(request);
        log.info("Request received: Get latest assessment result for user ID {}", userId);
        AssessmentResultDTO response = assessmentService.getLatestAssessment(userId);
        return ResponseEntity.ok(response);
    }

    // Internal lookup endpoints for other microservices
    @GetMapping("/internal/profile/{userId}")
    public ResponseEntity<UserProfileResponseDTO> getInternalProfile(@PathVariable Long userId) {
        log.info("Internal request: Get profile details for user ID {}", userId);
        UserProfileResponseDTO response = userProfileService.getProfile(userId, "");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/internal/clinical-constraints/{userId}")
    public ResponseEntity<Void> updateInternalClinicalConstraints(
            @PathVariable Long userId,
            @RequestParam String allergies,
            @RequestParam String conditions,
            @RequestParam boolean uploaded,
            @RequestParam String fileUrl
    ) {
        log.info("Internal request: Update clinical constraints for user ID {}", userId);
        ClinicalConstraints constraints = clinicalConstraintsRepository.findByUserId(userId)
                .orElseGet(() -> ClinicalConstraints.builder().userId(userId).build());

        if (allergies != null && !allergies.isBlank()) {
            constraints.setAllergies(allergies);
        }
        if (conditions != null && !conditions.isBlank()) {
            constraints.setMedicalConditions(conditions);
        }
        constraints.setPrescriptionUploaded(uploaded);
        constraints.setPrescriptionFileUrl(fileUrl);
        clinicalConstraintsRepository.save(constraints);

        // Also ensure user_profile reflects completion
        userProfileRepository.findByUserId(userId).ifPresent(profile -> {
            profile.setHasCompletedAssessment(true);
            userProfileRepository.save(profile);
        });

        return ResponseEntity.ok().build();
    }

    private Long getUserId(HttpServletRequest request) {
        Object userId = request.getAttribute("userId");
        if (userId instanceof Long) {
            return (Long) userId;
        }
        throw new IllegalStateException("Unauthorized: Missing user identity details in request attributes");
    }

    private String getUserEmail(HttpServletRequest request) {
        Object email = request.getAttribute("userEmail");
        if (email instanceof String) {
            return (String) email;
        }
        throw new IllegalStateException("Unauthorized: Missing user email details in request attributes");
    }
}
