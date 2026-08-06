package com.ayurai.prescriptionservice.service;

import com.ayurai.prescriptionservice.entity.Prescription;
import java.util.List;

public interface PrescriptionService {
    void processPrescription(Long userId, String fileName, String text);
    List<Prescription> getHistory(Long userId);
}
