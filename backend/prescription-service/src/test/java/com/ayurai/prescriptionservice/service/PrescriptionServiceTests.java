package com.ayurai.prescriptionservice.service;

import com.ayurai.prescriptionservice.client.UserClient;
import com.ayurai.prescriptionservice.entity.Prescription;
import com.ayurai.prescriptionservice.entity.PrescriptionFoodItem;
import com.ayurai.prescriptionservice.repository.PrescriptionFoodItemRepository;
import com.ayurai.prescriptionservice.repository.PrescriptionRepository;
import com.ayurai.prescriptionservice.service.impl.PrescriptionServiceImpl;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.ResponseEntity;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PrescriptionServiceTests {

    @Mock
    private PrescriptionRepository prescriptionRepository;

    @Mock
    private PrescriptionFoodItemRepository prescriptionFoodItemRepository;

    @Mock
    private UserClient userClient;

    @InjectMocks
    private PrescriptionServiceImpl prescriptionService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testProcessPrescription_DiabeticAndPeanutKeywords() {
        // Given
        Long userId = 1L;
        String fileName = "diabetic_report_with_peanut_allergy.pdf";
        String scanText = "Patient exhibits signs of diabetes and severe allergy to peanuts.";

        Prescription mockPres = Prescription.builder().id(10L).userId(userId).fileName(fileName).build();
        when(prescriptionRepository.save(any(Prescription.class))).thenReturn(mockPres);
        when(userClient.updateInternalClinicalConstraints(any(), any(), any(), anyBoolean(), any()))
                .thenReturn(ResponseEntity.ok().build());

        ArgumentCaptor<List<PrescriptionFoodItem>> itemsCaptor = ArgumentCaptor.forClass(List.class);

        // When
        prescriptionService.processPrescription(userId, fileName, scanText);

        // Then
        verify(prescriptionRepository, times(1)).save(any(Prescription.class));
        verify(prescriptionFoodItemRepository, times(1)).saveAll(itemsCaptor.capture());
        verify(userClient, times(1)).updateInternalClinicalConstraints(
                eq(userId),
                eq("Nuts,Peanuts"),
                eq("Diabetes"),
                eq(true),
                eq("/prescriptions/" + fileName)
        );

        List<PrescriptionFoodItem> savedItems = itemsCaptor.getValue();
        Assertions.assertEquals(4, savedItems.size());
        
        boolean hasSugar = savedItems.stream().anyMatch(i -> "sugar".equals(i.getItemName()) && "AVOID".equals(i.getAction()));
        boolean hasPeanuts = savedItems.stream().anyMatch(i -> "peanuts".equals(i.getItemName()) && "AVOID".equals(i.getAction()));

        Assertions.assertTrue(hasSugar);
        Assertions.assertTrue(hasPeanuts);
    }
}
