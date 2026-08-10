package com.example.product.dto;

import com.example.common.security.Role;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String username;
    private Role role;
}
