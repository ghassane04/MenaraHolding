package com.notifyhub.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "modules")
@Getter
@Setter
@ToString(exclude = {"collaborators"})
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Module {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;
    
    @NotBlank(message = "Name is required")
    @Column(nullable = false)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    @Builder.Default
    private String description = "";
    
    @Builder.Default
    private String color = "#3B82F6";
    
    @Builder.Default
    private String icon = "layers";
    
    @Builder.Default
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Builder.Default
    @Column(name = "is_active")
    private Boolean isActive = true;

    @ManyToMany(fetch = FetchType.LAZY, cascade = {CascadeType.PERSIST, CascadeType.MERGE})
    @JoinTable(
        name = "module_collaborators",
        joinColumns = @JoinColumn(name = "module_id"),
        inverseJoinColumns = @JoinColumn(name = "collaborator_id")
    )
    @JsonIgnoreProperties("modules")
    @Builder.Default
    private Set<Collaborator> collaborators = new HashSet<>();

    @PrePersist
    public void prePersist() {
        // Renseigne automatiquement les dates à la création
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        // Met à jour la date de mise à jour à chaque modification
        updatedAt = LocalDateTime.now();
    }
    
    public void addCollaborator(Collaborator collaborator) {
        this.collaborators.add(collaborator);
        collaborator.getModules().add(this);
    }
    
    public void removeCollaborator(Collaborator collaborator) {
        this.collaborators.remove(collaborator);
        collaborator.getModules().remove(this);
    }
}