package com.ayurai.foodaiservice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "foods")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Food {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "recipe_name", nullable = false)
    private String recipeName;

    @Column(name = "cuisine")
    private String cuisine;

    @Column(name = "total_time_in_mins")
    private Integer totalTimeInMins;

    @Column(name = "ingredient_count")
    private Integer ingredientCount;

    @Column(name = "veg_non_veg")
    private String vegNonVeg;

    @Column(name = "digestibility")
    private String digestibility;

    @Column(name = "agni_impact")
    private String agniImpact;

    @Column(name = "dosha_effect_vata_pitta_kapha")
    private String doshaEffectVataPittaKapha;

    @Column(name = "recommended_season")
    private String recommendedSeason;

    @Column(name = "contraindications")
    private String contraindications;

    @Column(name = "age_group")
    private String ageGroup;

    @Column(name = "health_goal")
    private String healthGoal;

    @Column(name = "meal_type")
    private String mealType;

    @Lob
    @Column(name = "ingredients", columnDefinition = "TEXT")
    private String ingredients;

    @Column(name = "extracted_image_url", length = 1000)
    private String extractedImageUrl;

    @Lob
    @Column(name = "translated_instructions", columnDefinition = "TEXT")
    private String translatedInstructions;
}
