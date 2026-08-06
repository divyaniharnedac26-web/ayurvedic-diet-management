package com.ayurai.progressservice.service;

import com.ayurai.progressservice.dto.DailyMetricsDTO;
import com.ayurai.progressservice.entity.DailyMetrics;
import com.ayurai.progressservice.repository.DailyMetricsRepository;
import com.ayurai.progressservice.service.impl.ProgressServiceImpl;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;

class ProgressServiceTests {

    @Mock
    private DailyMetricsRepository dailyMetricsRepository;

    @InjectMocks
    private ProgressServiceImpl progressService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testLogProgress_CalculatesAdherenceCorrectly() {
        // Given
        Long userId = 1L;
        LocalDate date = LocalDate.now();
        DailyMetricsDTO inputDTO = DailyMetricsDTO.builder()
                .date(date)
                .waterIntakeMl(1250) // 50% of 2500
                .stepsWalked(4000)   // 50% of 8000
                .sleepHours(4.0)     // 50% of 8.0
                .meditationMins(10)  // 50% of 20
                .build();

        DailyMetrics mockEntity = DailyMetrics.builder()
                .userId(userId)
                .date(date)
                .waterIntakeMl(1250)
                .waterTargetMl(2500)
                .stepsWalked(4000)
                .stepsTarget(8000)
                .sleepHours(4.0)
                .sleepTargetHours(8.0)
                .meditationMins(10)
                .meditationTargetMins(20)
                .build();

        Mockito.when(dailyMetricsRepository.findByUserIdAndDate(eq(userId), eq(date)))
                .thenReturn(Optional.empty()); // simulate new day log
        Mockito.when(dailyMetricsRepository.save(any(DailyMetrics.class)))
                .thenReturn(mockEntity);

        // When
        DailyMetricsDTO result = progressService.logProgress(userId, inputDTO);

        // Then
        Assertions.assertNotNull(result);
        Assertions.assertEquals(50, result.getAdherencePercentage()); // Average of 50%, 50%, 50%, 50%
    }

    @Test
    void testGetHistoricalMetrics_ReturnsEmptyListWhenNoData() {
        // Given
        Long userId = 1L;
        Mockito.when(dailyMetricsRepository.findByUserIdAndDateBetweenOrderByDateAsc(
                eq(userId), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(Collections.emptyList());

        // When
        List<DailyMetricsDTO> result = progressService.getHistoricalMetrics(userId, 7);

        // Then
        Assertions.assertNotNull(result);
        Assertions.assertTrue(result.isEmpty());
    }
}
