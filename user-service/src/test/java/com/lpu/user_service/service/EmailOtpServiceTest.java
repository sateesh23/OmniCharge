package com.lpu.user_service.service;

import com.lpu.user_service.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmailOtpServiceTest {

    @Mock private JavaMailSender mailSender;

    private EmailOtpService emailOtpService;
    private User user;

    @BeforeEach
    void setUp() {
        emailOtpService = new EmailOtpService(mailSender);
        ReflectionTestUtils.setField(emailOtpService, "mailUsername", "noreply@omnicharge.com");
        ReflectionTestUtils.setField(emailOtpService, "activeProfile", "prod");

        user = new User();
        user.setEmail("person@gmail.com");
        user.setOtpCode("654321");
    }

    @Test
    void sendAccountVerificationOtpBuildsExpectedMail() {
        emailOtpService.sendAccountVerificationOtp(user);

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(captor.capture());
        assertEquals("person@gmail.com", captor.getValue().getTo()[0]);
        assertTrue(captor.getValue().getSubject().contains("Verify"));
        assertTrue(captor.getValue().getText().contains("654321"));
    }

    @Test
    void sendLoginOtpSkipsWhenSmtpUsernameMissing() {
        ReflectionTestUtils.setField(emailOtpService, "mailUsername", "");

        emailOtpService.sendLoginOtp(user, "111222");

        verifyNoInteractions(mailSender);
    }

    @Test
    void sendLoginOtpSwallowsMailSenderFailure() {
        doThrow(new RuntimeException("smtp down")).when(mailSender).send(any(SimpleMailMessage.class));

        assertDoesNotThrow(() -> emailOtpService.sendLoginOtp(user, "111222"));
    }

    @Test
    void shouldExposeOtpInResponseDependsOnProfileAndSmtpConfig() {
        assertFalse(emailOtpService.shouldExposeOtpInResponse());

        ReflectionTestUtils.setField(emailOtpService, "activeProfile", "dev");
        assertTrue(emailOtpService.shouldExposeOtpInResponse());

        ReflectionTestUtils.setField(emailOtpService, "activeProfile", "prod");
        ReflectionTestUtils.setField(emailOtpService, "mailUsername", "");
        assertTrue(emailOtpService.shouldExposeOtpInResponse());
    }
}
