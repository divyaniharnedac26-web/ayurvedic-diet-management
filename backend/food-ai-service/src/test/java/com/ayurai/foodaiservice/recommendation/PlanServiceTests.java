package com.ayurai.foodaiservice.recommendation;

import com.ayurai.foodaiservice.client.UserClient;
import com.ayurai.foodaiservice.dto.client.AssessmentResultDTO;
import com.ayurai.foodaiservice.dto.client.DoshaScoresDTO;
import com.ayurai.foodaiservice.dto.client.UserProfileResponseDTO;
import com.ayurai.foodaiservice.dto.response.PlanResponse;
import com.ayurai.foodaiservice.dto.response.RecommendationResponse;
import com.ayurai.foodaiservice.entity.Food;
import com.ayurai.foodaiservice.recommendation.engine.RecommendationEngine;
import com.ayurai.foodaiservice.repository.FoodRepository;
import com.ayurai.foodaiservice.service.impl.PlanServiceImpl;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
import org.springframework.http.ResponseEntity;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

class PlanServiceTests {

    @Mock
    private FoodRepository foodRepository;

    @Mock
    private RecommendationEngine recommendationEngine;

    @Mock
    private UserClient userClient;

    @InjectMocks
    private PlanServiceImpl planService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testPlanGenerationCalculatesCaloriesAndBuildsDays() {
        // Given: User Profile details
        UserProfileResponseDTO profile = new UserProfileResponseDTO();
        profile.setFirstName("Jane");
        profile.setLastName("Doe");
        profile.setGender("Male");
        profile.setWeightKg(70.0);
        profile.setHeightCm(175.0);
        profile.setDateOfBirth(LocalDate.now().minusYears(25)); // 25 years old
        profile.setActivityLevel("Moderately active");
        profile.setGoal("7-Day Weekly Rhythm Plan");
        profile.setSeason("Grishma (Summer)");

        AssessmentResultDTO result = new AssessmentResultDTO();
        DoshaScoresDTO scores = new DoshaScoresDTO();
        scores.setVata(20);
        scores.setPitta(50); // Pitta dominant
        scores.setKapha(30);
        result.setVikriti(scores);
        profile.setAssessmentResult(result);

        Mockito.when(userClient.getInternalProfile(1L)).thenReturn(ResponseEntity.ok(profile));

        // Mock foods
        Food food = Food.builder()
                .id(101L)
                .recipeName("Cooling Coconut Salad")
                .ingredients("cucumber, coconut")
                .build();
        Mockito.when(foodRepository.findAll()).thenReturn(List.of(food));

        // Mock evaluation response
        RecommendationResponse recResponse = RecommendationResponse.builder()
                .id(101L)
                .title("Cooling Coconut Salad")
                .recommendationStatus("Highly Compatible")
                .confidenceScore(90)
                .build();
        Mockito.when(recommendationEngine.evaluateRecipe(1L, 101L)).thenReturn(recResponse);

        // When
        PlanResponse response = planService.generatePlan(1L);

        // Then
        Assertions.assertNotNull(response);
        Assertions.assertEquals("7-Day Weekly Rhythm Plan", response.getPlanScope());
        Assertions.assertEquals("Grishma (Summer)", response.getSeason());
        Assertions.assertTrue(response.getDoshaBalance().contains("Pitta 50%"));

        // Calorie validations (MSJ for male, 70kg, 175cm, 25y, Moderately active)
        // BMR = 10 * 70 + 6.25 * 175 - 5 * 25 + 5 = 1673.75
        // Total = 1673.75 * 1.55 = 2594
        Assertions.assertNotNull(response.getNutritionalGoals());
        Assertions.assertEquals(2594, response.getNutritionalGoals().getCalories());

        // Validate days are generated
        Assertions.assertEquals(7, response.getDays().size());
        Assertions.assertEquals("Cooling Coconut Salad", response.getDays().get(0).getBreakfast().getTitle());
        Assertions.assertTrue(response.getDays().get(0).getHerbs().get(0).contains("Shatavari")); // Pitta herb
    }
}
