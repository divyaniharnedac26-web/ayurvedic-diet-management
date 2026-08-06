package com.ayurai.prescriptionservice.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "user-service", path = "/api/v1/patients")
public interface UserClient {

    @PostMapping("/internal/clinical-constraints/{userId}")
    ResponseEntity<Void> updateInternalClinicalConstraints(
            @PathVariable("userId") Long userId,
            @RequestParam("allergies") String allergies,
            @RequestParam("conditions") String conditions,
            @RequestParam("uploaded") boolean uploaded,
            @RequestParam("fileUrl") String fileUrl
    );
}
