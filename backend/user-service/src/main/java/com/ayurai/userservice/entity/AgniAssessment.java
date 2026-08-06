package com.ayurai.userservice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "agni_assessments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AgniAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "q1_ans", nullable = false, columnDefinition = "CHAR(1)")
    private String q1Ans;

    @Column(name = "q2_ans", nullable = false, columnDefinition = "CHAR(1)")
    private String q2Ans;

    @Column(name = "q3_ans", nullable = false, columnDefinition = "CHAR(1)")
    private String q3Ans;

    @Column(name = "q4_ans", nullable = false, columnDefinition = "CHAR(1)")
    private String q4Ans;

    @Column(name = "agni_state", nullable = false)
    private String agniState; // vishamagni, tikshnagni, mandagni, samagni

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;
}
