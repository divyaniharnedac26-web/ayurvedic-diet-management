package com.ayurai.foodaiservice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "viruddha_combinations")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ViruddhaCombination {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "food_a", nullable = false)
    private String foodA;

    @Column(name = "food_b", nullable = false)
    private String foodB;

    @Column(name = "reason", nullable = false)
    private String reason;
}
