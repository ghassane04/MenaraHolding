package com.notifyhub.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.Set;

@Data
public class CollaboratorRequest {
    @NotBlank(message = "Name is required")
    private String name;
    
    @Email(message = "Primary email should be valid")
    @NotBlank(message = "Primary email is required")
    private String primaryEmail;
    
    @Email(message = "Secondary email should be valid")
    private String secondaryEmail;
    
    private String department;
    private String phoneNumber;
    private Boolean isActive = true;
    private Set<Long> moduleIds;
}