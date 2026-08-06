package com.ayurai.foodaiservice.controller;

import com.ayurai.foodaiservice.dto.response.MenuItemResponse;
import com.ayurai.foodaiservice.dto.response.RecommendationResponse;
import com.ayurai.foodaiservice.entity.Food;
import com.ayurai.foodaiservice.repository.FoodRepository;
import com.ayurai.foodaiservice.recommendation.engine.RecommendationEngine;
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

    @GetMapping("/menu")
    public ResponseEntity<List<MenuItemResponse>> getMenu() {
        log.info("Request received: Get recipe menu list");
        // Return first 20 recipes from database as menu options
        List<Food> foods = foodRepository.findLimitedFoods(PageRequest.of(0, 20));
        
        List<MenuItemResponse> menu = foods.stream()
                .map(f -> MenuItemResponse.builder()
                        .id(f.getId())
                        .title(f.getRecipeName())
                        .image(f.getExtractedImageUrl() != null && !f.getExtractedImageUrl().isBlank() ? f.getExtractedImageUrl() : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80")
                        .build())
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
