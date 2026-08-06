package com.ayurai.foodaiservice.service;

import com.ayurai.foodaiservice.dto.response.PlanResponse;

public interface PlanService {
    PlanResponse generatePlan(Long userId);
}
