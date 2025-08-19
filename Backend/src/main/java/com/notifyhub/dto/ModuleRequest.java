package com.notifyhub.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.Set;

@Data
public class ModuleRequest {
    @NotBlank(message = "Name is required")
    private String name;
    
    private String description;
    private String color;
    private String icon;
    private Set<Long> collaboratorIds;
}