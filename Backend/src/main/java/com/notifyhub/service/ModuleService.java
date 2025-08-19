package com.notifyhub.service;

import com.notifyhub.entity.Collaborator;
import com.notifyhub.entity.Module;
import com.notifyhub.repository.CollaboratorRepository;
import com.notifyhub.repository.ModuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional
public class ModuleService {

    private final ModuleRepository moduleRepository;
    private final CollaboratorRepository collaboratorRepository;

    public List<Module> getAllModules() {
        return moduleRepository.findAll();
    }

    public Optional<Module> getModuleById(Long id) {
        return moduleRepository.findById(id);
    }

    public List<Module> searchModules(String name) {
        return moduleRepository.findByNameContainingIgnoreCase(name);
    }

    public List<Module> getModulesByCollaborator(Long collaboratorId) {
        return moduleRepository.findByCollaboratorId(collaboratorId);
    }

    @Transactional
    public Module createModule(Module module, Set<Long> collaboratorIds) {
        System.out.println("=== SERVICE: DÉBUT CRÉATION ===");
        System.out.println("Module à sauvegarder: " + module);
        System.out.println("ID avant sauvegarde: " + module.getId());
        
        Module savedModule = moduleRepository.save(module);
        System.out.println("Module sauvegardé: " + savedModule);
        System.out.println("ID après sauvegarde: " + savedModule.getId());
        
        if (collaboratorIds != null && !collaboratorIds.isEmpty()) {
            System.out.println("Collaborateurs à ajouter: " + collaboratorIds);
            List<Collaborator> collaborators = collaboratorRepository.findAllById(collaboratorIds);
            for (Collaborator collaborator : collaborators) {
                savedModule.addCollaborator(collaborator);
            }
            savedModule = moduleRepository.save(savedModule);
            System.out.println("Module avec collaborateurs: " + savedModule);
        }
        
        // Forcer le flush pour s'assurer que la transaction est persistée
        moduleRepository.flush();
        System.out.println("=== SERVICE: FIN CRÉATION ===");
        return savedModule;
    }

    public Module updateModule(Long id, Module moduleDetails, Set<Long> collaboratorIds) {
        Module module = moduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Module not found with id: " + id));

        module.setName(moduleDetails.getName());
        module.setDescription(moduleDetails.getDescription());
        module.setColor(moduleDetails.getColor());
        module.setIcon(moduleDetails.getIcon());

        // Update collaborator associations
        // First, remove all current collaborators
        module.getCollaborators().clear();
        
        // Then add new collaborators
        if (collaboratorIds != null) {
            List<Collaborator> collaborators = collaboratorRepository.findAllById(collaboratorIds);
            for (Collaborator collaborator : collaborators) {
                module.addCollaborator(collaborator);
            }
        }

        return moduleRepository.save(module);
    }

    public void deleteModule(Long id) {
        Module module = moduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Module not found with id: " + id));
        
        // Remove all collaborator associations
        module.getCollaborators().clear();
        moduleRepository.save(module);
        
        moduleRepository.delete(module);
    }
}