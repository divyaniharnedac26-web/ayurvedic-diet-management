package com.ayurai.progressservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DailyMetricsDTO {
    private LocalDate date;
    private Integer waterIntakeMl;
    private Integer waterTargetMl;
    private Integer stepsWalked;
    private Integer stepsTarget;
    private Double sleepHours;
    private Double sleepTargetHours;
    private Integer meditationMins;
    private Integer meditationTargetMins;
    private Integer adherencePercentage; // Transient progress indicator (0 - 100)
}
