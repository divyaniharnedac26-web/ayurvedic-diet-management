package com.ayurai.progressservice.service.impl;

import com.ayurai.progressservice.dto.DailyMetricsDTO;
import com.ayurai.progressservice.entity.DailyMetrics;
import com.ayurai.progressservice.repository.DailyMetricsRepository;
import com.ayurai.progressservice.service.ProgressService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProgressServiceImpl implements ProgressService {

    private final DailyMetricsRepository dailyMetricsRepository;

    @Override
    @Transactional
    public DailyMetricsDTO logProgress(Long userId, DailyMetricsDTO dto) {
        LocalDate date = dto.getDate() != null ? dto.getDate() : LocalDate.now();
        log.info("Logging progress metrics for user ID: {}, date: {}", userId, date);

        DailyMetrics metrics = dailyMetricsRepository.findByUserIdAndDate(userId, date)
                .orElseGet(() -> DailyMetrics.builder()
                        .userId(userId)
                        .date(date)
                        .waterIntakeMl(0)
                        .waterTargetMl(2500)
                        .stepsWalked(0)
                        .stepsTarget(8000)
                        .sleepHours(0.0)
                        .sleepTargetHours(8.0)
                        .meditationMins(0)
                        .meditationTargetMins(20)
                        .build());

        if (dto.getWaterIntakeMl() != null) metrics.setWaterIntakeMl(dto.getWaterIntakeMl());
        if (dto.getWaterTargetMl() != null) metrics.setWaterTargetMl(dto.getWaterTargetMl());
        if (dto.getStepsWalked() != null) metrics.setStepsWalked(dto.getStepsWalked());
        if (dto.getStepsTarget() != null) metrics.setStepsTarget(dto.getStepsTarget());
        if (dto.getSleepHours() != null) metrics.setSleepHours(dto.getSleepHours());
        if (dto.getSleepTargetHours() != null) metrics.setSleepTargetHours(dto.getSleepTargetHours());
        if (dto.getMeditationMins() != null) metrics.setMeditationMins(dto.getMeditationMins());
        if (dto.getMeditationTargetMins() != null) metrics.setMeditationTargetMins(dto.getMeditationTargetMins());

        log.info("[DB WRITE] Saving daily progress metrics for user ID: {}", userId);
        DailyMetrics saved = dailyMetricsRepository.save(metrics);
        return mapToDTO(saved);
    }

    @Override
    @Transactional
    public DailyMetricsDTO getTodayMetrics(Long userId) {
        LocalDate today = LocalDate.now();
        log.info("[DB READ] Fetching today's progress metrics for user ID: {}, date: {}", userId, today);
        DailyMetrics metrics = dailyMetricsRepository.findByUserIdAndDate(userId, today)
                .orElseGet(() -> dailyMetricsRepository.save(DailyMetrics.builder()
                        .userId(userId)
                        .date(today)
                        .waterIntakeMl(0)
                        .waterTargetMl(2500)
                        .stepsWalked(0)
                        .stepsTarget(8000)
                        .sleepHours(0.0)
                        .sleepTargetHours(8.0)
                        .meditationMins(0)
                        .meditationTargetMins(20)
                        .build()));

        return mapToDTO(metrics);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DailyMetricsDTO> getHistoricalMetrics(Long userId, int days) {
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days);
        log.info("[DB READ] Fetching progress history between {} and {} for user ID: {}", startDate, endDate, userId);

        List<DailyMetrics> list = dailyMetricsRepository.findByUserIdAndDateBetweenOrderByDateAsc(userId, startDate, endDate);
        return list.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private DailyMetricsDTO mapToDTO(DailyMetrics entity) {
        double waterPct = Math.min(100.0, (entity.getWaterIntakeMl() * 100.0) / Math.max(1, entity.getWaterTargetMl()));
        double stepsPct = Math.min(100.0, (entity.getStepsWalked() * 100.0) / Math.max(1, entity.getStepsTarget()));
        double sleepPct = Math.min(100.0, (entity.getSleepHours() * 100.0) / Math.max(1.0, entity.getSleepTargetHours()));
        double meditationPct = Math.min(100.0, (entity.getMeditationMins() * 100.0) / Math.max(1, entity.getMeditationTargetMins()));

        int adherence = (int) Math.round((waterPct + stepsPct + sleepPct + meditationPct) / 4.0);

        return DailyMetricsDTO.builder()
                .date(entity.getDate())
                .waterIntakeMl(entity.getWaterIntakeMl())
                .waterTargetMl(entity.getWaterTargetMl())
                .stepsWalked(entity.getStepsWalked())
                .stepsTarget(entity.getStepsTarget())
                .sleepHours(entity.getSleepHours())
                .sleepTargetHours(entity.getSleepTargetHours())
                .meditationMins(entity.getMeditationMins())
                .meditationTargetMins(entity.getMeditationTargetMins())
                .adherencePercentage(adherence)
                .build();
    }
}
