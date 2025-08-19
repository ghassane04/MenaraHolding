package com.notifyhub.controller;

import com.notifyhub.dto.ModuleRequest;
import com.notifyhub.entity.Module;
import com.notifyhub.service.ModuleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/modules")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ADMIN')")
public class ModuleController {

    private final ModuleService moduleService;

    @GetMapping
    public ResponseEntity<List<Module>> getAllModules() {
        return ResponseEntity.ok(moduleService.getAllModules());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Module> getModuleById(@PathVariable Long id) {
        return moduleService.getModuleById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<List<Module>> searchModules(@RequestParam String name) {
        return ResponseEntity.ok(moduleService.searchModules(name));
    }

    @GetMapping("/collaborator/{collaboratorId}")
    public ResponseEntity<List<Module>> getModulesByCollaborator(@PathVariable Long collaboratorId) {
        return ResponseEntity.ok(moduleService.getModulesByCollaborator(collaboratorId));
    }

    @PostMapping
    public ResponseEntity<Module> createModule(@Valid @RequestBody ModuleRequest request) {
        try {
            System.out.println("=== DÉBUT CRÉATION MODULE ===");
            System.out.println("Données reçues: " + request);
            
            Module module = Module.builder()
                    .id(null) // S'assurer que l'ID est null
                    .name(request.getName())
                    .description(request.getDescription() != null ? request.getDescription() : "")
                    .color(request.getColor() != null ? request.getColor() : "#3B82F6")
                    .icon(request.getIcon() != null ? request.getIcon() : "layers")
                    .build();

            System.out.println("Module construit: " + module);
            System.out.println("ID du module construit: " + module.getId());
            Module created = moduleService.createModule(module, request.getCollaboratorIds());
            System.out.println("Module créé: " + created);
            System.out.println("=== FIN CRÉATION MODULE ===");
            
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            System.err.println("Erreur lors de la création du module: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Module> updateModule(
            @PathVariable Long id, 
            @Valid @RequestBody ModuleRequest request) {
        
        try {
            Module module = Module.builder()
                    .name(request.getName())
                    .description(request.getDescription() != null ? request.getDescription() : "")
                    .color(request.getColor() != null ? request.getColor() : "#3B82F6")
                    .icon(request.getIcon() != null ? request.getIcon() : "layers")
                    .build();

            Module updated = moduleService.updateModule(id, module, request.getCollaboratorIds());
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            System.err.println("Erreur lors de la mise à jour du module: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(null);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteModule(@PathVariable Long id) {
        moduleService.deleteModule(id);
        return ResponseEntity.noContent().build();
    }

    // Endpoint de test pour vérifier la base de données
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testDatabase() {
        Map<String, Object> result = new HashMap<>();
        try {
            List<Module> modules = moduleService.getAllModules();
            result.put("success", true);
            result.put("count", modules.size());
            result.put("modules", modules);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(result);
        }
    }

    // Test d'insertion directe
    @PostMapping("/test-insert")
    public ResponseEntity<Map<String, Object>> testDirectInsert() {
        Map<String, Object> result = new HashMap<>();
        try {
            Module testModule = Module.builder()
                    .name("Test Module")
                    .description("Test Description")
                    .color("#FF0000")
                    .icon("test")
                    .build();
            
            Module saved = moduleService.createModule(testModule, null);
            result.put("success", true);
            result.put("module", saved);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(result);
        }
    }
}