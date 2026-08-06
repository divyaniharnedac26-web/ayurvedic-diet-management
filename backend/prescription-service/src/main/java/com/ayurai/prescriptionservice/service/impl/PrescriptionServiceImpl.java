package com.ayurai.prescriptionservice.service.impl;

import com.ayurai.prescriptionservice.client.UserClient;
import com.ayurai.prescriptionservice.entity.Prescription;
import com.ayurai.prescriptionservice.entity.PrescriptionFoodItem;
import com.ayurai.prescriptionservice.repository.PrescriptionFoodItemRepository;
import com.ayurai.prescriptionservice.repository.PrescriptionRepository;
import com.ayurai.prescriptionservice.service.PrescriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PrescriptionServiceImpl implements PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final PrescriptionFoodItemRepository prescriptionFoodItemRepository;
    private final UserClient userClient;

    @Override
    @Transactional
    public void processPrescription(Long userId, String fileName, String text) {
        log.info("Processing prescription upload for user ID: {}, file: {}", userId, fileName);

        String combinedText = (fileName + " " + (text != null ? text : "")).toLowerCase();
        log.info("Running simulated OCR regex keyword-matching parser on text: {}", combinedText);

        Prescription prescription = Prescription.builder()
                .userId(userId)
                .fileName(fileName)
                .fileUrl("/prescriptions/" + fileName)
                .extractedText(text)
                .build();

        log.info("[DB WRITE] Saving prescription log for user ID: {}", userId);
        Prescription savedPrescription = prescriptionRepository.save(prescription);

        List<String> allergies = new ArrayList<>();
        List<String> conditions = new ArrayList<>();
        List<PrescriptionFoodItem> items = new ArrayList<>();

        // 1. Scan for Diabetic constraints
        if (combinedText.contains("diabet") || combinedText.contains("sugar") || combinedText.contains("glycemic")) {
            conditions.add("Diabetes");
            items.add(PrescriptionFoodItem.builder()
                    .prescriptionId(savedPrescription.getId())
                    .itemName("sugar")
                    .action("AVOID")
                    .reason("High glycemic impact")
                    .build());
            items.add(PrescriptionFoodItem.builder()
                    .prescriptionId(savedPrescription.getId())
                    .itemName("potato")
                    .action("AVOID")
                    .reason("Starchy carbohydrate")
                    .build());
        }

        // 2. Scan for Nut allergies
        if (combinedText.contains("peanut") || combinedText.contains("nuts") || combinedText.contains("almond") || combinedText.contains("cashew")) {
            allergies.add("Nuts,Peanuts");
            items.add(PrescriptionFoodItem.builder()
                    .prescriptionId(savedPrescription.getId())
                    .itemName("peanuts")
                    .action("AVOID")
                    .reason("Allergic contraindication")
                    .build());
            items.add(PrescriptionFoodItem.builder()
                    .prescriptionId(savedPrescription.getId())
                    .itemName("almonds")
                    .action("AVOID")
                    .reason("Allergic contraindication")
                    .build());
        }

        // 3. Scan for Lactose intolerance
        if (combinedText.contains("lactose") || combinedText.contains("dairy") || combinedText.contains("milk")) {
            allergies.add("Dairy");
            items.add(PrescriptionFoodItem.builder()
                    .prescriptionId(savedPrescription.getId())
                    .itemName("milk")
                    .action("AVOID")
                    .reason("Lactose intolerance")
                    .build());
        }

        // 4. Scan for Gluten intolerance
        if (combinedText.contains("gluten") || combinedText.contains("celiac") || combinedText.contains("wheat")) {
            allergies.add("Gluten");
            items.add(PrescriptionFoodItem.builder()
                    .prescriptionId(savedPrescription.getId())
                    .itemName("wheat")
                    .action("AVOID")
                    .reason("Gluten allergy/intolerance")
                    .build());
        }

        // 5. Scan for Hypertension
        if (combinedText.contains("hypertension") || combinedText.contains("bp") || combinedText.contains("blood pressure")) {
            conditions.add("Blood Pressure Issues");
            items.add(PrescriptionFoodItem.builder()
                    .prescriptionId(savedPrescription.getId())
                    .itemName("salt")
                    .action("LIMIT")
                    .reason("Sodium restriction for high blood pressure")
                    .build());
        }

        if (!items.isEmpty()) {
            log.info("[DB WRITE] Saving {} parsed prescription food items", items.size());
            prescriptionFoodItemRepository.saveAll(items);
        }

        // Propagate clinical updates to user-service via Feign client
        String finalAllergies = String.join(",", allergies);
        String finalConditions = String.join(",", conditions);
        String fileUrl = "/prescriptions/" + fileName;

        log.info("Calling user-service Feign client to register clinical constraints for user ID: {}", userId);
        try {
            userClient.updateInternalClinicalConstraints(userId, finalAllergies, finalConditions, true, fileUrl);
        } catch (Exception ex) {
            log.error("Failed to propagate clinical constraints to User Service: {}", ex.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<Prescription> getHistory(Long userId) {
        log.info("[DB READ] Fetching prescription history for user ID: {}", userId);
        return prescriptionRepository.findByUserId(userId);
    }
}
