package com.notifyhub.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:noreply@notifyhub.com}")
    private String fromEmail;

    @Async
    public void sendNotificationEmail(String toEmail, String recipientName, String subject, String content) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(subject);
            
            String emailBody = String.format(
                "Bonjour %s,\n\n%s\n\n" +
                "Cordialement,\n" +
                "L'équipe NotifyHub",
                recipientName, content
            );
            
            message.setText(emailBody);
            
            // For demo purposes, we'll just log the email instead of actually sending
            log.info("Sending email to: {} with subject: {}", toEmail, subject);
            log.info("Email content: {}", emailBody);
            
            // Uncomment the line below to actually send emails
            // mailSender.send(message);
            
        } catch (Exception e) {
            log.error("Failed to send email to: " + toEmail, e);
            throw new RuntimeException("Failed to send email", e);
        }
    }
}