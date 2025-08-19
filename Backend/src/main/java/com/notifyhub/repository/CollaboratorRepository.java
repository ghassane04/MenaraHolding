package com.notifyhub.repository;

import com.notifyhub.entity.Collaborator;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CollaboratorRepository extends JpaRepository<Collaborator, Long> {
    
    List<Collaborator> findByIsActiveTrue();
    
    Optional<Collaborator> findByPrimaryEmail(String primaryEmail);
    
    @Query("SELECT c FROM Collaborator c WHERE " +
           "LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(c.primaryEmail) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(c.secondaryEmail) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Collaborator> searchByNameOrEmail(@Param("query") String query);
    
    @Query("SELECT c FROM Collaborator c JOIN c.modules m WHERE m.id = :moduleId")
    List<Collaborator> findByModuleId(@Param("moduleId") Long moduleId);
}