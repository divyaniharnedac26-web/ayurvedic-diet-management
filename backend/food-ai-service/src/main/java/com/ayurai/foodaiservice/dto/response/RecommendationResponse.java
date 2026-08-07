package com.ayurai.foodaiservice.dto.response;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationResponse {
    private Long id;
    private String title;
    private String image;
    private String recommendationStatus; // Highly Compatible, Compatible, Incompatible
    private Integer confidenceScore;
    private String reason;
    private NutritionSummaryDTO nutritionSummary;
    private List<IngredientChangeDTO> ingredientChanges;
    private List<String> benefits;
    private List<String> risks;
    private List<BookReferenceDTO> bookReferences;
    private String ingredients;
    private String instructions;
    private String dosha;
    private String time;
    private String mealType;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NutritionSummaryDTO {
        private Integer calories;
        private Integer protein;
        private Integer fat;
        private Integer carbohydrates;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IngredientChangeDTO {
        private String original;
        private String substitute;
        private String reason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BookReferenceDTO {
        private String book;
        private String chapter;
        private Integer page;
    }
}
