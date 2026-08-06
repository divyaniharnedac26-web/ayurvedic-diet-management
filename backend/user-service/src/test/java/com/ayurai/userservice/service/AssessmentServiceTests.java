package com.ayurai.userservice.service;

import com.ayurai.userservice.entity.*;
import com.ayurai.userservice.repository.*;
import com.ayurai.userservice.service.impl.AssessmentServiceImpl;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Arrays;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AssessmentServiceTests {

    @Mock
    private PrakritiAssessmentRepository prakritiAssessmentRepository;

    @Mock
    private VikritiAssessmentRepository vikritiAssessmentRepository;

    @Mock
    private AgniAssessmentRepository agniAssessmentRepository;

    @Mock
    private ClinicalConstraintsRepository clinicalConstraintsRepository;

    @Mock
    private UserProfileRepository userProfileRepository;

    @InjectMocks
    private AssessmentServiceImpl assessmentService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testSubmitPrakriti_CalculatesDoshaPercentages() {
        // Given: answers where:
        // Q1 = A (Vata)
        // Q2 = B (Pitta)
        // Q3 = C (Kapha)
        // Q4 = D (Vata +0.33, Pitta +0.33, Kapha +0.33)
        // Sum weights: Vata=1.33, Pitta=1.33, Kapha=1.33. Total = 4.0.
        // Percentages: Vata = 33%, Pitta = 33%, Kapha = 34% (adjusted to sum up to 100).
        ArgumentCaptor<PrakritiAssessment> captor = ArgumentCaptor.forClass(PrakritiAssessment.class);

        // When
        assessmentService.submitPrakriti(1L, Arrays.asList("A", "B", "C", "D"));

        // Then
        verify(prakritiAssessmentRepository, times(1)).save(captor.capture());
        PrakritiAssessment saved = captor.getValue();

        Assertions.assertEquals(33, saved.getVataScore());
        Assertions.assertEquals(33, saved.getPittaScore());
        Assertions.assertEquals(34, saved.getKaphaScore());
    }

    @Test
    void testSubmitVikritiAgniClinical_ManualExclusionsAndDominantAgni() {
        // Given
        Long userId = 1L;
        UserProfile profile = UserProfile.builder().userId(userId).hasCompletedAssessment(false).build();
        ClinicalConstraints constraints = ClinicalConstraints.builder().userId(userId).build();

        when(userProfileRepository.findByUserId(userId)).thenReturn(Optional.of(profile));
        when(clinicalConstraintsRepository.findByUserId(userId)).thenReturn(Optional.of(constraints));

        // Quiz answers:
        // Vikriti: A, A, B, B -> Vata/Pitta skew
        // Agni: C, C, C, D -> C (mandagni) is dominant (3 out of 4)
        // Clinical: A (diabetes), A (nuts), A (lactose), A (surgery)
        ArgumentCaptor<AgniAssessment> agniCaptor = ArgumentCaptor.forClass(AgniAssessment.class);
        ArgumentCaptor<ClinicalConstraints> clinicalCaptor = ArgumentCaptor.forClass(ClinicalConstraints.class);

        // When
        assessmentService.submitVikritiAgniClinical(
                userId,
                Arrays.asList("A", "A", "B", "B"),
                Arrays.asList("C", "C", "C", "D"),
                Arrays.asList("A", "A", "A", "A"),
                false,
                ""
        );

        // Then
        verify(agniAssessmentRepository, times(1)).save(agniCaptor.capture());
        verify(clinicalConstraintsRepository, times(1)).save(clinicalCaptor.capture());
        verify(userProfileRepository, times(1)).save(any(UserProfile.class));

        AgniAssessment agniSaved = agniCaptor.getValue();
        Assertions.assertEquals("mandagni", agniSaved.getAgniState());

        ClinicalConstraints clinicalSaved = clinicalCaptor.getValue();
        Assertions.assertEquals("Diabetes", clinicalSaved.getMedicalConditions());
        Assertions.assertEquals("Nuts,Peanuts", clinicalSaved.getAllergies());
        Assertions.assertEquals("Lactose", clinicalSaved.getFoodIntolerances());
        Assertions.assertEquals("Recent Surgery", clinicalSaved.getRecentHealthEvents());
        Assertions.assertTrue(profile.getHasCompletedAssessment());
    }

    @Test
    void testSubmitVikritiAgniClinical_PrescriptionExclusions() {
        // Given
        Long userId = 1L;
        UserProfile profile = UserProfile.builder().userId(userId).hasCompletedAssessment(false).build();
        ClinicalConstraints constraints = ClinicalConstraints.builder().userId(userId).build();

        when(userProfileRepository.findByUserId(userId)).thenReturn(Optional.of(profile));
        when(clinicalConstraintsRepository.findByUserId(userId)).thenReturn(Optional.of(constraints));

        ArgumentCaptor<ClinicalConstraints> clinicalCaptor = ArgumentCaptor.forClass(ClinicalConstraints.class);

        // When: user has prescription Choice = YES
        assessmentService.submitVikritiAgniClinical(
                userId,
                Arrays.asList("A", "B", "C", "D"),
                Arrays.asList("D", "D", "D", "D"),
                null, // clinicalAnswers is null
                true,
                "/prescriptions/prescription123.pdf"
        );

        // Then
        verify(clinicalConstraintsRepository, times(1)).save(clinicalCaptor.capture());
        ClinicalConstraints clinicalSaved = clinicalCaptor.getValue();
        Assertions.assertTrue(clinicalSaved.getPrescriptionUploaded());
        Assertions.assertEquals("/prescriptions/prescription123.pdf", clinicalSaved.getPrescriptionFileUrl());
        Assertions.assertTrue(profile.getHasCompletedAssessment());
    }
}
