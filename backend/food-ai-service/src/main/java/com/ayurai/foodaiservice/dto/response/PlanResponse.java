package com.ayurai.foodaiservice.dto.response;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlanResponse {
    private String planScope; // 1-Day Cleanse, 7-Day Weekly Rhythm, 30-Day Seasonal Alignment
    private String doshaBalance;
    private String season;
    private DailyNutritionalGoals nutritionalGoals;
    private List<DayPlanDTO> days;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyNutritionalGoals {
        private Integer calories;
        private Integer protein;
        private Integer fat;
        private Integer carbohydrates;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DayPlanDTO {
        private Integer dayNumber;
        private RecommendationResponse breakfast;
        private RecommendationResponse lunch;
        private RecommendationResponse dinner;
        private RecommendationResponse snack; // Teas & Elixirs
        private List<String> dinacharya;
        private List<String> herbs;
    }
}
