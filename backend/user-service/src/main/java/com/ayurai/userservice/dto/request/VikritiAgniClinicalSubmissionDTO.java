package com.ayurai.userservice.dto.request;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VikritiAgniClinicalSubmissionDTO {
    private List<String> vikritiAnswers;
    private List<String> agniAnswers;
    private List<String> clinicalAnswers;
    private boolean prescriptionUploaded;
    private String prescriptionFileUrl;
}
