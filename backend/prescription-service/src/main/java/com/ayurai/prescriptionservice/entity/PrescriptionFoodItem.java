package com.ayurai.prescriptionservice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "prescription_food_items")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PrescriptionFoodItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "prescription_id", nullable = false)
    private Long prescriptionId;

    @Column(name = "item_name", nullable = false)
    private String itemName;

    @Column(name = "action", nullable = false)
    private String action; // AVOID, LIMIT

    @Column(name = "reason")
    private String reason;
}
