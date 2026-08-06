package com.ayurai.userservice.dto.response;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DoshaScoresDTO {
    private Integer vata;
    private Integer pitta;
    private Integer kapha;
}
