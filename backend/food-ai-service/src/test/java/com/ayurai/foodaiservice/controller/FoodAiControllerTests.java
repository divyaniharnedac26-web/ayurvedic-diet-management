package com.ayurai.foodaiservice.controller;

import com.ayurai.foodaiservice.entity.Food;
import com.ayurai.foodaiservice.repository.FoodRepository;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.Collections;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class FoodAiControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private FoodRepository foodRepository;

    @Test
    public void testGetMenuVegProfileOnlyReturnsVeg() throws Exception {
        Food vegFood = Food.builder()
                .id(1L)
                .recipeName("Moong Dal Khichdi")
                .mealType("Lunch")
                .vegNonVeg("Vegetarian")
                .extractedImageUrl("http://image.jpg")
                .totalTimeInMins(30)
                .doshaEffectVataPittaKapha("Vata")
                .build();

        // When requesting veg, we mock that the repository is called with "Vegetarian"
        Mockito.when(foodRepository.findFilteredFoods("Vegetarian", null, PageRequest.of(0, 40)))
                .thenReturn(Collections.singletonList(vegFood));

        mockMvc.perform(get("/api/v1/food-ai/menu")
                        .param("diet", "veg"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].dietType").value("veg"))
                .andExpect(jsonPath("$[0].title").value("Moong Dal Khichdi"));
    }

    @Test
    public void testGetMenuNonVegProfileReturnsBoth() throws Exception {
        Food vegFood = Food.builder()
                .id(1L)
                .recipeName("Moong Dal Khichdi")
                .mealType("Lunch")
                .vegNonVeg("Vegetarian")
                .extractedImageUrl("http://image.jpg")
                .totalTimeInMins(30)
                .doshaEffectVataPittaKapha("Vata")
                .build();

        Food nonVegFood = Food.builder()
                .id(2L)
                .recipeName("Chicken Soup")
                .mealType("Lunch")
                .vegNonVeg("Non-Vegetarian")
                .extractedImageUrl("http://image2.jpg")
                .totalTimeInMins(45)
                .doshaEffectVataPittaKapha("Kapha")
                .build();

        // When requesting non-veg, activeDiet=nonveg means we query with vegNonVeg = null (unfiltered by diet)
        Mockito.when(foodRepository.findFilteredFoods(null, null, PageRequest.of(0, 40)))
                .thenReturn(Arrays.asList(vegFood, nonVegFood));

        mockMvc.perform(get("/api/v1/food-ai/menu")
                        .param("diet", "nonveg"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].dietType").value("veg"))
                .andExpect(jsonPath("$[1].dietType").value("nonveg"));
    }
}
