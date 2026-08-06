package com.ayurai.progressservice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "daily_metrics", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "date"})
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DailyMetrics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "date", nullable = false)
    private LocalDate date;

    @Column(name = "water_intake_ml")
    private Integer waterIntakeMl;

    @Column(name = "water_target_ml")
    private Integer waterTargetMl;

    @Column(name = "steps_walked")
    private Integer stepsWalked;

    @Column(name = "steps_target")
    private Integer stepsTarget;

    @Column(name = "sleep_hours")
    private Double sleepHours;

    @Column(name = "sleep_target_hours")
    private Double sleepTargetHours;

    @Column(name = "meditation_mins")
    private Integer meditationMins;

    @Column(name = "meditation_target_mins")
    private Integer meditationTargetMins;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;
}
