package com.notifyhub.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "notifications")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Notification {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Title is required")
    @Column(nullable = false)
    private String title;
    
    @NotBlank(message = "Content is required")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "module_id")
    private Module module;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false)
    private TargetType targetType = TargetType.ALL;
    
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "notification_target_collaborators",
        joinColumns = @JoinColumn(name = "notification_id"),
        inverseJoinColumns = @JoinColumn(name = "collaborator_id")
    )
    @Builder.Default
    private Set<Collaborator> targetCollaborators = new HashSet<>();
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "single_collaborator_id")
    private Collaborator singleCollaborator;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "email_type", nullable = false)
    private EmailType emailType = EmailType.PRIMARY;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Frequency frequency = Frequency.ONCE;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.DRAFT;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority = Priority.MEDIUM;
    
    @Builder.Default
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "last_sent")
    private LocalDateTime lastSent;
    
    @Column(name = "next_send")
    private LocalDateTime nextSend;
    
    @Builder.Default
    @Column(name = "sent_count")
    private Integer sentCount = 0;

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    public enum TargetType {
        ALL, SPECIFIC, SINGLE
    }
    
    public enum EmailType {
        PRIMARY, SECONDARY
    }
    
    public enum Frequency {
        ONCE, DAILY, WEEKLY, MONTHLY
    }
    
    public enum Status {
        DRAFT, ACTIVE, PAUSED, COMPLETED
    }
    
    public enum Priority {
        LOW, MEDIUM, HIGH
    }
}