package com.notifyhub.service;

import com.notifyhub.entity.Collaborator;
import com.notifyhub.entity.Module;
import com.notifyhub.entity.Notification;
import com.notifyhub.entity.NotificationLog;
import com.notifyhub.repository.CollaboratorRepository;
import com.notifyhub.repository.ModuleRepository;
import com.notifyhub.repository.NotificationLogRepository;
import com.notifyhub.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final ModuleRepository moduleRepository;
    private final CollaboratorRepository collaboratorRepository;
    private final NotificationLogRepository notificationLogRepository;
    private final EmailService emailService;

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAllWithRelations();
    }

    public Optional<Notification> getNotificationById(Long id) {
        return notificationRepository.findById(id);
    }

    public List<Notification> getNotificationsByStatus(Notification.Status status) {
        return notificationRepository.findByStatus(status);
    }

    public List<Notification> getNotificationsByModule(Long moduleId) {
        return notificationRepository.findByModuleId(moduleId);
    }

    public List<Notification> searchNotifications(String query) {
        return notificationRepository.searchByTitleOrContent(query);
    }

    public Notification createNotification(Notification notification, Long moduleId, Set<Long> collaboratorIds, Long singleCollaboratorId) {
        if (moduleId != null) {
            Module module = moduleRepository.findById(moduleId)
                    .orElseThrow(() -> new RuntimeException("Module not found with id: " + moduleId));
            notification.setModule(module);
        }

        if (collaboratorIds != null && !collaboratorIds.isEmpty()) {
            List<Collaborator> collaborators = collaboratorRepository.findAllById(collaboratorIds);
            notification.setTargetCollaborators(new HashSet<>(collaborators));
        }

        if (singleCollaboratorId != null) {
            Collaborator singleCollaborator = collaboratorRepository.findById(singleCollaboratorId)
                    .orElseThrow(() -> new RuntimeException("Collaborator not found with id: " + singleCollaboratorId));
            notification.setSingleCollaborator(singleCollaborator);
        }

        // Set default content if empty
        if (notification.getContent() == null || notification.getContent().isBlank()) {
            notification.setContent("Notification générée par le système. Merci de ne pas répondre à ce message.");
        }

        // Set next send time for recurring notifications when ACTIVE
        if (notification.getFrequency() != Notification.Frequency.ONCE && notification.getStatus() == Notification.Status.ACTIVE) {
            notification.setNextSend(LocalDateTime.now());
        }

        return notificationRepository.save(notification);
    }

    public Notification updateNotification(Long id, Notification notificationDetails, Long moduleId, Set<Long> collaboratorIds, Long singleCollaboratorId) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));

        // Prevent updates when already completed/sent
        if (notification.getStatus() == Notification.Status.COMPLETED) {
            throw new RuntimeException("Cannot update a completed (sent) notification");
        }

        if (notificationDetails.getTitle() != null) {
            notification.setTitle(notificationDetails.getTitle());
        }
        if (notificationDetails.getContent() != null) {
            notification.setContent(notificationDetails.getContent());
        }
        if (notificationDetails.getTargetType() != null) {
            notification.setTargetType(notificationDetails.getTargetType());
        }
        if (notificationDetails.getEmailType() != null) {
            notification.setEmailType(notificationDetails.getEmailType());
        }
        if (notificationDetails.getFrequency() != null) {
            notification.setFrequency(notificationDetails.getFrequency());
        }
        if (notificationDetails.getStatus() != null) {
            notification.setStatus(notificationDetails.getStatus());
        }
        if (notificationDetails.getPriority() != null) {
            notification.setPriority(notificationDetails.getPriority());
        }

        if (moduleId != null) {
            Module module = moduleRepository.findById(moduleId)
                    .orElseThrow(() -> new RuntimeException("Module not found with id: " + moduleId));
            notification.setModule(module);
        } else {
            notification.setModule(null);
        }

        notification.getTargetCollaborators().clear();
        if (collaboratorIds != null && !collaboratorIds.isEmpty()) {
            List<Collaborator> collaborators = collaboratorRepository.findAllById(collaboratorIds);
            notification.setTargetCollaborators(new HashSet<>(collaborators));
        }

        if (singleCollaboratorId != null) {
            Collaborator singleCollaborator = collaboratorRepository.findById(singleCollaboratorId)
                    .orElseThrow(() -> new RuntimeException("Collaborator not found with id: " + singleCollaboratorId));
            notification.setSingleCollaborator(singleCollaborator);
        } else {
            notification.setSingleCollaborator(null);
        }

        // Update next send time for recurring notifications
        if (notification.getFrequency() != Notification.Frequency.ONCE && notification.getStatus() == Notification.Status.ACTIVE) {
            notification.setNextSend(LocalDateTime.now());
        }

        return notificationRepository.save(notification);
    }

    public void deleteNotification(Long id) {
        notificationRepository.deleteById(id);
    }

    public void sendNotification(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));

        List<Collaborator> recipients = getNotificationRecipients(notification);
        
        for (Collaborator recipient : recipients) {
            String emailAddress = getEmailAddress(recipient, notification.getEmailType());
            if (emailAddress != null && !emailAddress.isEmpty()) {
                try {
                    emailService.sendNotificationEmail(
                        emailAddress,
                        recipient.getName(),
                        notification.getTitle(),
                        notification.getContent()
                    );
                    
                    // Log successful send
                    NotificationLog log = NotificationLog.builder()
                            .notification(notification)
                            .recipientEmail(emailAddress)
                            .recipientName(recipient.getName())
                            .status(NotificationLog.Status.SENT)
                            .build();
                    notificationLogRepository.save(log);
                    
                } catch (Exception e) {
                    // Log failed send
                    NotificationLog log = NotificationLog.builder()
                            .notification(notification)
                            .recipientEmail(emailAddress)
                            .recipientName(recipient.getName())
                            .status(NotificationLog.Status.FAILED)
                            .errorMessage(e.getMessage())
                            .build();
                    notificationLogRepository.save(log);
                }
            }
        }

        // Update notification stats
        notification.setLastSent(LocalDateTime.now());
        notification.setSentCount(notification.getSentCount() + 1);

        if (notification.getFrequency() == Notification.Frequency.ONCE) {
            notification.setStatus(Notification.Status.COMPLETED);
        } else if (notification.getStatus() == Notification.Status.ACTIVE) {
            notification.setNextSend(calculateNextSendTime(notification.getFrequency()));
        }

        notificationRepository.save(notification);
    }

    @Scheduled(fixedRate = 60000) // Check every minute
    public void processScheduledNotifications() {
        List<Notification> scheduledNotifications = notificationRepository
                .findScheduledNotifications(Notification.Status.ACTIVE, LocalDateTime.now());

        for (Notification notification : scheduledNotifications) {
            sendNotification(notification.getId());
        }
    }

    private List<Collaborator> getNotificationRecipients(Notification notification) {
        switch (notification.getTargetType()) {
            case SINGLE:
                return List.of(notification.getSingleCollaborator());
            case SPECIFIC:
                return notification.getTargetCollaborators().stream()
                        .filter(Collaborator::getIsActive)
                        .toList();
            case ALL:
            default:
                if (notification.getModule() != null) {
                    return notification.getModule().getCollaborators().stream()
                            .filter(Collaborator::getIsActive)
                            .toList();
                }
                return List.of();
        }
    }

    private String getEmailAddress(Collaborator collaborator, Notification.EmailType emailType) {
        return emailType == Notification.EmailType.PRIMARY 
            ? collaborator.getPrimaryEmail() 
            : collaborator.getSecondaryEmail();
    }

    private LocalDateTime calculateNextSendTime(Notification.Frequency frequency) {
        LocalDateTime now = LocalDateTime.now();
        switch (frequency) {
            case DAILY:
                return now.plusDays(1);
            case WEEKLY:
                return now.plusWeeks(1);
            case MONTHLY:
                return now.plusMonths(1);
            default:
                return null;
        }
    }
}