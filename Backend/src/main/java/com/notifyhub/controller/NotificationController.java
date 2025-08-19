package com.notifyhub.controller;

import com.notifyhub.dto.NotificationRequest;
import com.notifyhub.entity.Notification;
import com.notifyhub.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ADMIN')")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<Notification>> getAllNotifications() {
        return ResponseEntity.ok(notificationService.getAllNotifications());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Notification> getNotificationById(@PathVariable Long id) {
        return notificationService.getNotificationById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Notification>> getNotificationsByStatus(@PathVariable Notification.Status status) {
        return ResponseEntity.ok(notificationService.getNotificationsByStatus(status));
    }

    @GetMapping("/module/{moduleId}")
    public ResponseEntity<List<Notification>> getNotificationsByModule(@PathVariable Long moduleId) {
        return ResponseEntity.ok(notificationService.getNotificationsByModule(moduleId));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Notification>> searchNotifications(@RequestParam String query) {
        return ResponseEntity.ok(notificationService.searchNotifications(query));
    }

    @PostMapping
    public ResponseEntity<Notification> createNotification(@Valid @RequestBody NotificationRequest request) {
        Notification notification = Notification.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .targetType(request.getTargetType())
                .emailType(request.getEmailType())
                .frequency(request.getFrequency())
                .priority(request.getPriority())
                .status(request.getStatus() != null ? request.getStatus() : Notification.Status.DRAFT)
                .build();

        Notification created = notificationService.createNotification(
            notification, 
            request.getModuleId(), 
            request.getTargetCollaborators(), 
            request.getSingleCollaborator()
        );
        // Envoi immédiat si demandé
        if (Boolean.TRUE.equals(request.getSendNow())) {
            notificationService.sendNotification(created.getId());
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Notification> updateNotification(
            @PathVariable Long id,
            @RequestBody NotificationRequest request) {
        
        Notification notification = Notification.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .targetType(request.getTargetType())
                .emailType(request.getEmailType())
                .frequency(request.getFrequency())
                .priority(request.getPriority())
                .status(request.getStatus() != null ? request.getStatus() : Notification.Status.ACTIVE)
                .build();

        Notification updated = notificationService.updateNotification(
            id, 
            notification, 
            request.getModuleId(), 
            request.getTargetCollaborators(), 
            request.getSingleCollaborator()
        );
        if (Boolean.TRUE.equals(request.getSendNow())) {
            notificationService.sendNotification(updated.getId());
        }

        return ResponseEntity.ok(updated);
    }

    @PostMapping("/{id}/send")
    public ResponseEntity<Void> sendNotification(@PathVariable Long id) {
        notificationService.sendNotification(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Notification> updateNotificationStatus(
            @PathVariable Long id, 
            @RequestParam Notification.Status status) {
        
        return notificationService.getNotificationById(id)
                .map(notification -> {
                    notification.setStatus(status);
                    return ResponseEntity.ok(notificationService.updateNotification(id, notification, null, null, null));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNotification(@PathVariable Long id) {
        return notificationService.getNotificationById(id)
                .map(n -> {
                    if (n.getStatus() == Notification.Status.COMPLETED) {
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
                    }
                    notificationService.deleteNotification(id);
                    return ResponseEntity.noContent().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}