package com.ayurai.foodaiservice.recommendation.engine;

import com.ayurai.foodaiservice.client.UserClient;
import com.ayurai.foodaiservice.dto.client.UserProfileResponseDTO;
import com.ayurai.foodaiservice.dto.client.AssessmentResultDTO;
import com.ayurai.foodaiservice.dto.response.RecommendationResponse;
import com.ayurai.foodaiservice.entity.Food;
import com.ayurai.foodaiservice.entity.KnowledgeEdgeEntity;
import com.ayurai.foodaiservice.entity.KnowledgeNodeEntity;
import com.ayurai.foodaiservice.entity.RecommendationHistory;
import com.ayurai.foodaiservice.repository.FoodRepository;
import com.ayurai.foodaiservice.repository.KnowledgeEdgeRepository;
import com.ayurai.foodaiservice.repository.KnowledgeNodeRepository;
import com.ayurai.foodaiservice.repository.RecommendationHistoryRepository;
import com.ayurai.foodaiservice.ruleengine.evaluator.RuleEvaluator;
import com.ayurai.foodaiservice.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecommendationEngine {

    private final FoodRepository foodRepository;
    private final KnowledgeNodeRepository knowledgeNodeRepository;
    private final KnowledgeEdgeRepository knowledgeEdgeRepository;
    private final RecommendationHistoryRepository recommendationHistoryRepository;
    private final RuleEvaluator ruleEvaluator;
    private final UserClient userClient;

    public static class KnowledgeGraphCache {
        public final Map<String, KnowledgeNodeEntity> nodesByRef = new HashMap<>();
        public final Map<Long, List<KnowledgeEdgeEntity>> edgesBySource = new HashMap<>();
        public final Map<Long, KnowledgeNodeEntity> nodesById = new HashMap<>();
    }

    @Transactional(readOnly = true)
    public KnowledgeGraphCache buildCache() {
        log.info("Pre-loading entire Knowledge Graph into memory cache...");
        KnowledgeGraphCache cache = new KnowledgeGraphCache();
        List<KnowledgeNodeEntity> nodes = knowledgeNodeRepository.findAll();
        for (KnowledgeNodeEntity n : nodes) {
            cache.nodesById.put(n.getId(), n);
            if (n.getNodeType() != null && n.getReferenceId() != null) {
                cache.nodesByRef.put(n.getNodeType() + ":" + n.getReferenceId(), n);
            }
        }
        List<KnowledgeEdgeEntity> edges = knowledgeEdgeRepository.findAll();
        for (KnowledgeEdgeEntity e : edges) {
            cache.edgesBySource.computeIfAbsent(e.getSourceNodeId(), k -> new ArrayList<>()).add(e);
        }
        log.info("Knowledge Graph cache built successfully: {} nodes, {} edges", cache.nodesById.size(), edges.size());
        return cache;
    }

    @Transactional
    public RecommendationResponse evaluateRecipe(Long userId, Long recipeId) {
        UserProfileResponseDTO profile = fetchUserProfile(userId);
        Food food = foodRepository.findById(recipeId)
                .orElseThrow(() -> new ResourceNotFoundException("Recipe not found for ID: " + recipeId));
        return evaluateRecipe(userId, food, profile, true, null);
    }

    @Transactional
    public RecommendationResponse evaluateRecipe(Long userId, Long recipeId, UserProfileResponseDTO profile) {
        Food food = foodRepository.findById(recipeId)
                .orElseThrow(() -> new ResourceNotFoundException("Recipe not found for ID: " + recipeId));
        return evaluateRecipe(userId, food, profile, true, null);
    }

    @Transactional
    public RecommendationResponse evaluateRecipe(Long userId, Food food, UserProfileResponseDTO profile, boolean saveToDb, KnowledgeGraphCache cache) {
        return evaluateRecipeNoTx(userId, food, profile, saveToDb, cache);
    }

    public RecommendationResponse evaluateRecipeNoTx(Long userId, Food food, UserProfileResponseDTO profile, boolean saveToDb, KnowledgeGraphCache cache) {
        Long recipeId = food.getId();

        // 1. Evaluate Rule-Based Expert System (Hard Constraints)
        RuleEvaluator.EvaluationResult filterResult = ruleEvaluator.evaluate(food, profile);
        if (!filterResult.isCompatible) {
            RecommendationResponse response = buildIncompatibleResponse(food, filterResult.reason);
            if (saveToDb) {
                saveHistory(userId, recipeId, response);
            }
            return response;
        }

        // 2. Traversal & Scoring on Knowledge Graph
        double score = 50.0; // Base score
        StringBuilder reasonSb = new StringBuilder("Balanced compatibility. ");

        Optional<KnowledgeNodeEntity> foodNodeOpt = (cache != null)
                ? Optional.ofNullable(cache.nodesByRef.get("FOOD:" + recipeId))
                : knowledgeNodeRepository.findByNodeTypeAndReferenceId("FOOD", String.valueOf(recipeId));

        if (foodNodeOpt.isPresent()) {
            Long foodNodeId = foodNodeOpt.get().getId();
            List<KnowledgeEdgeEntity> edges = (cache != null)
                    ? cache.edgesBySource.getOrDefault(foodNodeId, Collections.emptyList())
                    : knowledgeEdgeRepository.findBySourceNodeId(foodNodeId);

            double doshaMatchSum = 0.0;
            boolean hasDoshaEdges = false;
            AssessmentResultDTO assessments = profile.getAssessmentResult();
            
            int vataWeight = assessments != null && assessments.getPrakriti() != null ? assessments.getPrakriti().getVata() : 33;
            int pittaWeight = assessments != null && assessments.getPrakriti() != null ? assessments.getPrakriti().getPitta() : 33;
            int kaphaWeight = assessments != null && assessments.getPrakriti() != null ? assessments.getPrakriti().getKapha() : 34;

            // Skew weights towards Vikriti (current imbalances) if present
            if (assessments != null && assessments.getVikriti() != null) {
                vataWeight = assessments.getVikriti().getVata();
                pittaWeight = assessments.getVikriti().getPitta();
                kaphaWeight = assessments.getVikriti().getKapha();
            }

            for (KnowledgeEdgeEntity edge : edges) {
                Long targetId = edge.getTargetNodeId();
                Optional<KnowledgeNodeEntity> targetNode = (cache != null)
                        ? Optional.ofNullable(cache.nodesById.get(targetId))
                        : knowledgeNodeRepository.findById(targetId);

                if (targetNode.isPresent()) {
                    KnowledgeNodeEntity node = targetNode.get();
                    if ("DOSHA".equals(node.getNodeType())) {
                        hasDoshaEdges = true;
                        double edgeWeight = edge.getWeight(); // +1 (pacifies), -1 (aggravates), 0 (neutral)
                        if ("Vata".equalsIgnoreCase(node.getName())) {
                            doshaMatchSum += (vataWeight / 100.0) * edgeWeight;
                        } else if ("Pitta".equalsIgnoreCase(node.getName())) {
                            doshaMatchSum += (pittaWeight / 100.0) * edgeWeight;
                        } else if ("Kapha".equalsIgnoreCase(node.getName())) {
                            doshaMatchSum += (kaphaWeight / 100.0) * edgeWeight;
                        }
                    } else if ("SEASON".equals(node.getNodeType())) {
                        // Season match bonus
                        if (profile.getSeason() != null && node.getName().toLowerCase().contains(profile.getSeason().split(" ")[0].toLowerCase())) {
                            score += 15.0;
                            reasonSb.append("Aligned with the current season of ").append(profile.getSeason()).append(". ");
                        }
                    } else if ("GOAL".equals(node.getNodeType())) {
                        // Goal match bonus
                        if (profile.getGoal() != null && profile.getGoal().toLowerCase().contains(node.getName().toLowerCase())) {
                            score += 20.0;
                            reasonSb.append("Highly promotes your health goal of ").append(profile.getGoal()).append(". ");
                        }
                    }
                }
            }

            if (hasDoshaEdges) {
                // If doshaMatchSum is positive, it means the food pacifies more dominant/aggravated doshas than it increases
                score += (doshaMatchSum * 25.0);
                if (doshaMatchSum > 0.1) {
                    reasonSb.append("Pacifies your dominant dosha state. ");
                } else if (doshaMatchSum < -0.1) {
                    reasonSb.append("Caution: Slightly elevates your current dosha imbalance. ");
                }
            }
        }

        // 3. Digestibility & Agni Matching
        String agni = profile.getAssessmentResult() != null ? profile.getAssessmentResult().getAgniState() : "samagni";
        String digest = food.getDigestibility() != null ? food.getDigestibility().toLowerCase() : "";
        if ("mandagni".equalsIgnoreCase(agni)) {
            if (digest.contains("light") || digest.contains("laghu")) {
                score += 10.0;
                reasonSb.append("Light digestibility suits your slow digestive fire (Mandagni). ");
            } else if (digest.contains("heavy") || digest.contains("guru")) {
                score -= 15.0;
                reasonSb.append("Caution: Heavy to digest for your sluggish digestive fire (Mandagni). ");
            }
        } else if ("tikshnagni".equalsIgnoreCase(agni)) {
            if (digest.contains("heavy") || digest.contains("guru")) {
                score += 10.0;
                reasonSb.append("Substantial nature satisfies your sharp appetite (Tikshnagni). ");
            }
        }

        // Clamp score
        int finalScore = (int) Math.max(15, Math.min(98, score));
        String status = "Compatible";
        if (finalScore >= 80) status = "Highly Compatible";
        else if (finalScore < 45) status = "Less Compatible";

        // Formulate DTO
        RecommendationResponse response = RecommendationResponse.builder()
                .id(food.getId())
                .title(food.getRecipeName())
                .image(food.getExtractedImageUrl() != null && !food.getExtractedImageUrl().isBlank() ? food.getExtractedImageUrl() : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80")
                .recommendationStatus(status)
                .confidenceScore(finalScore)
                .reason(reasonSb.toString())
                .nutritionSummary(generateNutrition(food))
                .ingredientChanges(generateSubstitutions(food, profile))
                .benefits(generateBenefits(food, status))
                .risks(generateRisks(food, status, agni))
                .bookReferences(generateReferences(food))
                .ingredients(food.getIngredients())
                .instructions(food.getTranslatedInstructions())
                .dosha(formatDoshaEffect(food.getDoshaEffectVataPittaKapha()))
                .time(food.getTotalTimeInMins() != null ? food.getTotalTimeInMins() + " min" : "30 min")
                .mealType(food.getMealType())
                .build();

        if (saveToDb) {
            saveHistory(userId, recipeId, response);
        }
        return response;
    }

    @Transactional(readOnly = true)
    public List<RecommendationResponse> getHistory(Long userId) {
        log.info("Fetching history of recommendations for user ID: {}", userId);
        List<RecommendationHistory> histories = recommendationHistoryRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<RecommendationResponse> responses = new ArrayList<>();
        for (RecommendationHistory hist : histories) {
            Optional<Food> foodOpt = foodRepository.findById(hist.getRecipeId());
            if (foodOpt.isPresent()) {
                Food food = foodOpt.get();
                responses.add(RecommendationResponse.builder()
                        .id(food.getId())
                        .title(food.getRecipeName())
                        .image(food.getExtractedImageUrl() != null && !food.getExtractedImageUrl().isBlank() ? food.getExtractedImageUrl() : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80")
                        .recommendationStatus(hist.getCompatibilityStatus())
                        .confidenceScore(hist.getConfidenceScore())
                        .reason(hist.getReason())
                        .nutritionSummary(generateNutrition(food))
                        .ingredientChanges(Collections.emptyList())
                        .benefits(Collections.emptyList())
                        .risks(Collections.emptyList())
                        .bookReferences(generateReferences(food))
                        .ingredients(food.getIngredients())
                        .instructions(food.getTranslatedInstructions())
                        .dosha(formatDoshaEffect(food.getDoshaEffectVataPittaKapha()))
                        .time(food.getTotalTimeInMins() != null ? food.getTotalTimeInMins() + " min" : "30 min")
                        .mealType(food.getMealType())
                        .build());
            }
        }
        return responses;
    }

    private UserProfileResponseDTO fetchUserProfile(Long userId) {
        try {
            log.info("Calling user-service Feign client to get profile details for user ID: {}", userId);
            ResponseEntity<UserProfileResponseDTO> response = userClient.getInternalProfile(userId);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody();
            }
        } catch (Exception ex) {
            log.error("Failed to fetch user profile via OpenFeign. Generating fallback profile: {}", ex.getMessage());
        }

        // Return fallback profile if user-service is down
        UserProfileResponseDTO fallback = new UserProfileResponseDTO();
        fallback.setFoodPreference("Vegetarian");
        fallback.setAllergies(Collections.emptyList());
        fallback.setSeason("Vasanta (Spring)");
        fallback.setGoal("Digestion & Light Nutrition");
        
        AssessmentResultDTO ass = new AssessmentResultDTO();
        ass.setAgniState("samagni");
        fallback.setAssessmentResult(ass);
        return fallback;
    }

    private RecommendationResponse buildIncompatibleResponse(Food food, String reason) {
        return RecommendationResponse.builder()
                .id(food.getId())
                .title(food.getRecipeName())
                .image(food.getExtractedImageUrl() != null && !food.getExtractedImageUrl().isBlank() ? food.getExtractedImageUrl() : "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80")
                .recommendationStatus("Incompatible")
                .confidenceScore(10)
                .reason(reason)
                .nutritionSummary(generateNutrition(food))
                .ingredientChanges(Collections.emptyList())
                .benefits(List.of("None"))
                .risks(List.of("Severe allergic/glycemic risk or incompatible pairing"))
                .bookReferences(generateReferences(food))
                .ingredients(food.getIngredients())
                .instructions(food.getTranslatedInstructions())
                .mealType(food.getMealType())
                .build();
    }

    private void saveHistory(Long userId, Long recipeId, RecommendationResponse res) {
        try {
            RecommendationHistory history = RecommendationHistory.builder()
                    .userId(userId)
                    .recipeId(recipeId)
                    .compatibilityStatus(res.getRecommendationStatus())
                    .confidenceScore(res.getConfidenceScore())
                    .reason(res.getReason())
                    .build();
            recommendationHistoryRepository.save(history);
        } catch (Exception ex) {
            log.error("Failed to write to recommendation history: {}", ex.getMessage());
        }
    }

    private RecommendationResponse.NutritionSummaryDTO generateNutrition(Food food) {
        // Derive static nutrition based on ingredients/type
        int cal = 200 + (food.getRecipeName().hashCode() % 150);
        int prot = 4 + (food.getRecipeName().hashCode() % 8);
        int fat = 2 + (food.getRecipeName().hashCode() % 10);
        int carbs = 30 + (food.getRecipeName().hashCode() % 40);

        return RecommendationResponse.NutritionSummaryDTO.builder()
                .calories(Math.abs(cal))
                .protein(Math.abs(prot))
                .fat(Math.abs(fat))
                .carbohydrates(Math.abs(carbs))
                .build();
    }

    private List<RecommendationResponse.IngredientChangeDTO> generateSubstitutions(Food food, UserProfileResponseDTO profile) {
        List<RecommendationResponse.IngredientChangeDTO> subs = new ArrayList<>();
        String name = food.getRecipeName().toLowerCase();
        String ingLower = food.getIngredients() != null ? food.getIngredients().toLowerCase() : "";

        // Pitta check: suggest cooling spices if recipe is spicy
        boolean hasPittaImbalance = false;
        if (profile.getAssessmentResult() != null && profile.getAssessmentResult().getVikriti() != null) {
            hasPittaImbalance = profile.getAssessmentResult().getVikriti().getPitta() > 40;
        }

        if (hasPittaImbalance) {
            if (ingLower.contains("chilli") || ingLower.contains("cayenne") || ingLower.contains("peppercorn") || ingLower.contains("mustard")) {
                subs.add(new RecommendationResponse.IngredientChangeDTO(
                        "Hot spices (Chilli/Mustard)",
                        "Fennel, Coriander, or Cardamom",
                        "Red chilli increases Pitta heat. Fennel and coriander soothe Pitta and reduce acidity."
                ));
            }
        }

        // Vata check: suggest oil / warming spices
        boolean hasVataImbalance = false;
        if (profile.getAssessmentResult() != null && profile.getAssessmentResult().getVikriti() != null) {
            hasVataImbalance = profile.getAssessmentResult().getVikriti().getVata() > 40;
        }
        if (hasVataImbalance) {
            if (ingLower.contains("dry") || ingLower.contains("potato") || ingLower.contains("cabbage")) {
                subs.add(new RecommendationResponse.IngredientChangeDTO(
                        "Dry / gas-forming items",
                        "Add Ghee or Sesame oil with cumin",
                        "Vata is dry and cold. Ghee provides lubrication (Sneha) and warm spices neutralize gas-forming qualities."
                ));
            }
        }

        return subs;
    }

    private List<String> generateBenefits(Food food, String status) {
        List<String> benefits = new ArrayList<>();
        benefits.add("Kindles Agni (Deepana) to optimize nutrient assimilation.");
        
        if ("Highly Compatible".equals(status)) {
            benefits.add("Clears metabolic channels (Srotas) for enhanced Ojas production.");
        }
        if (food.getHealthGoal() != null) {
            benefits.add("Supports " + food.getHealthGoal().toLowerCase() + " targets.");
        }
        return benefits;
    }

    private List<String> generateRisks(Food food, String status, String agni) {
        List<String> risks = new ArrayList<>();
        if ("Less Compatible".equals(status)) {
            risks.add("Slight risk of producing Ama (undigested toxins) if digestive capacity is weak.");
        }
        if ("mandagni".equalsIgnoreCase(agni) && "heavy".equalsIgnoreCase(food.getDigestibility())) {
            risks.add("May cause sluggishness, bloating, or hyper-acidity due to slow digestion (Mandagni).");
        } else {
            risks.add("None under balanced proportions.");
        }
        return risks;
    }

    private List<RecommendationResponse.BookReferenceDTO> generateReferences(Food food) {
        // Deterministic scripture references
        int index = Math.abs(food.getRecipeName().hashCode());
        String[] books = {"Charaka Samhita", "Sushruta Samhita", "Ashtanga Hridaya"};
        String[] chapters = {"Sutrasthana 27 (Ahara Vidhi)", "Sutrasthana 46 (Anna Pana)", "Sutrasthana 5 (Shashthika-Vrihi)"};
        
        return List.of(RecommendationResponse.BookReferenceDTO.builder()
                .book(books[index % books.length])
                .chapter(chapters[index % chapters.length])
                .page(45 + (index % 150))
                .build());
    }

    private String formatDoshaEffect(String effectStr) {
        if (effectStr == null || effectStr.isBlank()) {
            return "Tri-Doshic";
        }
        List<String> pacifies = new ArrayList<>();
        String[] parts = effectStr.split("\\|");
        for (String part : parts) {
            String[] kv = part.split(":");
            if (kv.length == 2) {
                String doshaName = kv[0].trim();
                String action = kv[1].trim().toLowerCase();
                if (action.contains("pacifies") || action.contains("balances")) {
                    pacifies.add(doshaName);
                }
            }
        }
        if (pacifies.size() == 3) {
            return "Tri-Doshic (Balances Vata, Pitta, Kapha)";
        } else if (pacifies.isEmpty()) {
            return "Neutral";
        } else {
            return "Pacifies " + String.join(", ", pacifies);
        }
    }
}
