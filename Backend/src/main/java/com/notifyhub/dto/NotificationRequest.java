package com.notifyhub.dto;

import com.notifyhub.entity.Notification;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.Set;

@Data
public class NotificationRequest {
    @NotBlank(message = "Title is required")
    private String title;
    
    @NotBlank(message = "Content is required")
    private String content;
    
    private Long moduleId;
    
    @NotNull(message = "Target type is required")
    private Notification.TargetType targetType;
    
    private Set<Long> targetCollaborators;
    private Long singleCollaborator;
    
    @NotNull(message = "Email type is required")
    private Notification.EmailType emailType;
    
    @NotNull(message = "Frequency is required")
    private Notification.Frequency frequency;
    
    @NotNull(message = "Priority is required")
    private Notification.Priority priority;

    // Nouveau: statut explicite (optionnel)
    private Notification.Status status;

    // Nouveau: envoyer immédiatement (optionnel)
    private Boolean sendNow;
}