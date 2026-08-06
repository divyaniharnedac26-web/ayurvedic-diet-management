package com.ayurai.userservice.service;

import com.ayurai.userservice.dto.response.AssessmentResultDTO;
import java.util.List;

public interface AssessmentService {
    void submitPrakriti(Long userId, List<String> answers);
    void submitVikritiAgniClinical(Long userId, List<String> vikritiAnswers, List<String> agniAnswers, List<String> clinicalAnswers, boolean prescriptionUploaded, String prescriptionFileUrl);
    AssessmentResultDTO getLatestAssessment(Long userId);
}
