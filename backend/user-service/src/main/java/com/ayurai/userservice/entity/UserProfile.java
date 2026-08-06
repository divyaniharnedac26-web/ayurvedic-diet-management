package com.ayurai.userservice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_profiles")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "email", nullable = false, unique = true)
    private String email;

    @Column(name = "height_cm", nullable = false)
    private Double heightCm;

    @Column(name = "weight_kg", nullable = false)
    private Double weightKg;

    @Column(name = "activity_level", nullable = false)
    private String activityLevel;

    @Column(name = "food_preference", nullable = false)
    private String foodPreference;

    @Column(name = "goal", nullable = false)
    private String goal;

    @Column(name = "country", nullable = false)
    private String country;

    @Column(name = "state")
    private String state;

    @Column(name = "city")
    private String city;

    @Column(name = "season")
    private String season;

    @Column(name = "has_completed_assessment")
    private Boolean hasCompletedAssessment;

    @Column(name = "retains_quiz_results")
    private Boolean retainsQuizResults;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;
}
