package com.notifyhub.controller;

import com.notifyhub.dto.CollaboratorRequest;
import com.notifyhub.entity.Collaborator;
import com.notifyhub.service.CollaboratorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/collaborators")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ADMIN')")
public class CollaboratorController {
    @Autowired
    private CollaboratorService collaboratorService;

    @GetMapping
    public ResponseEntity<List<Collaborator>> getAllCollaborators() {
        return ResponseEntity.ok(collaboratorService.getAllCollaborators());
    }

    @GetMapping("/active")
    public ResponseEntity<List<Collaborator>> getActiveCollaborators() {
        return ResponseEntity.ok(collaboratorService.getActiveCollaborators());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Collaborator> getCollaboratorById(@PathVariable Long id) {
        return collaboratorService.getCollaboratorById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<List<Collaborator>> searchCollaborators(@RequestParam String query) {
        return ResponseEntity.ok(collaboratorService.searchCollaborators(query));
    }

    @GetMapping("/module/{moduleId}")
    public ResponseEntity<List<Collaborator>> getCollaboratorsByModule(@PathVariable Long moduleId) {
        return ResponseEntity.ok(collaboratorService.getCollaboratorsByModule(moduleId));
    }

    @PostMapping
    public ResponseEntity<Collaborator> createCollaborator(@Valid @RequestBody CollaboratorRequest request) {
        Collaborator collaborator = Collaborator.builder()
                .name(request.getName())
                .primaryEmail(request.getPrimaryEmail())
                .secondaryEmail(request.getSecondaryEmail())
                .department(request.getDepartment())
                .phoneNumber(request.getPhoneNumber())
                .isActive(request.getIsActive())
                .build();

        Collaborator created = collaboratorService.createCollaborator(collaborator, request.getModuleIds());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Collaborator> updateCollaborator(
            @PathVariable Long id, 
            @Valid @RequestBody CollaboratorRequest request) {
        
        Collaborator collaborator = Collaborator.builder()
                .name(request.getName())
                .primaryEmail(request.getPrimaryEmail())
                .secondaryEmail(request.getSecondaryEmail())
                .department(request.getDepartment())
                .phoneNumber(request.getPhoneNumber())
                .isActive(request.getIsActive())
                .build();

        Collaborator updated = collaboratorService.updateCollaborator(id, collaborator, request.getModuleIds());
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCollaborator(@PathVariable Long id) {
        collaboratorService.deleteCollaborator(id);
        return ResponseEntity.noContent().build();
    }
}