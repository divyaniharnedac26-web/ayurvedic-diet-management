package com.ayurai.foodaiservice.knowledgegraph.builder;

import com.ayurai.foodaiservice.entity.Food;
import com.ayurai.foodaiservice.entity.KnowledgeEdgeEntity;
import com.ayurai.foodaiservice.entity.KnowledgeNodeEntity;
import com.ayurai.foodaiservice.repository.FoodRepository;
import com.ayurai.foodaiservice.repository.KnowledgeEdgeRepository;
import com.ayurai.foodaiservice.repository.KnowledgeNodeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import java.util.*;

@Component
@RequiredArgsConstructor
@Slf4j
public class KnowledgeLoader implements CommandLineRunner {

    private final FoodRepository foodRepository;
    private final KnowledgeNodeRepository knowledgeNodeRepository;
    private final KnowledgeEdgeRepository knowledgeEdgeRepository;
    private final JdbcTemplate jdbcTemplate;
    private final Environment environment;

    @Override
    public void run(String... args) throws Exception {
        // Skip CSV ingestion during active tests to keep build quick
        if (Arrays.asList(environment.getActiveProfiles()).contains("test")) {
            log.info("Test profile active. Skipping CSV recipe dataset ingestion.");
            return;
        }

        boolean isFixedLoaded = knowledgeNodeRepository.findByNodeTypeAndName("METADATA", "FIXED_DATASET_LOADED_V2").isPresent();
        if (!isFixedLoaded) {
            log.info("FIXED dataset flag not found. Wiping old tables to perform fresh load of FIXED dataset...");
            jdbcTemplate.execute("DELETE FROM recommendation_history");
            jdbcTemplate.execute("DELETE FROM knowledge_edges");
            jdbcTemplate.execute("DELETE FROM knowledge_nodes");
            jdbcTemplate.execute("DELETE FROM foods");
        } else {
            log.info("New FIXED dataset already loaded. Skipping ingestion.");
            return;
        }

        String csvPath = "recipe_updated_ayurveda_enriched_FIXED.csv";
        // Check local desktop path if default fails
        File csvFile = new File(csvPath);
        if (!csvFile.exists()) {
            csvPath = "c:\\Users\\asus\\Desktop\\ayurdhansampada\\recipe_updated_ayurveda_enriched_FIXED.csv";
            csvFile = new File(csvPath);
        }

        if (!csvFile.exists()) {
            log.error("Ayurvedic Recipe dataset CSV not found at: {}", csvPath);
            return;
        }

        log.info("Starting Ayurvedic dataset ingestion from: {}", csvPath);
        long startTime = System.currentTimeMillis();

        List<Food> foods = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new FileReader(csvFile))) {
            String header = br.readLine(); // Skip header
            String line;
            int limit = 500; // Limit ingestion to first 500 recipes for snappy startup
            int currentCount = 0;
            while ((line = br.readLine()) != null && currentCount < limit) {
                List<String> columns = parseCsvLine(line);
                if (columns.size() >= 14) {
                    String rawVegNonVeg = truncate(columns.get(4), 100);
                    String ingredientsVal = columns.get(12);
                    String nameVal = columns.get(0);
                    
                    String ingredientsLower = ingredientsVal != null ? ingredientsVal.toLowerCase() : "";
                    String nameLower = nameVal != null ? nameVal.toLowerCase() : "";
                    
                    boolean hasNonVegKeywords = ingredientsLower.contains("chicken") || ingredientsLower.contains("fish") || 
                                                ingredientsLower.contains("meat") || ingredientsLower.contains("mutton") || 
                                                ingredientsLower.contains("egg") || ingredientsLower.contains("beef") || 
                                                ingredientsLower.contains("pork") || ingredientsLower.contains("shrimp") || 
                                                ingredientsLower.contains("prawn") || ingredientsLower.contains("salmon") ||
                                                ingredientsLower.contains("tuna") || ingredientsLower.contains("crab") ||
                                                ingredientsLower.contains("lobster") || ingredientsLower.contains("anchovy") ||
                                                ingredientsLower.contains("duck") || ingredientsLower.contains("bacon");
                    
                    if (hasNonVegKeywords || nameLower.contains("chicken") || nameLower.contains("fish") || nameLower.contains("mutton") || nameLower.contains("egg")) {
                        rawVegNonVeg = "Non-Vegetarian";
                    }

                    Food food = Food.builder()
                            .recipeName(truncate(nameVal, 255))
                            .cuisine(truncate(columns.get(1), 255))
                            .totalTimeInMins(parseInteger(columns.get(2)))
                            .ingredientCount(parseInteger(columns.get(3)))
                            .vegNonVeg(rawVegNonVeg)
                            .digestibility(truncate(columns.get(5), 255))
                            .agniImpact(truncate(columns.get(6), 255))
                            .doshaEffectVataPittaKapha(truncate(columns.get(7), 255))
                            .recommendedSeason(truncate(columns.get(8), 255))
                            .contraindications(truncate(columns.get(9), 500))
                            .ageGroup(truncate(columns.get(10), 255))
                            .healthGoal(truncate(columns.get(11), 255))
                            .ingredients(ingredientsVal)
                            .extractedImageUrl(truncate(columns.get(13), 1000))
                            .translatedInstructions(columns.size() > 14 ? columns.get(14) : "")
                            .build();
                    foods.add(food);
                    currentCount++;
                }
            }
        } catch (IOException e) {
            log.error("Failed to read CSV dataset file: {}", e.getMessage());
            return;
        }

        log.info("Parsed {} recipes from CSV. Saving to database...", foods.size());
        foodRepository.saveAll(foods);
        log.info("Recipes saved. Rebuilding Knowledge Graph relationships...");

        buildKnowledgeGraph();

        // Save METADATA node to prevent re-ingestion next boot
        knowledgeNodeRepository.save(
                KnowledgeNodeEntity.builder()
                        .nodeType("METADATA")
                        .name("FIXED_DATASET_LOADED_V2")
                        .referenceId("fixed_loaded")
                        .build()
        );

        long endTime = System.currentTimeMillis();
        log.info("Ayurvedic Ingestion completed in {} ms.", (endTime - startTime));
    }

    private void buildKnowledgeGraph() {
        List<Food> foods = foodRepository.findAll();

        // 1. Create Core Dosha Nodes
        KnowledgeNodeEntity vataNode = getOrCreateNode("DOSHA", "Vata", "vata");
        KnowledgeNodeEntity pittaNode = getOrCreateNode("DOSHA", "Pitta", "pitta");
        KnowledgeNodeEntity kaphaNode = getOrCreateNode("DOSHA", "Kapha", "kapha");

        for (Food food : foods) {
            // Create Food Node
            KnowledgeNodeEntity foodNode = getOrCreateNode("FOOD", food.getRecipeName(), String.valueOf(food.getId()));

            // Extract Season
            if (food.getRecommendedSeason() != null && !food.getRecommendedSeason().isBlank()) {
                String seasonStr = food.getRecommendedSeason().trim();
                KnowledgeNodeEntity seasonNode = getOrCreateNode("SEASON", seasonStr, seasonStr.toLowerCase());
                createEdge(foodNode.getId(), seasonNode.getId(), "RECOMMENDED_IN", 1.0);
            }

            // Extract Health Goal
            if (food.getHealthGoal() != null && !food.getHealthGoal().isBlank()) {
                String goalStr = food.getHealthGoal().trim();
                KnowledgeNodeEntity goalNode = getOrCreateNode("GOAL", goalStr, goalStr.toLowerCase());
                createEdge(foodNode.getId(), goalNode.getId(), "PROMOTES", 1.0);
            }

            // Extract Doshas (Vata: Pacifies | Pitta: Aggravates | Kapha: Neutral for)
            if (food.getDoshaEffectVataPittaKapha() != null && !food.getDoshaEffectVataPittaKapha().isBlank()) {
                String[] effects = food.getDoshaEffectVataPittaKapha().split("\\|");
                for (String effect : effects) {
                    String[] parts = effect.split(":");
                    if (parts.length == 2) {
                        String dosha = parts[0].trim().toLowerCase();
                        String action = parts[1].trim().toLowerCase();

                        Long targetNodeId = null;
                        if (dosha.contains("vata")) targetNodeId = vataNode.getId();
                        else if (dosha.contains("pitta")) targetNodeId = pittaNode.getId();
                        else if (dosha.contains("kapha")) targetNodeId = kaphaNode.getId();

                        if (targetNodeId != null) {
                            if (action.contains("pacifies") || action.contains("balances")) {
                                createEdge(foodNode.getId(), targetNodeId, "PACIFIES", 1.0);
                            } else if (action.contains("aggravates") || action.contains("increases")) {
                                createEdge(foodNode.getId(), targetNodeId, "AGGRAVATES", -1.0);
                            } else {
                                createEdge(foodNode.getId(), targetNodeId, "NEUTRAL", 0.0);
                            }
                        }
                    }
                }
            }
        }
        log.info("Knowledge Graph relationships successfully generated.");
    }

    private KnowledgeNodeEntity getOrCreateNode(String type, String name, String refId) {
        return knowledgeNodeRepository.findByNodeTypeAndName(type, name)
                .orElseGet(() -> knowledgeNodeRepository.save(
                        KnowledgeNodeEntity.builder()
                                .nodeType(type)
                                .name(name)
                                .referenceId(refId)
                                .build()
                ));
    }

    private void createEdge(Long sourceId, Long targetId, String rel, Double weight) {
        Optional<KnowledgeEdgeEntity> existing = knowledgeEdgeRepository
                .findBySourceNodeIdAndTargetNodeIdAndRelationshipType(sourceId, targetId, rel);
        if (existing.isEmpty()) {
            knowledgeEdgeRepository.save(
                    KnowledgeEdgeEntity.builder()
                            .sourceNodeId(sourceId)
                            .targetNodeId(targetId)
                            .relationshipType(rel)
                            .weight(weight)
                            .build()
            );
        }
    }

    private static String truncate(String str, int length) {
        if (str == null) return null;
        return str.length() > length ? str.substring(0, length) : str;
    }

    private static List<String> parseCsvLine(String line) {
        List<String> columns = new ArrayList<>();
        StringBuilder sb = new StringBuilder();
        boolean inQuotes = false;
        int len = line.length();
        for (int i = 0; i < len; i++) {
            char c = line.charAt(i);
            if (c == '"') {
                if (inQuotes && i + 1 < len && line.charAt(i + 1) == '"') {
                    sb.append('"');
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (c == ',' && !inQuotes) {
                columns.add(sb.toString().trim());
                sb.setLength(0);
            } else {
                sb.append(c);
            }
        }
        columns.add(sb.toString().trim());

        for (int i = 0; i < columns.size(); i++) {
            String col = columns.get(i);
            if (col.startsWith("\"") && col.endsWith("\"") && col.length() >= 2) {
                columns.set(i, col.substring(1, col.length() - 1));
            }
        }

        return columns;
    }

    private static Integer parseInteger(String val) {
        try {
            return Integer.parseInt(val.replaceAll("[^0-9]", ""));
        } catch (NumberFormatException e) {
            return 30; // fallback default
        }
    }
}
