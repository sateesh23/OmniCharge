package com.lpu.notification_service.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmailServiceTest {

    @Mock private JavaMailSender javaMailSender;

    private EmailService emailService;

    @BeforeEach
    void setUp() {
        emailService = new EmailService(javaMailSender);
    }

    @Test
    void sendEmailSendsValidMessage() {
        emailService.sendEmail("user@gmail.com", "Subject", "Body");

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(javaMailSender).send(captor.capture());
        assertEquals("user@gmail.com", captor.getValue().getTo()[0]);
        assertEquals("Subject", captor.getValue().getSubject());
        assertEquals("Body", captor.getValue().getText());
    }

    @Test
    void sendEmailSkipsInvalidAddresses() {
        emailService.sendEmail(null, "Subject", "Body");
        emailService.sendEmail(" ", "Subject", "Body");
        emailService.sendEmail("user@example.com", "Subject", "Body");
        emailService.sendEmail("anonymousUser", "Subject", "Body");

        verifyNoInteractions(javaMailSender);
    }

    @Test
    void sendEmailSwallowsMailSenderFailure() {
        doThrow(new RuntimeException("smtp down")).when(javaMailSender).send(any(SimpleMailMessage.class));

        assertDoesNotThrow(() -> emailService.sendEmail("user@gmail.com", "Subject", "Body"));
    }
}
