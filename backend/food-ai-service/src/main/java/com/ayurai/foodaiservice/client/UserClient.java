package com.ayurai.foodaiservice.client;

import com.ayurai.foodaiservice.dto.client.UserProfileResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "user-service", path = "/api/v1/patients")
public interface UserClient {

    @GetMapping("/internal/profile/{userId}")
    ResponseEntity<UserProfileResponseDTO> getInternalProfile(@PathVariable("userId") Long userId);
}
