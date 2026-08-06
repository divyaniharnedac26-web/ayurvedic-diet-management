package com.ayurai.prescriptionservice.controller;

import com.ayurai.prescriptionservice.entity.Prescription;
import com.ayurai.prescriptionservice.service.PrescriptionService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/prescriptions")
@RequiredArgsConstructor
@Slf4j
public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadPrescription(
            @RequestParam("file") MultipartFile file,
            HttpServletRequest request
    ) {
        Long userId = getUserId(request);
        String fileName = file.getOriginalFilename();
        if (fileName == null || fileName.isBlank()) {
            fileName = "health_report.pdf";
        }
        
        log.info("Request received: Upload prescription file {} for user ID {}", fileName, userId);

        // Read file bytes as simulated scanned text content
        String text = "";
        try {
            text = new String(file.getBytes());
        } catch (Exception e) {
            log.warn("Failed to extract raw bytes from uploaded file. Falling back to empty scan text.");
        }

        prescriptionService.processPrescription(userId, fileName, text);
        return ResponseEntity.ok(Map.of("message", "Prescription processed via OCR successfully"));
    }

    @PostMapping("/submit-text")
    public ResponseEntity<Map<String, String>> submitTextReport(
            @RequestBody Map<String, String> body,
            HttpServletRequest request
    ) {
        Long userId = getUserId(request);
        String fileName = body.getOrDefault("fileName", "health_report.txt");
        String text = body.getOrDefault("text", "");
        
        log.info("Request received: Submit text health report for user ID {}", userId);
        
        prescriptionService.processPrescription(userId, fileName, text);
        return ResponseEntity.ok(Map.of("message", "Health report text processed successfully"));
    }

    @GetMapping("/history")
    public ResponseEntity<List<Prescription>> getHistory(HttpServletRequest request) {
        Long userId = getUserId(request);
        log.info("Request received: Get prescription history for user ID {}", userId);
        List<Prescription> history = prescriptionService.getHistory(userId);
        return ResponseEntity.ok(history);
    }

    private Long getUserId(HttpServletRequest request) {
        Object userId = request.getAttribute("userId");
        if (userId instanceof Long) {
            return (Long) userId;
        }
        return 1L; // demo/unauthenticated fallback
    }
}
