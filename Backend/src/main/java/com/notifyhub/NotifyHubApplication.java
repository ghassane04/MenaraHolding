package com.notifyhub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;

import com.notifyhub.entity.Collaborator;
import com.notifyhub.entity.User;
import com.notifyhub.repository.CollaboratorRepository;
import com.notifyhub.service.UserService;

@SpringBootApplication
@EnableAsync
@EnableScheduling
public class NotifyHubApplication {

    public static void main(String[] args) {
        SpringApplication.run(NotifyHubApplication.class, args);
    }
}