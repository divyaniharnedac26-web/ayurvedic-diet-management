package com.ayurai.foodaiservice.knowledgegraph.builder;

import com.ayurai.foodaiservice.entity.Food;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;

class KnowledgeLoaderTests {

    @Test
    void testParseCsvLine_dropsQuotesAndSplits() {
        String csvLine = "\"Khichdi\",\"30\",\"Indian\",\"Cook rice and lentils.\",\"Step 2 detail\",\"Rice, lentils\",\"http://image\",\"2\",\"Vegetarian\",\"Vegetarian\",\"0\",\"easy\",\"neutral\",\"Vata: pacifies\",\"Summer\",\"None\",\"all\",\"digestion\",\"Breakfast\"";
        List<String> columns = KnowledgeLoader.parseCsvLine(csvLine);

        Assertions.assertEquals(19, columns.size());
        Assertions.assertEquals("Khichdi", columns.get(0));
        Assertions.assertEquals("30", columns.get(1));
        Assertions.assertEquals("Indian", columns.get(2));
        Assertions.assertEquals("Cook rice and lentils.", columns.get(3));
        Assertions.assertEquals("Step 2 detail", columns.get(4));
        Assertions.assertEquals("Rice, lentils", columns.get(5));
        Assertions.assertEquals("Breakfast", columns.get(18));
    }

    @Test
    void testConcatenation_unnamed5NotBlank() {
        // Construct columns mimicking row parsing
        String csvLine = "\"Khichdi\",\"30\",\"Indian\",\"Cook rice and lentils.\",\"Step 2 detail\",\"Rice, lentils\",\"http://image\",\"2\",\"Vegetarian\",\"Vegetarian\",\"0\",\"easy\",\"neutral\",\"Vata: pacifies\",\"Summer\",\"None\",\"all\",\"digestion\",\"Breakfast\"";
        List<String> columns = KnowledgeLoader.parseCsvLine(csvLine);

        String transInst = columns.get(3);
        String unnamed5 = columns.get(4);
        String combinedInstructions = transInst;
        if (unnamed5 != null && !unnamed5.trim().isEmpty() && !unnamed5.equalsIgnoreCase("null")) {
            if (combinedInstructions == null || combinedInstructions.trim().isEmpty()) {
                combinedInstructions = unnamed5.trim();
            } else {
                combinedInstructions = combinedInstructions.trim() + "\n" + unnamed5.trim();
            }
        }

        Assertions.assertEquals("Cook rice and lentils.\nStep 2 detail", combinedInstructions);
    }

    @Test
    void testConcatenation_unnamed5Blank() {
        // Construct columns where Unnamed: 5 is blank
        String csvLine = "\"Khichdi\",\"30\",\"Indian\",\"Cook rice and lentils.\",\"\",\"Rice, lentils\",\"http://image\",\"2\",\"Vegetarian\",\"Vegetarian\",\"0\",\"easy\",\"neutral\",\"Vata: pacifies\",\"Summer\",\"None\",\"all\",\"digestion\",\"Breakfast\"";
        List<String> columns = KnowledgeLoader.parseCsvLine(csvLine);

        String transInst = columns.get(3);
        String unnamed5 = columns.get(4);
        String combinedInstructions = transInst;
        if (unnamed5 != null && !unnamed5.trim().isEmpty() && !unnamed5.equalsIgnoreCase("null")) {
            if (combinedInstructions == null || combinedInstructions.trim().isEmpty()) {
                combinedInstructions = unnamed5.trim();
            } else {
                combinedInstructions = combinedInstructions.trim() + "\n" + unnamed5.trim();
            }
        }

        Assertions.assertEquals("Cook rice and lentils.", combinedInstructions);
    }

    @Test
    void testIngestion_mapsRealHeadersCorrectly() {
        java.util.Map<String, Integer> headerMap = new java.util.HashMap<>();
        String headerLine = "Name,TotalTimeInMins,Cuisine,TranslatedInstructions,Unnamed: 5,Ingredients,img_url,Ingredient-count,veg_non_veg,veg_non_veg_original,correction_flag,digestibility,agni_impact,dosha_effect_vata_pitta_kapha,recommended_season,contraindications,age_group,health_goal,meal_type";
        List<String> headers = KnowledgeLoader.parseCsvLine(headerLine);
        for (int i = 0; i < headers.size(); i++) {
            headerMap.put(headers.get(i).trim().toLowerCase(), i);
        }

        String coconutRow = "Coconut Chia Pudding Recipe,50,Goan Recipes,\"To begin...\",,\"orange,pistachios\",https://yumtonight.com/wp-content/uploads/2026/01/Coconut-Chia-Pudding-4-605x1080.jpg,7,Vegetarian,Vegetarian,,Moderate,Balances Agni,Vata: Pacifies,Suitable Year-Round,None,All,Weight Gain,Tea & Elixirs";
        List<String> columnsCoconut = KnowledgeLoader.parseCsvLine(coconutRow);

        Assertions.assertEquals("Coconut Chia Pudding Recipe", columnsCoconut.get(headerMap.get("name")));
        Assertions.assertEquals("https://yumtonight.com/wp-content/uploads/2026/01/Coconut-Chia-Pudding-4-605x1080.jpg", columnsCoconut.get(headerMap.get("img_url")));
        Assertions.assertEquals("Vegetarian", columnsCoconut.get(headerMap.get("veg_non_veg")));

        String oatsRow = "Overnight Oats Recipe (No Cook Blueberry Vanilla and Chia seeds Oatmeal),375,Continental,\"To begin...\",,\"salt,rolled oats\",https://www.jaroflemons.com/wp-content/uploads/2024/08/Blueberry-Chia-Seed-Overnight-Oats-3.jpg,7,Vegetarian,Vegetarian,,Moderate,Balances Agni,Vata: Pacifies,Suitable Year-Round,None,All,Weight Gain,Breakfast";
        List<String> columnsOats = KnowledgeLoader.parseCsvLine(oatsRow);

        Assertions.assertEquals("Overnight Oats Recipe (No Cook Blueberry Vanilla and Chia seeds Oatmeal)", columnsOats.get(headerMap.get("name")));
        Assertions.assertEquals("https://www.jaroflemons.com/wp-content/uploads/2024/08/Blueberry-Chia-Seed-Overnight-Oats-3.jpg", columnsOats.get(headerMap.get("img_url")));
    }
}
