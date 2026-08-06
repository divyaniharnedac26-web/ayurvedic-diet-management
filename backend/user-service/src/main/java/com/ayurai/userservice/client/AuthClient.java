package com.ayurai.userservice.client;

import com.ayurai.userservice.dto.response.AuthUserDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "auth-service", path = "/api/v1/auth")
public interface AuthClient {

    @GetMapping("/internal/user/{id}")
    ResponseEntity<AuthUserDTO> getInternalUserById(@PathVariable("id") Long id);

    @GetMapping("/internal/user/email/{email}")
    ResponseEntity<AuthUserDTO> getInternalUserByEmail(@PathVariable("email") String email);
}
