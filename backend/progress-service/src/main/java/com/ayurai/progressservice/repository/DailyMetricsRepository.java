package com.ayurai.progressservice.repository;

import com.ayurai.progressservice.entity.DailyMetrics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DailyMetricsRepository extends JpaRepository<DailyMetrics, Long> {
    Optional<DailyMetrics> findByUserIdAndDate(Long userId, LocalDate date);
    List<DailyMetrics> findByUserIdAndDateBetweenOrderByDateAsc(Long userId, LocalDate startDate, LocalDate endDate);
}
