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

        boolean isFixedLoaded = knowledgeNodeRepository.findByNodeTypeAndName("METADATA", "ENRICHED_DATASET_LOADED_V4").isPresent();
        if (!isFixedLoaded) {
            log.info("ENRICHED dataset flag not found. Wiping old tables to perform fresh load of ENRICHED dataset...");
            jdbcTemplate.execute("DELETE FROM recommendation_history");
            jdbcTemplate.execute("DELETE FROM knowledge_edges");
            jdbcTemplate.execute("DELETE FROM knowledge_nodes");
            jdbcTemplate.execute("DELETE FROM foods");
        } else {
            log.info("New ENRICHED dataset already loaded. Skipping ingestion.");
            return;
        }

        String csvPath = "recipe_updated_free_ENRICHED.csv";
        // Check local desktop path if default fails
        File csvFile = new File(csvPath);
        if (!csvFile.exists()) {
            csvPath = "c:\\Users\\asus\\Desktop\\ayurdhansampada\\recipe_updated_free_ENRICHED.csv";
            csvFile = new File(csvPath);
        }

        if (!csvFile.exists()) {
            log.error("Ayurvedic Recipe dataset CSV not found at: {}", csvPath);
            return;
        }

        log.info("Starting Ayurvedic dataset ingestion from: {}", csvPath);
        long startTime = System.currentTimeMillis();

        List<Food> foods = new ArrayList<>();
        Map<String, Integer> headerMap = new HashMap<>();
        try (BufferedReader br = new BufferedReader(new FileReader(csvFile))) {
            String header = readLogicalLine(br);
            if (header != null) {
                List<String> headers = parseCsvLine(header);
                for (int i = 0; i < headers.size(); i++) {
                    headerMap.put(headers.get(i).trim().toLowerCase(), i);
                }
            }
            
            String line;
            while ((line = readLogicalLine(br)) != null) {
                List<String> columns = parseCsvLine(line);
                if (!columns.isEmpty()) {
                    String nameVal = getValueByHeader(columns, headerMap, "Name");
                    String rawVegNonVeg = getValueByHeader(columns, headerMap, "veg_non_veg");
                    if (rawVegNonVeg.isEmpty()) {
                        rawVegNonVeg = "Vegetarian";
                    }
                    String ingredientsVal = getValueByHeader(columns, headerMap, "Ingredients");
                    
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

                    // Concatenate TranslatedInstructions and Unnamed: 5
                    String transInst = getValueByHeader(columns, headerMap, "TranslatedInstructions");
                    String unnamed5 = getValueByHeader(columns, headerMap, "Unnamed: 5");
                    String combinedInstructions = transInst;
                    if (unnamed5 != null && !unnamed5.trim().isEmpty() && !unnamed5.equalsIgnoreCase("null")) {
                        if (combinedInstructions == null || combinedInstructions.trim().isEmpty()) {
                            combinedInstructions = unnamed5.trim();
                        } else {
                            combinedInstructions = combinedInstructions.trim() + "\n" + unnamed5.trim();
                        }
                    }

                    Food food = Food.builder()
                            .recipeName(truncate(nameVal, 255))
                            .totalTimeInMins(parseInteger(getValueByHeader(columns, headerMap, "TotalTimeInMins")))
                            .cuisine(truncate(getValueByHeader(columns, headerMap, "Cuisine"), 255))
                            .translatedInstructions(combinedInstructions)
                            .ingredients(ingredientsVal)
                            .extractedImageUrl(truncate(getValueByHeader(columns, headerMap, "img_url"), 1000))
                            .ingredientCount(parseInteger(getValueByHeader(columns, headerMap, "Ingredient-count")))
                            .vegNonVeg(rawVegNonVeg)
                            .digestibility(truncate(getValueByHeader(columns, headerMap, "digestibility"), 255))
                            .agniImpact(truncate(getValueByHeader(columns, headerMap, "agni_impact"), 255))
                            .doshaEffectVataPittaKapha(truncate(getValueByHeader(columns, headerMap, "dosha_effect_vata_pitta_kapha"), 255))
                            .recommendedSeason(truncate(getValueByHeader(columns, headerMap, "recommended_season"), 255))
                            .contraindications(truncate(getValueByHeader(columns, headerMap, "contraindications"), 500))
                            .ageGroup(truncate(getValueByHeader(columns, headerMap, "age_group"), 255))
                            .healthGoal(truncate(getValueByHeader(columns, headerMap, "health_goal"), 255))
                            .mealType(truncate(getValueByHeader(columns, headerMap, "meal_type"), 255))
                            .build();
                    foods.add(food);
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
                        .name("ENRICHED_DATASET_LOADED_V4")
                        .referenceId("enriched_loaded")
                        .build()
        );

        long endTime = System.currentTimeMillis();
        log.info("Ayurvedic Ingestion completed in {} ms.", (endTime - startTime));
    }

    private void buildKnowledgeGraph() {
        log.info("Loading existing Knowledge Nodes and Edges into memory cache...");
        List<KnowledgeNodeEntity> allNodes = knowledgeNodeRepository.findAll();
        Map<String, KnowledgeNodeEntity> nodeMap = new HashMap<>();
        for (KnowledgeNodeEntity node : allNodes) {
            if (node.getName() != null) {
                nodeMap.put(node.getNodeType() + "::" + node.getName().toLowerCase(), node);
            }
        }

        List<KnowledgeEdgeEntity> allEdges = knowledgeEdgeRepository.findAll();
        Set<String> edgeSet = new HashSet<>();
        for (KnowledgeEdgeEntity edge : allEdges) {
            edgeSet.add(edge.getSourceNodeId() + "-" + edge.getTargetNodeId() + "-" + edge.getRelationshipType());
        }

        log.info("Rebuilding Knowledge Graph relationships...");
        List<Food> foods = foodRepository.findAll();

        // 1. Create Core Dosha Nodes
        KnowledgeNodeEntity vataNode = getOrCreateCachedNode(nodeMap, "DOSHA", "Vata", "vata");
        KnowledgeNodeEntity pittaNode = getOrCreateCachedNode(nodeMap, "DOSHA", "Pitta", "pitta");
        KnowledgeNodeEntity kaphaNode = getOrCreateCachedNode(nodeMap, "DOSHA", "Kapha", "kapha");

        for (Food food : foods) {
            // Create Food Node
            KnowledgeNodeEntity foodNode = getOrCreateCachedNode(nodeMap, "FOOD", food.getRecipeName(), String.valueOf(food.getId()));

            // Extract Season
            if (food.getRecommendedSeason() != null && !food.getRecommendedSeason().isBlank()) {
                String seasonStr = food.getRecommendedSeason().trim();
                KnowledgeNodeEntity seasonNode = getOrCreateCachedNode(nodeMap, "SEASON", seasonStr, seasonStr.toLowerCase());
                createCachedEdge(edgeSet, foodNode.getId(), seasonNode.getId(), "RECOMMENDED_IN", 1.0);
            }

            // Extract Health Goal
            if (food.getHealthGoal() != null && !food.getHealthGoal().isBlank()) {
                String goalStr = food.getHealthGoal().trim();
                KnowledgeNodeEntity goalNode = getOrCreateCachedNode(nodeMap, "GOAL", goalStr, goalStr.toLowerCase());
                createCachedEdge(edgeSet, foodNode.getId(), goalNode.getId(), "PROMOTES", 1.0);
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
                                createCachedEdge(edgeSet, foodNode.getId(), targetNodeId, "PACIFIES", 1.0);
                            } else if (action.contains("aggravates") || action.contains("increases")) {
                                createCachedEdge(edgeSet, foodNode.getId(), targetNodeId, "AGGRAVATES", -1.0);
                            } else {
                                createCachedEdge(edgeSet, foodNode.getId(), targetNodeId, "NEUTRAL", 0.0);
                            }
                        }
                    }
                }
            }
        }
        log.info("Knowledge Graph relationships successfully generated.");
    }

    private KnowledgeNodeEntity getOrCreateCachedNode(Map<String, KnowledgeNodeEntity> nodeMap, String type, String name, String refId) {
        String truncatedName = truncate(name, 255);
        String truncatedRefId = truncate(refId, 100);
        String key = type + "::" + truncatedName.toLowerCase();
        
        KnowledgeNodeEntity node = nodeMap.get(key);
        if (node == null) {
            node = knowledgeNodeRepository.save(
                    KnowledgeNodeEntity.builder()
                            .nodeType(type)
                            .name(truncatedName)
                            .referenceId(truncatedRefId)
                            .build()
            );
            nodeMap.put(key, node);
        }
        return node;
    }

    private void createCachedEdge(Set<String> edgeSet, Long sourceId, Long targetId, String rel, Double weight) {
        String key = sourceId + "-" + targetId + "-" + rel;
        if (!edgeSet.contains(key)) {
            knowledgeEdgeRepository.save(
                    KnowledgeEdgeEntity.builder()
                            .sourceNodeId(sourceId)
                            .targetNodeId(targetId)
                            .relationshipType(rel)
                            .weight(weight)
                            .build()
            );
            edgeSet.add(key);
        }
    }

    private KnowledgeNodeEntity getOrCreateNode(String type, String name, String refId) {
        String truncatedName = truncate(name, 255);
        String truncatedRefId = truncate(refId, 100);
        return knowledgeNodeRepository.findByNodeTypeAndName(type, truncatedName)
                .orElseGet(() -> knowledgeNodeRepository.save(
                        KnowledgeNodeEntity.builder()
                                .nodeType(type)
                                .name(truncatedName)
                                .referenceId(truncatedRefId)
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

    private static String getValueByHeader(List<String> columns, Map<String, Integer> headerMap, String headerName) {
        Integer idx = headerMap.get(headerName.toLowerCase());
        if (idx != null && idx >= 0 && idx < columns.size()) {
            return columns.get(idx);
        }
        return "";
    }

    static List<String> parseCsvLine(String line) {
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

    private static String readLogicalLine(BufferedReader br) throws IOException {
        String line = br.readLine();
        if (line == null) return null;
        
        StringBuilder sb = new StringBuilder(line);
        while (countQuotes(sb.toString()) % 2 != 0) {
            String nextLine = br.readLine();
            if (nextLine == null) break;
            sb.append("\n").append(nextLine);
        }
        return sb.toString();
    }
    
    private static int countQuotes(String str) {
        int count = 0;
        int len = str.length();
        for (int i = 0; i < len; i++) {
            if (str.charAt(i) == '"') {
                count++;
            }
        }
        return count;
    }

    private static Integer parseInteger(String val) {
        try {
            return Integer.parseInt(val.replaceAll("[^0-9]", ""));
        } catch (NumberFormatException e) {
            return 30; // fallback default
        }
    }
}
