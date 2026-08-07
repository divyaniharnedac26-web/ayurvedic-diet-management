package com.ayurai.foodaiservice.controller;

import com.ayurai.foodaiservice.dto.response.MenuItemResponse;
import com.ayurai.foodaiservice.dto.response.RecommendationResponse;
import com.ayurai.foodaiservice.entity.Food;
import com.ayurai.foodaiservice.repository.FoodRepository;
import com.ayurai.foodaiservice.recommendation.engine.RecommendationEngine;
import com.ayurai.foodaiservice.dto.response.PlanResponse;
import com.ayurai.foodaiservice.service.PlanService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/food-ai")
@RequiredArgsConstructor
@Slf4j
public class FoodAiController {

    private final FoodRepository foodRepository;
    private final RecommendationEngine recommendationEngine;
    private final PlanService planService;

    @GetMapping("/plan")
    public ResponseEntity<PlanResponse> generatePlan(HttpServletRequest request) {
        Long userId = getUserId(request);
        log.info("Request received: Generate Ayurvedic plan for user ID {}", userId);
        PlanResponse response = planService.generatePlan(userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/menu")
    public ResponseEntity<List<MenuItemResponse>> getMenu(
            @RequestParam(value = "dietary", required = false) String dietary,
            @RequestParam(value = "diet", required = false) String diet,
            @RequestParam(value = "mealType", required = false) String mealType,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "40") int size
    ) {
        String activeDiet = diet != null ? diet : dietary;
        log.info("Request received: Get recipe menu list, dietary: {}, mealType: {}, page: {}, size: {}", activeDiet, mealType, page, size);
        
        String filterVeg = null;
        if (activeDiet != null && !activeDiet.isBlank()) {
            if (activeDiet.equalsIgnoreCase("veg")) {
                filterVeg = "Vegetarian";
            }
        }
        
        String filterMeal = null;
        if (mealType != null && !mealType.isBlank() && !mealType.equalsIgnoreCase("All")) {
            String m = mealType.trim().toLowerCase();
            if (m.contains("breakfast")) filterMeal = "Breakfast";
            else if (m.contains("lunch")) filterMeal = "Lunch";
            else if (m.contains("dinner") || m.contains("supper")) filterMeal = "Dinner";
            else if (m.contains("tea") || m.contains("elixir")) filterMeal = "Tea & Elixirs";
            else filterMeal = mealType;
        }

        List<Food> foods = foodRepository.findFilteredFoods(filterVeg, filterMeal, PageRequest.of(page, size));
        
        List<MenuItemResponse> menu = foods.stream()
                .map(f -> {
                    String summaryVal = f.getHealthGoal();
                    if (summaryVal == null || summaryVal.isBlank()) {
                        summaryVal = "A balancing " + (f.getDoshaEffectVataPittaKapha() != null ? f.getDoshaEffectVataPittaKapha() : "Tri-Doshic") + " recipe.";
                    } else {
                        summaryVal = "Optimized for " + summaryVal.toLowerCase() + " and " + (f.getDigestibility() != null ? f.getDigestibility().toLowerCase() : "easy") + " digestion.";
                    }
                    
                    return MenuItemResponse.builder()
                            .id(f.getId())
                            .title(f.getRecipeName())
                            .image(f.getExtractedImageUrl() != null && !f.getExtractedImageUrl().isBlank() ? f.getExtractedImageUrl() : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80")
                            .diet("Non-Vegetarian".equalsIgnoreCase(f.getVegNonVeg()) ? "nonveg" : "veg")
                            .dietType("Non-Vegetarian".equalsIgnoreCase(f.getVegNonVeg()) ? "nonveg" : "veg")
                            .mealType(f.getMealType())
                            .doshaEffect(f.getDoshaEffectVataPittaKapha() != null ? f.getDoshaEffectVataPittaKapha() : "Tri-Doshic")
                            .totalTimeInMins(f.getTotalTimeInMins() != null ? f.getTotalTimeInMins() : 30)
                            .summary(summaryVal)
                            .build();
                })
                .collect(Collectors.toList());
                
        return ResponseEntity.ok(menu);
    }

    @PostMapping("/recommend/{recipeId}")
    public ResponseEntity<RecommendationResponse> evaluateRecipe(
            @PathVariable Long recipeId,
            HttpServletRequest request
    ) {
        Long userId = getUserId(request);
        log.info("Request received: Evaluate recipe ID {} for user ID {}", recipeId, userId);
        RecommendationResponse response = recommendationEngine.evaluateRecipe(userId, recipeId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/recommend/batch")
    public ResponseEntity<Map<String, RecommendationResponse>> evaluateBatch(
            @RequestBody List<Long> recipeIds,
            HttpServletRequest request
    ) {
        Long userId = getUserId(request);
        log.info("Request received: Evaluate batch of {} recipes for user ID {}", recipeIds.size(), userId);
        Map<String, RecommendationResponse> results = new HashMap<>();
        for (Long id : recipeIds) {
            try {
                RecommendationResponse res = recommendationEngine.evaluateRecipe(userId, id);
                results.put(String.valueOf(id), res);
            } catch (Exception e) {
                log.error("Failed to evaluate recipe ID {} during batch: {}", id, e.getMessage());
            }
        }
        return ResponseEntity.ok(results);
    }

    @GetMapping("/recommend/history")
    public ResponseEntity<List<RecommendationResponse>> getHistory(HttpServletRequest request) {
        Long userId = getUserId(request);
        log.info("Request received: Get evaluation history for user ID {}", userId);
        List<RecommendationResponse> history = recommendationEngine.getHistory(userId);
        return ResponseEntity.ok(history);
    }

    private Long getUserId(HttpServletRequest request) {
        Object userId = request.getAttribute("userId");
        if (userId instanceof Long) {
            return (Long) userId;
        }
        // Fallback default for demo/unauthenticated pathways
        return 1L;
    }
}
