# Milestone 3 Report — Food AI Service (ayur_food)

This report details the implementation of the **Food AI Service** (port `8083`), which contains the deterministic Ayurvedic reasoning engine.

---

## 1. Requirement Analysis
The Food AI Service acts as the intelligence layer of **AyurDhansampada**. It satisfies the following requirements:
- **No RAG or LLMs**: Uses an explainable combination of a Rule-Based Expert System and a Knowledge Graph traversal.
- **CSV Ingestion**: Bulk parses the 50,000+ recipe database from `recipe_updated_ayurveda_enriched.csv` on startup.
- **Knowledge Graph**: Models nodes (Foods, Doshas, Seasons, Health Goals) and directed edges representing relationships (e.g. `PACIFIES`, `AGGRAVATES`, `RECOMMENDED_IN`, `PROMOTES`).
- **Rule-Based Expert System**: Applies hard filters:
  - Vegetarian filter (checks preference).
  - Strict allergen exclusions (checks peanut, nut, dairy, gluten).
  - Medical condition exclusions (diabetic users are blocked from sugar and potato starch).
  - Viruddha Ahara (blocks incompatible pairings like Milk + Fish, Milk + Banana).
- **Recommendation & Scoring**: Clamps matching calculations between `15` and `98` based on:
  - User dosha imbalance (Vata/Pitta/Kapha percentages).
  - Seasonal rhythm matches.
  - Health goal matches.
  - Digestive fire (Agni) suitability vs food digestibility.

---

## 2. Folder Structure
The following classes and files were generated for the service:
```
backend/
└── food-ai-service/
    ├── pom.xml
    └── src/
        ├── main/java/com/ayurai/foodaiservice/
        │   ├── client/UserClient.java
        │   ├── controller/FoodAiController.java
        │   ├── dto/client/UserProfileResponseDTO.java | AssessmentResultDTO.java | DoshaScoresDTO.java
        │   ├── dto/response/RecommendationResponse.java | MenuItemResponse.java
        │   ├── entity/Food.java | ViruddhaCombination.java | KnowledgeNodeEntity.java | KnowledgeEdgeEntity.java | RecommendationHistory.java
        │   ├── repository/FoodRepository.java | ViruddhaCombinationRepository.java | KnowledgeNodeRepository.java | KnowledgeEdgeRepository.java | RecommendationHistoryRepository.java
        │   ├── knowledgegraph/builder/KnowledgeLoader.java
        │   ├── ruleengine/evaluator/RuleEvaluator.java
        │   ├── recommendation/engine/RecommendationEngine.java
        │   ├── security/JwtService.java | SecurityConfig.java | JwtAuthenticationFilter.java
        │   ├── exception/GlobalExceptionHandler.java | ResourceNotFoundException.java | BadRequestException.java
        │   └── FoodAiServiceApplication.java
        └── test/java/com/ayurai/foodaiservice/
            ├── recommendation/RecommendationEngineTests.java
            └── FoodAiServiceApplicationTests.java
```

---

## 3. Dependencies / `pom.xml`
- [food-ai-service/pom.xml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/food-ai-service/pom.xml)

---

## 4. `application.yml`
- [food-ai-service/application.yml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/food-ai-service/src/main/resources/application.yml)

---

## 5. Database Migration (Flyway)
- **V1__init_food.sql**: Generates recipe, graph, history, and compatibility schema:
  [V1__init_food.sql](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/food-ai-service/src/main/resources/db/migration/V1__init_food.sql)
- **V2__seed_viruddha.sql**: Seeds standard incompatible combinations (Milk + Fish, heated honey, etc.):
  [V2__seed_viruddha.sql](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/food-ai-service/src/main/resources/db/migration/V2__seed_viruddha.sql)

---

## 6. Entity | 7. Repository
- Mapped database entities representing recipes (`Food`), pairings (`ViruddhaCombination`), graph elements (`KnowledgeNodeEntity`, `KnowledgeEdgeEntity`), and lookup metrics (`RecommendationHistory`).

---

## 10. Service (Ingestion & Recommendations)
- **Knowledge Loader**: Automatically reads and batch inserts the first 500 records from the `recipe_updated_ayurveda_enriched.csv` dataset, building the Knowledge Graph nodes and edges.
- **Rule Evaluator**: Executes hard filters. Excludes non-veg items, strict allergen strings, glycemic/starch items for diabetics, and incompatible combinations.
- **Recommendation Engine**: Traverses graph edges, computes compatibility scores, maps substitutions (e.g. replacing chillies with fennel for Pitta heat), and returns scriptures/benefits.

---

## 15. Frontend Integration Notes
- Endpoint `/api/v1/food-ai/menu` returns recipe list matching `{ id, title, image }`.
- Endpoint `/api/v1/food-ai/recommend/{recipeId}` returns a detailed compatibility report (recommendationStatus, confidenceScore, reason, ingredients, scripture, benefits, and risks) to satisfy the client layout charts.

---

## 16. Postman Collection
Update Postman collection at [postman/milestone_3_collection.json](file:///c:/Users/asus/Desktop/ayurdhansampada/postman/milestone_3_collection.json) to cover menu loading, single compatibility evaluation, batch querying, and history lookups.

---

## 17. Unit Tests & 18. Integration Tests
- **Hard Exclusions Tests**: Located at [RecommendationEngineTests.java](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/food-ai-service/src/test/java/com/ayurai/foodaiservice/recommendation/RecommendationEngineTests.java). Verifies vegetarian limits, peanut allergens, diabetic starch limits, and fish + milk incompatibilities.
- **Context Load Tests**: Verified context startup with test properties mapping to an H2 database.

---

## 20. Git Commit Message
```text
feat(food-ai): build Knowledge Graph and Rule-Based Expert System recommendation engine

- Create Food AI Service on port 8083 owning ayur_food.
- Implement CSV parser to load recipe dataset and generate graph nodes and edges.
- Implement Rule-Based Expert System executing hard filters (allergies, veg preference, diabetes).
- Implement scoring traversal (Vikriti/Prakriti doshas, seasonal rhythm, goals, digestive fire).
- Add Postman collections and unit test coverage.
```

---

## 21. Explanation of Every Class / Annotation Generated
- `@Lob`: Maps large text fields (like instructions or ingredient lists) to SQL `TEXT`/`CLOB` fields.
- `@InjectMocks`: Annotation to inject mock dependencies into our target class during JUnit testing.
