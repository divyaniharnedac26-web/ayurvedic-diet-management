package com.ayurai.userservice.dto.request;

import jakarta.validation.constraints.NotEmpty;
import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PrakritiSubmissionDTO {
    @NotEmpty(message = "Answers list cannot be empty")
    private List<String> answers;
}
