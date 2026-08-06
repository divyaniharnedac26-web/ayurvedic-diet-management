package com.ayurai.foodaiservice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "knowledge_edges")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KnowledgeEdgeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "source_node_id", nullable = false)
    private Long sourceNodeId;

    @Column(name = "target_node_id", nullable = false)
    private Long targetNodeId;

    @Column(name = "relationship_type", nullable = false)
    private String relationshipType; // PACIFIES, AGGRAVATES, PROMOTES, RECOMMENDED_IN, SUITABLE_FOR

    @Column(name = "weight")
    private Double weight;
}
