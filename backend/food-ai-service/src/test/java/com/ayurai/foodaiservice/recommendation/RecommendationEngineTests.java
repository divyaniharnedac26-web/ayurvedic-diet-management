package com.ayurai.foodaiservice.recommendation;

import com.ayurai.foodaiservice.dto.client.UserProfileResponseDTO;
import com.ayurai.foodaiservice.dto.client.AssessmentResultDTO;
import com.ayurai.foodaiservice.entity.Food;
import com.ayurai.foodaiservice.entity.ViruddhaCombination;
import com.ayurai.foodaiservice.repository.ViruddhaCombinationRepository;
import com.ayurai.foodaiservice.ruleengine.evaluator.RuleEvaluator;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

class RecommendationEngineTests {

    @Mock
    private ViruddhaCombinationRepository viruddhaCombinationRepository;

    @InjectMocks
    private RuleEvaluator ruleEvaluator;

    private UserProfileResponseDTO vegProfile;
    private UserProfileResponseDTO allergyProfile;
    private UserProfileResponseDTO diabeticProfile;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);

        vegProfile = new UserProfileResponseDTO();
        vegProfile.setFoodPreference("Vegetarian");
        vegProfile.setAllergies(Collections.emptyList());

        allergyProfile = new UserProfileResponseDTO();
        allergyProfile.setFoodPreference("Vegetarian");
        allergyProfile.setAllergies(List.of("Peanuts", "Dairy"));

        diabeticProfile = new UserProfileResponseDTO();
        diabeticProfile.setFoodPreference("Vegetarian");
        diabeticProfile.setAllergies(List.of("diabetic")); // condition is stored in allergy list conceptually
        AssessmentResultDTO ass = new AssessmentResultDTO();
        ass.setAgniState("samagni");
        diabeticProfile.setAssessmentResult(ass);
    }

    @Test
    void testVegetarianFilter_ExcludesNonVeg() {
        // Given: non-veg food
        Food nonVegFood = Food.builder()
                .recipeName("Spicy Chicken Tikka")
                .vegNonVeg("Non-Vegetarian")
                .ingredients("chicken, oil, spices")
                .build();

        // When
        RuleEvaluator.EvaluationResult res = ruleEvaluator.evaluate(nonVegFood, vegProfile);

        // Then
        Assertions.assertFalse(res.isCompatible);
        Assertions.assertTrue(res.reason.contains("vegetarian"));
    }

    @Test
    void testAllergiesFilter_ExcludesAllergens() {
        // Given: food containing peanuts
        Food peanutFood = Food.builder()
                .recipeName("Peanut Chutney")
                .vegNonVeg("Vegetarian")
                .ingredients("roasted peanuts, curry leaves, salt")
                .build();

        // When
        RuleEvaluator.EvaluationResult res = ruleEvaluator.evaluate(peanutFood, allergyProfile);

        // Then
        Assertions.assertFalse(res.isCompatible);
        Assertions.assertTrue(res.reason.contains("Peanuts"));
    }

    @Test
    void testDiabeticFilter_ExcludesSugarStarch() {
        // Given: high starch food
        Food potatoFood = Food.builder()
                .recipeName("Aloo Paratha")
                .vegNonVeg("Vegetarian")
                .ingredients("potato, whole wheat flour, ghee, spices")
                .build();

        // When
        RuleEvaluator.EvaluationResult res = ruleEvaluator.evaluate(potatoFood, diabeticProfile);

        // Then
        Assertions.assertFalse(res.isCompatible);
        Assertions.assertTrue(res.reason.contains("starch"));
    }

    @Test
    void testViruddhaAharaFilter_ExcludesIncompatiblePairings() {
        // Given: incompatible food containing milk and fish
        Food milkFishFood = Food.builder()
                .recipeName("Fish in Creamy Milk Sauce")
                .vegNonVeg("Non-Vegetarian")
                .ingredients("salmon fish, fresh milk, heavy cream, salt")
                .build();

        ViruddhaCombination milkFishCombo = ViruddhaCombination.builder()
                .foodA("milk")
                .foodB("fish")
                .reason("Causes skin disorders and toxic Ama build-up.")
                .build();

        Mockito.when(viruddhaCombinationRepository.findAll()).thenReturn(List.of(milkFishCombo));

        UserProfileResponseDTO nonVegProfile = new UserProfileResponseDTO();
        nonVegProfile.setFoodPreference("Non-Vegetarian");
        nonVegProfile.setAllergies(Collections.emptyList());

        // When
        RuleEvaluator.EvaluationResult res = ruleEvaluator.evaluate(milkFishFood, nonVegProfile);

        // Then
        Assertions.assertFalse(res.isCompatible);
        Assertions.assertTrue(res.reason.contains("Incompatible"));
    }
}
