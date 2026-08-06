package com.ayurai.userservice.dto.response;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssessmentResultDTO {
    private String season;
    private Integer vataScore;
    private Integer pittaScore;
    private Integer kaphaScore;
    private DoshaScoresDTO prakriti;
    private DoshaScoresDTO vikriti;
    private String agniState;
}
