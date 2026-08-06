package com.ayurai.userservice.service;

import com.ayurai.userservice.dto.request.UserProfileDTO;
import com.ayurai.userservice.dto.response.UserProfileResponseDTO;

public interface UserProfileService {
    UserProfileResponseDTO getProfile(Long userId, String email);
    UserProfileResponseDTO updateProfile(Long userId, String email, UserProfileDTO updateDto);
    UserProfileResponseDTO getProfileByEmail(String email);
}
