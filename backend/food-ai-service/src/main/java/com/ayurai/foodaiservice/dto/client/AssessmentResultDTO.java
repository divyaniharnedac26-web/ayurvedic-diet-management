package com.ayurai.foodaiservice.dto.client;

import lombok.Data;

@Data
public class AssessmentResultDTO {
    private String season;
    private Integer vataScore;
    private Integer pittaScore;
    private Integer kaphaScore;
    private DoshaScoresDTO prakriti;
    private DoshaScoresDTO vikriti;
    private String agniState;
}
