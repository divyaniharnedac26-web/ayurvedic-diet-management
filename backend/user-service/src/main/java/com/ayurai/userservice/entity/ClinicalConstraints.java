package com.ayurai.userservice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "clinical_constraints")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClinicalConstraints {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "allergies", length = 500)
    private String allergies; // comma separated

    @Column(name = "medical_conditions", length = 500)
    private String medicalConditions; // comma separated

    @Column(name = "food_intolerances", length = 500)
    private String foodIntolerances; // comma separated

    @Column(name = "recent_health_events", length = 500)
    private String recentHealthEvents; // comma separated

    @Column(name = "prescription_uploaded")
    private Boolean prescriptionUploaded;

    @Column(name = "prescription_file_url")
    private String prescriptionFileUrl;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;
}
