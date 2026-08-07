package com.ayurai.foodaiservice.service.impl;

import com.ayurai.foodaiservice.client.UserClient;
import com.ayurai.foodaiservice.dto.client.AssessmentResultDTO;
import com.ayurai.foodaiservice.dto.client.UserProfileResponseDTO;
import com.ayurai.foodaiservice.dto.response.PlanResponse;
import com.ayurai.foodaiservice.dto.response.RecommendationResponse;
import com.ayurai.foodaiservice.entity.Food;
import com.ayurai.foodaiservice.repository.FoodRepository;
import com.ayurai.foodaiservice.recommendation.engine.RecommendationEngine;
import com.ayurai.foodaiservice.service.PlanService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PlanServiceImpl implements PlanService {

    private final FoodRepository foodRepository;
    private final RecommendationEngine recommendationEngine;
    private final UserClient userClient;

    @Override
    public PlanResponse generatePlan(Long userId) {
        log.info("Generating personalized Ayurvedic wellness plan for user ID: {}", userId);

        UserProfileResponseDTO profile = fetchUserProfile(userId);
        
        // 1. Calculate Daily Calorie & Macronutrient Targets (Mifflin-St Jeor)
        double weight = profile.getWeightKg() != null ? profile.getWeightKg() : 60.0;
        double height = profile.getHeightCm() != null ? profile.getHeightCm() : 165.0;
        int age = 30;
        if (profile.getDateOfBirth() != null) {
            age = java.time.Period.between(profile.getDateOfBirth(), java.time.LocalDate.now()).getYears();
        }
        String gender = profile.getGender() != null ? profile.getGender() : "Female";
        
        double bmr;
        if ("Male".equalsIgnoreCase(gender)) {
            bmr = 10 * weight + 6.25 * height - 5 * age + 5;
        } else {
            bmr = 10 * weight + 6.25 * height - 5 * age - 161;
        }
        
        double multiplier = 1.375; // Default Light Active
        String act = profile.getActivityLevel() != null ? profile.getActivityLevel() : "";
        if ("Sedentary".equalsIgnoreCase(act)) multiplier = 1.2;
        else if ("Lightly active".equalsIgnoreCase(act) || "Light".equalsIgnoreCase(act)) multiplier = 1.375;
        else if ("Moderately active".equalsIgnoreCase(act) || "Moderate".equalsIgnoreCase(act)) multiplier = 1.55;
        else if ("Very active".equalsIgnoreCase(act) || "High".equalsIgnoreCase(act)) multiplier = 1.725;
        
        int calories = (int) (bmr * multiplier);
        // Macro splits: 50% carbs, 20% protein, 30% fat
        int protein = (int) ((calories * 0.20) / 4);
        int fat = (int) ((calories * 0.30) / 9);
        int carbs = (int) ((calories * 0.50) / 4);

        PlanResponse.DailyNutritionalGoals nutritionalGoals = PlanResponse.DailyNutritionalGoals.builder()
                .calories(calories)
                .protein(protein)
                .fat(fat)
                .carbohydrates(carbs)
                .build();

        // 2. Determine Plan Scope / Duration (1, 7, or 30 days)
        String planScope = profile.getGoal() != null ? profile.getGoal() : "7-Day Weekly Rhythm Plan";
        int duration = 7; // Default
        if (planScope.toLowerCase().contains("1-day") || planScope.toLowerCase().contains("cleanse")) {
            duration = 1;
            planScope = "1-Day Cleanse Plan";
        } else if (planScope.toLowerCase().contains("30-day") || planScope.toLowerCase().contains("month")) {
            duration = 30;
            planScope = "30-Day Seasonal Alignment Plan";
        } else {
            planScope = "7-Day Weekly Rhythm Plan";
        }

        // 3. Determine Dominant Dosha for Personalization
        String dominantDosha = "Vata";
        int vata = 33, pitta = 33, kapha = 34;
        AssessmentResultDTO assessments = profile.getAssessmentResult();
        if (assessments != null) {
            if (assessments.getVikriti() != null) {
                vata = assessments.getVikriti().getVata() != null ? assessments.getVikriti().getVata() : 0;
                pitta = assessments.getVikriti().getPitta() != null ? assessments.getVikriti().getPitta() : 0;
                kapha = assessments.getVikriti().getKapha() != null ? assessments.getVikriti().getKapha() : 0;
            } else if (assessments.getPrakriti() != null) {
                vata = assessments.getPrakriti().getVata() != null ? assessments.getPrakriti().getVata() : 0;
                pitta = assessments.getPrakriti().getPitta() != null ? assessments.getPrakriti().getPitta() : 0;
                kapha = assessments.getPrakriti().getKapha() != null ? assessments.getPrakriti().getKapha() : 0;
            } else {
                if (assessments.getVataScore() != null) vata = assessments.getVataScore();
                if (assessments.getPittaScore() != null) pitta = assessments.getPittaScore();
                if (assessments.getKaphaScore() != null) kapha = assessments.getKaphaScore();
            }
        }
        
        // Find dominant dosha using max algorithm with Vata tie-breaker priority
        int maxScore = vata;
        dominantDosha = "Vata";
        if (pitta > maxScore) {
            maxScore = pitta;
            dominantDosha = "Pitta";
        }
        if (kapha > maxScore) {
            maxScore = kapha;
            dominantDosha = "Kapha";
        }
        
        String balance = String.format("Vata %d%% | Pitta %d%% | Kapha %d%%", vata, pitta, kapha);
        String season = profile.getSeason() != null ? profile.getSeason() : "Vasanta (Spring)";

        // 4. Fetch & Filter Compatible Recipes from Database
        RecommendationEngine.KnowledgeGraphCache cache = recommendationEngine.buildCache();
        List<Food> allFoods = foodRepository.findAll();
        List<RecommendationResponse> evaluated = new ArrayList<>();
        
        for (Food f : allFoods) {
            try {
                RecommendationResponse res = recommendationEngine.evaluateRecipeNoTx(userId, f, profile, false, cache);
                if (!"Incompatible".equalsIgnoreCase(res.getRecommendationStatus())) {
                    evaluated.add(res);
                }
            } catch (Exception e) {
                // Ignore evaluation errors for broken nodes
            }
        }

        // Sort by suitability score descending
        evaluated.sort((a, b) -> b.getConfidenceScore() - a.getConfidenceScore());

        List<RecommendationResponse> breakfastFoods = new ArrayList<>();
        List<RecommendationResponse> lunchFoods = new ArrayList<>();
        List<RecommendationResponse> dinnerFoods = new ArrayList<>();
        List<RecommendationResponse> snackFoods = new ArrayList<>();

        for (RecommendationResponse res : evaluated) {
            String mt = res.getMealType() != null ? res.getMealType().toLowerCase().trim() : "";
            if (mt.contains("breakfast")) {
                breakfastFoods.add(res);
            } else if (mt.contains("lunch")) {
                lunchFoods.add(res);
            } else if (mt.contains("dinner")) {
                dinnerFoods.add(res);
            } else {
                snackFoods.add(res);
            }
        }

        // 5. Build Personalization Templates (Dinacharya & Herbs)
        List<String> dinacharya = getDinacharyaTemplate(dominantDosha);
        List<String> herbs = getHerbsTemplate(dominantDosha);

        // 6. Categorize foods into Breakfast, Lunch, Dinner, Snack to synchronize with Dinacharya
        List<RecommendationResponse> breakfastList = new ArrayList<>();
        List<RecommendationResponse> lunchList = new ArrayList<>();
        List<RecommendationResponse> dinnerList = new ArrayList<>();
        List<RecommendationResponse> snackList = new ArrayList<>();

        for (RecommendationResponse r : evaluated) {
            String title = r.getTitle().toLowerCase();
            String ingredients = r.getIngredients() != null ? r.getIngredients().toLowerCase() : "";
            
            // Check for Snack/Tea/Beverage/Soup
            if (title.contains("tea") || title.contains("elixir") || title.contains("infusion") || 
                title.contains("soup") || title.contains("broth") || title.contains("juice") || 
                title.contains("beverage") || title.contains("kadha") || title.contains("chai") || 
                title.contains("lassi") || title.contains("shake") || title.contains("chutney")) {
                snackList.add(r);
            }
            // Check for Breakfast
            else if (title.contains("porridge") || title.contains("oats") || title.contains("fruit") || 
                     title.contains("toast") || title.contains("pancake") || title.contains("idli") || 
                     title.contains("dosa") || title.contains("upma") || title.contains("poha") || 
                     title.contains("khichdi") || title.contains("dhokla") || title.contains("paratha") ||
                     ingredients.contains("apple") || ingredients.contains("banana") || ingredients.contains("oatmeal")) {
                breakfastList.add(r);
            }
            // Check for Lunch (substantial main dishes)
            else if (title.contains("rice") || title.contains("biryani") || title.contains("pulav") || 
                     title.contains("curry") || title.contains("paneer") || title.contains("dal") || 
                     title.contains("subzi") || title.contains("roti") || title.contains("gravy") ||
                     title.contains("masala") || title.contains("kootu") || title.contains("sambar")) {
                lunchList.add(r);
            }
            // Remaining/Dinner
            else {
                dinnerList.add(r);
            }
        }

        // Apply fallback if lists are empty
        if (breakfastList.isEmpty()) breakfastList = new ArrayList<>(evaluated);
        if (lunchList.isEmpty()) lunchList = new ArrayList<>(evaluated);
        if (dinnerList.isEmpty()) {
            dinnerList = lunchList.isEmpty() ? new ArrayList<>(evaluated) : new ArrayList<>(lunchList);
        }
        if (snackList.isEmpty()) snackList = new ArrayList<>(evaluated);

        // 7. Build Daily Schedules
        List<PlanResponse.DayPlanDTO> dayPlans = new ArrayList<>();
        for (int i = 1; i <= duration; i++) {
            RecommendationResponse b = getMeal(evaluated, breakfastList, i, "Warm Spiced Oatmeal", "Breakfast");
            RecommendationResponse l = getMeal(evaluated, lunchList, i, "Warm Moong Dal Khichdi", "Lunch");
            RecommendationResponse d = getMeal(evaluated, dinnerList, i, "Steamed Vegetables with Ghee", "Dinner");
            RecommendationResponse s = getMeal(evaluated, snackList, i, "Herbal CCF Tea", "Snacks");

            dayPlans.add(PlanResponse.DayPlanDTO.builder()
                    .dayNumber(i)
                    .breakfast(b)
                    .lunch(l)
                    .dinner(d)
                    .snack(s)
                    .dinacharya(dinacharya)
                    .herbs(herbs)
                    .build());
        }

        return PlanResponse.builder()
                .planScope(planScope)
                .doshaBalance(balance)
                .season(season)
                .nutritionalGoals(nutritionalGoals)
                .days(dayPlans)
                .build();
    }

    private UserProfileResponseDTO fetchUserProfile(Long userId) {
        try {
            ResponseEntity<UserProfileResponseDTO> response = userClient.getInternalProfile(userId);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody();
            }
        } catch (Exception ex) {
            log.error("Failed to fetch user profile via OpenFeign client: {}", ex.getMessage());
        }

        // Fallback default values if user-service is offline
        UserProfileResponseDTO fallback = new UserProfileResponseDTO();
        fallback.setFirstName("Jane");
        fallback.setLastName("Doe");
        fallback.setGender("Female");
        fallback.setWeightKg(60.0);
        fallback.setHeightCm(165.0);
        fallback.setActivityLevel("Moderate");
        fallback.setSeason("Vasanta (Spring)");
        fallback.setGoal("7-Day Weekly Rhythm Plan");
        return fallback;
    }

    private List<String> getDinacharyaTemplate(String dosha) {
        if ("Vata".equalsIgnoreCase(dosha)) {
            return Arrays.asList(
                "6:00 AM - Grounding wake up: Drink warm water with fresh ginger",
                "6:30 AM - Abhyanga self-massage: Warm sesame oil application",
                "7:15 AM - Nadi Shodhana pranayama: Grounding breathwork",
                "8:00 AM - Warm cooked breakfast: Spiced porridge or stewed fruits",
                "12:30 PM - Midday meal: Substantial lunch with ghee",
                "3:30 PM - CCF Tea: Sip warm cumin-coriander-fennel infusion",
                "6:00 PM - Sunset wind-down: Dim screens and stretch gently",
                "7:00 PM - Grounding dinner: Soupy khichdi or warm root vegetables",
                "9:00 PM - Golden Moon Milk: Sleep ritual with nutmeg and cardamom",
                "10:00 PM - Restful Nidra: Early sleep to settle Vata mobile energy"
            );
        } else if ("Pitta".equalsIgnoreCase(dosha)) {
            return Arrays.asList(
                "6:00 AM - Cooling wake up: Drink room-temperature mint water",
                "6:30 AM - Abhyanga self-massage: Cooling coconut oil application",
                "7:15 AM - Sheetali pranayama: Cooling breathwork to soothe heat",
                "8:00 AM - Refreshing breakfast: Sweet fruits or coconut spiced oats",
                "12:30 PM - Midday meal: Largest meal with bitter greens and cucumber",
                "3:30 PM - CCF Tea: Cooling fennel-skewed infusion",
                "6:00 PM - Sunset wind-down: Nature walk in cool evening breeze",
                "7:00 PM - Cooling dinner: Zucchini curry or steamed freshwater fish",
                "9:00 PM - Shatavari milk: Soothing Pitta evening drink",
                "10:00 PM - Restful Nidra: Sleep before 10 PM to prevent late-night hunger"
            );
        } else { // Kapha
            return Arrays.asList(
                "6:00 AM - Energizing wake up: Drink warm water with lemon and honey",
                "6:30 AM - Garshana: Dry brush massage to stimulate lymphatic flow",
                "7:15 AM - Kapalabhati pranayama: Energizing, warming breathwork",
                "8:00 AM - Light breakfast: Baked apple with cinnamon or dry toast",
                "12:30 PM - Midday meal: Warming lunch with spices (pepper, ginger)",
                "3:30 PM - CCF Tea: Warming cumin-skewed digestive tea",
                "6:00 PM - Sunset wind-down: Active stretching or brisk evening walk",
                "7:00 PM - Light supper: Clear herbed chicken broth or lentil soup",
                "9:00 PM - Spiced ginger tea: Avoid heavy evening milk drinks",
                "10:00 PM - Restful Nidra: Limit sleep to 7-8 hours to prevent grogginess"
            );
        }
    }

    private List<String> getHerbsTemplate(String dosha) {
        if ("Vata".equalsIgnoreCase(dosha)) {
            return Arrays.asList(
                "Ashwagandha: 1/2 tsp in warm milk at night (grounding, builds Ojas)",
                "Triphala: 1 tsp steeped in warm water before bed (clears Ama, regulates colon)",
                "Brahmi: 1/4 tsp with ghee in the morning (calms an overactive Vata mind)"
            );
        } else if ("Pitta".equalsIgnoreCase(dosha)) {
            return Arrays.asList(
                "Shatavari: 1/2 tsp in milk mid-morning (nourishing, cools Pitta fire)",
                "Triphala: 1 tsp steeped in water before bed (clears digestive tract heat)",
                "Brahmi: 1/4 tsp in the morning (soothes irritability and mental drive)"
            );
        } else { // Kapha
            return Arrays.asList(
                "Trikatu: 1 pinch with honey before meals (kindles sluggish Kapha digestion)",
                "Tulsi: Warm herbal infusion twice daily (clears congestion and channels)",
                "Triphala: 1 tsp steeped in hot water before bed (detoxifies heavy tissues)"
            );
        }
    }

    private RecommendationResponse getMeal(List<RecommendationResponse> evaluated, List<RecommendationResponse> list, int index, String defaultTitle, String mealType) {
        RecommendationResponse meal = null;
        if (list != null && !list.isEmpty()) {
            meal = list.get(index % list.size());
        } else if (evaluated != null && !evaluated.isEmpty()) {
            meal = evaluated.get(index % evaluated.size());
        }
        if (meal == null) {
            return RecommendationResponse.builder()
                    .id(1L)
                    .title(defaultTitle)
                    .recommendationStatus("Compatible")
                    .confidenceScore(75)
                    .reason("Cleansing fallback baseline.")
                    .mealType(mealType)
                    .build();
        }
        meal.setMealType(mealType);
        return meal;
    }
}
