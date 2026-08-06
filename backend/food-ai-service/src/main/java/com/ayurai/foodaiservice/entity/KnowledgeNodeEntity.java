package com.ayurai.foodaiservice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "knowledge_nodes")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KnowledgeNodeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "node_type", nullable = false)
    private String nodeType; // FOOD, DOSHA, SEASON, GOAL, CONDITION

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "reference_id")
    private String referenceId;
}
