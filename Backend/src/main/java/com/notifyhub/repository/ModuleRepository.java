package com.notifyhub.repository;

import com.notifyhub.entity.Module;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ModuleRepository extends JpaRepository<Module, Long> {
    
    @Query("SELECT m FROM Module m WHERE LOWER(m.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Module> findByNameContainingIgnoreCase(@Param("name") String name);
    
    @Query("SELECT m FROM Module m JOIN m.collaborators c WHERE c.id = :collaboratorId")
    List<Module> findByCollaboratorId(@Param("collaboratorId") Long collaboratorId);
}