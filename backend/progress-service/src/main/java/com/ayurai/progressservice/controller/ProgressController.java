package com.ayurai.progressservice.controller;

import com.ayurai.progressservice.dto.DailyMetricsDTO;
import com.ayurai.progressservice.service.ProgressService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/progress")
@RequiredArgsConstructor
@Slf4j
public class ProgressController {

    private final ProgressService progressService;

    @PostMapping("/log")
    public ResponseEntity<DailyMetricsDTO> logProgress(
            @RequestBody DailyMetricsDTO dto,
            HttpServletRequest request
    ) {
        Long userId = getUserId(request);
        log.info("Request received: Log daily progress for user ID {}", userId);
        DailyMetricsDTO saved = progressService.logProgress(userId, dto);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/today")
    public ResponseEntity<DailyMetricsDTO> getTodayMetrics(HttpServletRequest request) {
        Long userId = getUserId(request);
        log.info("Request received: Get today's progress for user ID {}", userId);
        DailyMetricsDTO metrics = progressService.getTodayMetrics(userId);
        return ResponseEntity.ok(metrics);
    }

    @GetMapping("/history")
    public ResponseEntity<List<DailyMetricsDTO>> getHistory(
            @RequestParam(value = "days", defaultValue = "7") int days,
            HttpServletRequest request
    ) {
        Long userId = getUserId(request);
        log.info("Request received: Get progress history (last {} days) for user ID {}", days, userId);
        List<DailyMetricsDTO> history = progressService.getHistoricalMetrics(userId, days);
        return ResponseEntity.ok(history);
    }

    private Long getUserId(HttpServletRequest request) {
        Object userId = request.getAttribute("userId");
        if (userId instanceof Long) {
            return (Long) userId;
        }
        return 1L; // fallback default
    }
}
