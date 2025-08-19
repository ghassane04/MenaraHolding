package com.notifyhub.service;

import com.notifyhub.entity.Collaborator;
import com.notifyhub.entity.Module;
import com.notifyhub.repository.CollaboratorRepository;
import com.notifyhub.repository.ModuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class CollaboratorService {

    private final CollaboratorRepository collaboratorRepository;
    private final ModuleRepository moduleRepository;

    public List<Collaborator> getAllCollaborators() {
        return collaboratorRepository.findAll();
    }

    public List<Collaborator> getActiveCollaborators() {
        return collaboratorRepository.findByIsActiveTrue();
    }

    public Optional<Collaborator> getCollaboratorById(Long id) {
        return collaboratorRepository.findById(id);
    }

    public List<Collaborator> searchCollaborators(String query) {
        return collaboratorRepository.searchByNameOrEmail(query);
    }

    public List<Collaborator> getCollaboratorsByModule(Long moduleId) {
        return collaboratorRepository.findByModuleId(moduleId);
    }

    public Collaborator createCollaborator(Collaborator collaborator, Set<Long> moduleIds) {
        Collaborator savedCollaborator = collaboratorRepository.save(collaborator);
        
        if (moduleIds != null && !moduleIds.isEmpty()) {
            List<Module> modules = moduleRepository.findAllById(moduleIds);
            for (Module module : modules) {
                module.addCollaborator(savedCollaborator);
            }
            moduleRepository.saveAll(modules);
        }
        
        return savedCollaborator;
    }

    public Collaborator updateCollaborator(Long id, Collaborator collaboratorDetails, Set<Long> moduleIds) {
        Collaborator collaborator = collaboratorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Collaborator not found with id: " + id));

        collaborator.setName(collaboratorDetails.getName());
        collaborator.setPrimaryEmail(collaboratorDetails.getPrimaryEmail());
        collaborator.setSecondaryEmail(collaboratorDetails.getSecondaryEmail());
        collaborator.setDepartment(collaboratorDetails.getDepartment());
        collaborator.setPhoneNumber(collaboratorDetails.getPhoneNumber());
        collaborator.setIsActive(collaboratorDetails.getIsActive());

        // Update module associations (avoid ConcurrentModificationException)
        Set<Module> currentModules = new HashSet<>(collaborator.getModules());
        for (Module module : currentModules) {
            module.removeCollaborator(collaborator);
        }
        
        // Then add to new modules
        if (moduleIds != null) {
            List<Module> modules = moduleRepository.findAllById(moduleIds);
            for (Module module : modules) {
                module.addCollaborator(collaborator);
            }
            moduleRepository.saveAll(modules);
        }

        return collaboratorRepository.save(collaborator);
    }

    public void deleteCollaborator(Long id) {
        Collaborator collaborator = collaboratorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Collaborator not found with id: " + id));
        
        // Remove from all modules (avoid ConcurrentModificationException)
        Set<Module> currentModules = new HashSet<>(collaborator.getModules());
        for (Module module : currentModules) {
            module.removeCollaborator(collaborator);
        }
        moduleRepository.saveAll(currentModules);
        
        collaboratorRepository.delete(collaborator);
    }
}