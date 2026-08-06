package com.ayurai.foodaiservice.ruleengine.evaluator;

import com.ayurai.foodaiservice.dto.client.UserProfileResponseDTO;
import com.ayurai.foodaiservice.entity.Food;
import com.ayurai.foodaiservice.entity.ViruddhaCombination;
import com.ayurai.foodaiservice.repository.ViruddhaCombinationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class RuleEvaluator {

    private final ViruddhaCombinationRepository viruddhaCombinationRepository;

    public static class EvaluationResult {
        public boolean isCompatible = true;
        public String reason = "Highly Compatible";
        public List<String> warnings = new ArrayList<>();
    }

    public EvaluationResult evaluate(Food food, UserProfileResponseDTO userProfile) {
        EvaluationResult result = new EvaluationResult();
        String ingredientsLower = food.getIngredients() != null ? food.getIngredients().toLowerCase() : "";

        // 1. Vegetarian Constraint Filter
        boolean isUserVeg = "Vegetarian".equalsIgnoreCase(userProfile.getFoodPreference());
        boolean isFoodVeg = "Vegetarian".equalsIgnoreCase(food.getVegNonVeg());
        if (isUserVeg && !isFoodVeg) {
            result.isCompatible = false;
            result.reason = "Excluded: Dish is non-vegetarian/egg, but user dietary preference is vegetarian.";
            return result;
        }

        // 2. Strict Allergens Filter
        if (userProfile.getAllergies() != null && !userProfile.getAllergies().isEmpty()) {
            for (String allergen : userProfile.getAllergies()) {
                if (allergen == null || allergen.isBlank() || "none".equalsIgnoreCase(allergen)) {
                    continue;
                }
                String allergenClean = allergen.trim().toLowerCase();
                // Special mapping: e.g. "nuts" matches peanuts/almonds
                if (ingredientsLower.contains(allergenClean)) {
                    result.isCompatible = false;
                    result.reason = "Excluded: Recipe contains " + allergen + " (user-declared allergen).";
                    return result;
                }
                if ("nuts".equals(allergenClean) && (ingredientsLower.contains("peanut") || ingredientsLower.contains("almond") || ingredientsLower.contains("cashew") || ingredientsLower.contains("walnut"))) {
                    result.isCompatible = false;
                    result.reason = "Excluded: Recipe contains nuts/peanuts (user-declared allergen).";
                    return result;
                }
                if ("dairy".equals(allergenClean) && (ingredientsLower.contains("milk") || ingredientsLower.contains("yogurt") || ingredientsLower.contains("ghee") || ingredientsLower.contains("paneer") || ingredientsLower.contains("cheese") || ingredientsLower.contains("cream"))) {
                    result.isCompatible = false;
                    result.reason = "Excluded: Recipe contains dairy (user-declared allergen).";
                    return result;
                }
                if ("gluten".equals(allergenClean) && (ingredientsLower.contains("wheat") || ingredientsLower.contains("semolina") || ingredientsLower.contains("sooji") || ingredientsLower.contains("flour") || ingredientsLower.contains("maida"))) {
                    result.isCompatible = false;
                    result.reason = "Excluded: Recipe contains gluten/wheat (user-declared allergen).";
                    return result;
                }
            }
        }

        // 3. Medical Exclusions (e.g. Diabetes)
        if (userProfile.getAssessmentResult() != null) {
            // Check if user has diabetes clinical constraint (or check allergies/conditions list)
            boolean isDiabetic = userProfile.getAllergies().stream().anyMatch(a -> a.toLowerCase().contains("diabet")) 
                    || (userProfile.getAssessmentResult().getAgniState() != null && userProfile.getAssessmentResult().getAgniState().toLowerCase().contains("diabet"));
            
            // To be thorough, check if any condition is marked. Let's also check for starch exclusions
            if (isDiabetic) {
                if (ingredientsLower.contains("sugar") || ingredientsLower.contains("potato") || ingredientsLower.contains("jaggery") || ingredientsLower.contains("sweetener") || ingredientsLower.contains("starch")) {
                    result.isCompatible = false;
                    result.reason = "Excluded: Recipe contains high-starch or high-sugar ingredients (contraindicated for diabetic profile).";
                    return result;
                }
            }
        }

        // 4. Viruddha Ahara (Incompatible Combinations) Exclusions
        List<ViruddhaCombination> incompatibles = viruddhaCombinationRepository.findAll();
        for (ViruddhaCombination combo : incompatibles) {
            String fa = combo.getFoodA().toLowerCase().trim();
            String fb = combo.getFoodB().toLowerCase().trim();
            if (ingredientsLower.contains(fa) && ingredientsLower.contains(fb)) {
                result.isCompatible = false;
                result.reason = "Excluded: Incompatible food combination detected: " + combo.getFoodA() + " + " + combo.getFoodB() + ". " + combo.getReason();
                return result;
            }
        }

        return result;
    }
}
