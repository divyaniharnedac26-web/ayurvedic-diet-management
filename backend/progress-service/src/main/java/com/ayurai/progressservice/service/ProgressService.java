package com.ayurai.progressservice.service;

import com.ayurai.progressservice.dto.DailyMetricsDTO;
import java.util.List;

public interface ProgressService {
    DailyMetricsDTO logProgress(Long userId, DailyMetricsDTO metrics);
    DailyMetricsDTO getTodayMetrics(Long userId);
    List<DailyMetricsDTO> getHistoricalMetrics(Long userId, int days);
}
