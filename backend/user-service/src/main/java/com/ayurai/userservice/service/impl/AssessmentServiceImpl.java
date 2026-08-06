package com.ayurai.userservice.service.impl;

import com.ayurai.userservice.dto.response.AssessmentResultDTO;
import com.ayurai.userservice.dto.response.DoshaScoresDTO;
import com.ayurai.userservice.entity.*;
import com.ayurai.userservice.repository.*;
import com.ayurai.userservice.service.AssessmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssessmentServiceImpl implements AssessmentService {

    private final PrakritiAssessmentRepository prakritiAssessmentRepository;
    private final VikritiAssessmentRepository  vikritiAssessmentRepository;
    private final AgniAssessmentRepository     agniAssessmentRepository;
    private final ClinicalConstraintsRepository clinicalConstraintsRepository;
    private final UserProfileRepository        userProfileRepository;

    @Override
    @Transactional
    public void submitPrakriti(Long userId, List<String> answers) {
        log.info("Submitting Prakriti assessment for user ID: {}, answers: {}", userId, answers);
        if (answers == null || answers.size() < 4) {
            throw new IllegalArgumentException("Prakriti quiz requires exactly 4 answers");
        }

        DoshaScores scores = calculateDoshaScores(answers);

        PrakritiAssessment assessment = PrakritiAssessment.builder()
                .userId(userId)
                .q1Ans(answers.get(0))
                .q2Ans(answers.get(1))
                .q3Ans(answers.get(2))
                .q4Ans(answers.get(3))
                .vataScore(scores.vata)
                .pittaScore(scores.pitta)
                .kaphaScore(scores.kapha)
                .build();

        log.info("[DB WRITE] Saving Prakriti assessment for user ID: {}", userId);
        prakritiAssessmentRepository.save(assessment);
    }

    @Override
    @Transactional
    public void submitVikritiAgniClinical(
            Long userId,
            List<String> vikritiAnswers,
            List<String> agniAnswers,
            List<String> clinicalAnswers,
            boolean prescriptionUploaded,
            String prescriptionFileUrl
    ) {
        log.info("Submitting Vikriti/Agni/Clinical for user ID: {}, prescription: {}", userId, prescriptionUploaded);

        // 1. Process Vikriti (if provided, otherwise fallback to default or last Prakriti)
        if (vikritiAnswers != null && vikritiAnswers.size() == 4) {
            DoshaScores scores = calculateDoshaScores(vikritiAnswers);
            VikritiAssessment vikriti = VikritiAssessment.builder()
                    .userId(userId)
                    .q1Ans(vikritiAnswers.get(0))
                    .q2Ans(vikritiAnswers.get(1))
                    .q3Ans(vikritiAnswers.get(2))
                    .q4Ans(vikritiAnswers.get(3))
                    .vataScore(scores.vata)
                    .pittaScore(scores.pitta)
                    .kaphaScore(scores.kapha)
                    .build();
            log.info("[DB WRITE] Saving Vikriti assessment for user ID: {}", userId);
            vikritiAssessmentRepository.save(vikriti);
        }

        // 2. Process Agni (if provided, default to samagni)
        String agniState = "samagni";
        if (agniAnswers != null && agniAnswers.size() == 4) {
            agniState = evaluateAgniState(agniAnswers);
            AgniAssessment agni = AgniAssessment.builder()
                    .userId(userId)
                    .q1Ans(agniAnswers.get(0))
                    .q2Ans(agniAnswers.get(1))
                    .q3Ans(agniAnswers.get(2))
                    .q4Ans(agniAnswers.get(3))
                    .agniState(agniState)
                    .build();
            log.info("[DB WRITE] Saving Agni assessment for user ID: {}", userId);
            agniAssessmentRepository.save(agni);
        }

        // 3. Process Clinical Constraints
        ClinicalConstraints constraints = clinicalConstraintsRepository.findByUserId(userId)
                .orElseGet(() -> ClinicalConstraints.builder().userId(userId).build());

        constraints.setPrescriptionUploaded(prescriptionUploaded);
        if (prescriptionUploaded) {
            constraints.setPrescriptionFileUrl(prescriptionFileUrl);
        } else if (clinicalAnswers != null && clinicalAnswers.size() == 4) {
            // Parse clinical answers
            parseClinicalAnswers(clinicalAnswers, constraints);
        }

        log.info("[DB WRITE] Saving ClinicalConstraints for user ID: {}", userId);
        clinicalConstraintsRepository.save(constraints);

        // 4. Update Profile Assessment Completion Status
        userProfileRepository.findByUserId(userId).ifPresent(profile -> {
            profile.setHasCompletedAssessment(true);
            userProfileRepository.save(profile);
            log.info("[DB WRITE] Updated hasCompletedAssessment=true in UserProfile for user ID: {}", userId);
        });
    }

    @Override
    @Transactional(readOnly = true)
    public AssessmentResultDTO getLatestAssessment(Long userId) {
        log.info("[DB READ] Fetching latest assessments for user ID: {}", userId);
        
        PrakritiAssessment prakriti = prakritiAssessmentRepository.findLatestByUserId(userId).orElse(null);
        VikritiAssessment vikriti = vikritiAssessmentRepository.findLatestByUserId(userId).orElse(null);
        AgniAssessment agni = agniAssessmentRepository.findLatestByUserId(userId).orElse(null);

        Integer vata = 33, pitta = 33, kapha = 34;
        DoshaScoresDTO prakritiScores = DoshaScoresDTO.builder().vata(vata).pitta(pitta).kapha(kapha).build();
        if (prakriti != null) {
            prakritiScores = DoshaScoresDTO.builder()
                    .vata(prakriti.getVataScore())
                    .pitta(prakriti.getPittaScore())
                    .kapha(prakriti.getKaphaScore())
                    .build();
            vata = prakriti.getVataScore();
            pitta = prakriti.getPittaScore();
            kapha = prakriti.getKaphaScore();
        }

        DoshaScoresDTO vikritiScores = DoshaScoresDTO.builder().vata(vata).pitta(pitta).kapha(kapha).build();
        if (vikriti != null) {
            vikritiScores = DoshaScoresDTO.builder()
                    .vata(vikriti.getVataScore())
                    .pitta(vikriti.getPittaScore())
                    .kapha(vikriti.getKaphaScore())
                    .build();
        }

        String agniState = agni != null ? agni.getAgniState() : "samagni";

        return AssessmentResultDTO.builder()
                .season("Vasanta (Spring)") // Default seasonal rhythm
                .vataScore(prakritiScores.getVata())
                .pittaScore(prakritiScores.getPitta())
                .kaphaScore(prakritiScores.getKapha())
                .prakriti(prakritiScores)
                .vikriti(vikritiScores)
                .agniState(agniState)
                .build();
    }

    private static class DoshaScores {
        int vata;
        int pitta;
        int kapha;
    }

    private DoshaScores calculateDoshaScores(List<String> answers) {
        double v = 0.0, p = 0.0, k = 0.0;
        for (String ans : answers) {
            if ("A".equalsIgnoreCase(ans)) {
                v += 1.0;
            } else if ("B".equalsIgnoreCase(ans)) {
                p += 1.0;
            } else if ("C".equalsIgnoreCase(ans)) {
                k += 1.0;
            } else if ("D".equalsIgnoreCase(ans)) {
                v += 0.33;
                p += 0.33;
                k += 0.33;
            }
        }
        double total = v + p + k;
        if (total == 0) {
            total = 1.0;
        }

        DoshaScores scores = new DoshaScores();
        scores.vata = (int) Math.round((v / total) * 100);
        scores.pitta = (int) Math.round((p / total) * 100);
        scores.kapha = (int) Math.round((k / total) * 100);

        // Adjust rounding errors so sum is exactly 100
        int sum = scores.vata + scores.pitta + scores.kapha;
        if (sum != 100) {
            int diff = 100 - sum;
            scores.kapha += diff;
        }
        return scores;
    }

    private String evaluateAgniState(List<String> answers) {
        Map<String, Integer> counts = new HashMap<>();
        counts.put("vishamagni", 0);
        counts.put("tikshnagni", 0);
        counts.put("mandagni", 0);
        counts.put("samagni", 0);

        // Helper maps each index/option combo to an Agni type
        for (int i = 0; i < answers.size(); i++) {
            String ans = answers.get(i).toUpperCase();
            if ("A".equals(ans)) {
                counts.put("vishamagni", counts.get("vishamagni") + 1);
            } else if ("B".equals(ans)) {
                counts.put("tikshnagni", counts.get("tikshnagni") + 1);
            } else if ("C".equals(ans)) {
                counts.put("mandagni", counts.get("mandagni") + 1);
            } else if ("D".equals(ans)) {
                counts.put("samagni", counts.get("samagni") + 1);
            }
        }

        String dominant = "samagni";
        int max = -1;
        for (Map.Entry<String, Integer> entry : counts.entrySet()) {
            if (entry.getValue() > max) {
                max = entry.getValue();
                dominant = entry.getKey();
            }
        }
        return dominant;
    }

    private void parseClinicalAnswers(List<String> answers, ClinicalConstraints constraints) {
        // Q1: Diagnosed conditions: A=diabetes, B=thyroid, C=blood_pressure, D=none
        String q1 = answers.get(0).toUpperCase();
        if ("A".equals(q1)) constraints.setMedicalConditions("Diabetes");
        else if ("B".equals(q1)) constraints.setMedicalConditions("Thyroid Imbalance");
        else if ("C".equals(q1)) constraints.setMedicalConditions("Blood Pressure Issues");
        else constraints.setMedicalConditions("");

        // Q2: Food allergies: A=nuts, B=dairy, C=gluten, D=none
        String q2 = answers.get(1).toUpperCase();
        if ("A".equals(q2)) constraints.setAllergies("Nuts,Peanuts");
        else if ("B".equals(q2)) constraints.setAllergies("Dairy");
        else if ("C".equals(q2)) constraints.setAllergies("Gluten");
        else constraints.setAllergies("");

        // Q3: Intolerances: A=lactose, B=gluten, C=fructose, D=none
        String q3 = answers.get(2).toUpperCase();
        if ("A".equals(q3)) constraints.setFoodIntolerances("Lactose");
        else if ("B".equals(q3)) constraints.setFoodIntolerances("Gluten");
        else if ("C".equals(q3)) constraints.setFoodIntolerances("Fructose");
        else constraints.setFoodIntolerances("");

        // Q4: Recovery: A=surgery, B=illness, C=medication, D=none
        String q4 = answers.get(3).toUpperCase();
        if ("A".equals(q4)) constraints.setRecentHealthEvents("Recent Surgery");
        else if ("B".equals(q4)) constraints.setRecentHealthEvents("Recent Illness");
        else if ("C".equals(q4)) constraints.setRecentHealthEvents("Active Medication");
        else constraints.setRecentHealthEvents("");
    }
}
