package com.ayurai.foodaiservice.dto.response;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MenuItemResponse {
    private Long id;
    private String title;
    private String image;
    private String diet;
}
