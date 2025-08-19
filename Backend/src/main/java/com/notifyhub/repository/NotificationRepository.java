package com.notifyhub.repository;

import com.notifyhub.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
    List<Notification> findByStatus(Notification.Status status);
    
    List<Notification> findByModuleId(Long moduleId);
    
    @Query("SELECT n FROM Notification n WHERE n.status = :status AND n.nextSend <= :currentTime")
    List<Notification> findScheduledNotifications(@Param("status") Notification.Status status, 
                                                   @Param("currentTime") LocalDateTime currentTime);
    
    @Query("SELECT n FROM Notification n WHERE " +
           "LOWER(n.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(n.content) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Notification> searchByTitleOrContent(@Param("query") String query);

    // Fetch relations to avoid LazyInitialization issues during JSON serialization
    @Query("SELECT DISTINCT n FROM Notification n " +
           "LEFT JOIN FETCH n.module m " +
           "LEFT JOIN FETCH n.targetCollaborators tc " +
           "LEFT JOIN FETCH n.singleCollaborator sc")
    List<Notification> findAllWithRelations();
}