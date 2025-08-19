package com.notifyhub.repository;

import com.notifyhub.entity.NotificationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationLogRepository extends JpaRepository<NotificationLog, Long> {
    
    List<NotificationLog> findByNotificationId(Long notificationId);
    
    @Query("SELECT COUNT(nl) FROM NotificationLog nl WHERE nl.notification.id = :notificationId AND nl.status = 'SENT'")
    Long countSentByNotificationId(@Param("notificationId") Long notificationId);
    
    @Query("SELECT nl FROM NotificationLog nl WHERE nl.sentAt BETWEEN :startDate AND :endDate")
    List<NotificationLog> findBySentAtBetween(@Param("startDate") LocalDateTime startDate, 
                                              @Param("endDate") LocalDateTime endDate);
}