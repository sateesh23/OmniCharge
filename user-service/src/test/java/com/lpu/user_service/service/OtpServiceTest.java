package com.lpu.user_service.service;

import com.lpu.user_service.dto.AuthDtos;
import com.lpu.user_service.entity.OtpRecord;
import com.lpu.user_service.entity.User;
import com.lpu.user_service.repository.OtpRecordRepository;
import com.lpu.user_service.repository.UserRepository;
import com.lpu.user_service.security.JwtUtil;
import com.lpu.user_service.security.UserDetailsServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OtpServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private OtpRecordRepository otpRepository;
    @Mock private EmailOtpService emailOtpService;
    @Mock private JwtUtil jwtUtil;
    @Mock private UserDetailsServiceImpl userDetailsService;
    @Mock private UserDetails userDetails;

    private OtpService otpService;
    private User user;

    @BeforeEach
    void setUp() {
        otpService = new OtpService(userRepository, otpRepository, emailOtpService, jwtUtil, userDetailsService);
        ReflectionTestUtils.setField(otpService, "activeProfile", "dev");

        user = new User();
        user.setId(7L);
        user.setEmail("otp@gmail.com");
        user.setFullName("Otp User");
        user.setMobileNumber("9876543210");
        user.setRole(User.Role.ROLE_USER);
        user.setEnabled(true);
    }

    @Test
    void generateAndSendOtpSavesRecordAndSendsEmail() {
        when(userRepository.findByMobileNumber("9876543210")).thenReturn(Optional.of(user));
        when(otpRepository.save(any(OtpRecord.class))).thenAnswer(invocation -> invocation.getArgument(0));

        String message = otpService.generateAndSendOtp("9876543210");

        assertTrue(message.contains("Demo OTP:"));
        verify(otpRepository).save(argThat(record ->
                record.getMobileNumber().equals("9876543210") &&
                record.getOtp().matches("\\d{6}") &&
                !record.isVerified()));
        verify(emailOtpService).sendLoginOtp(eq(user), any(String.class));
    }

    @Test
    void generateAndSendOtpRejectsMissingOrDisabledUser() {
        when(userRepository.findByMobileNumber("0000000000")).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> otpService.generateAndSendOtp("0000000000"));

        user.setEnabled(false);
        when(userRepository.findByMobileNumber("9876543210")).thenReturn(Optional.of(user));
        assertThrows(RuntimeException.class, () -> otpService.generateAndSendOtp("9876543210"));
    }

    @Test
    void verifyOtpReturnsAuthResponseAndMarksRecordVerified() {
        OtpRecord record = OtpRecord.builder()
                .mobileNumber("9876543210")
                .otp("123456")
                .createdAt(LocalDateTime.now())
                .expiresAt(LocalDateTime.now().plusMinutes(5))
                .verified(false)
                .build();

        when(userRepository.findByMobileNumber("9876543210")).thenReturn(Optional.of(user));
        when(otpRepository.findFirstByMobileNumberOrderByCreatedAtDesc("9876543210")).thenReturn(Optional.of(record));
        when(userDetailsService.loadUserByUsername("otp@gmail.com")).thenReturn(userDetails);
        when(jwtUtil.generateToken(userDetails)).thenReturn("jwt-token");

        AuthDtos.AuthResponse response = otpService.verifyOtp("9876543210", "123456");

        assertEquals("jwt-token", response.getToken());
        assertTrue(record.isVerified());
        verify(otpRepository).save(record);
    }

    @Test
    void verifyOtpRejectsInvalidStates() {
        when(userRepository.findByMobileNumber("9876543210")).thenReturn(Optional.of(user));

        OtpRecord verified = OtpRecord.builder().mobileNumber("9876543210").otp("123456")
                .createdAt(LocalDateTime.now()).expiresAt(LocalDateTime.now().plusMinutes(5)).verified(true).build();
        when(otpRepository.findFirstByMobileNumberOrderByCreatedAtDesc("9876543210")).thenReturn(Optional.of(verified));
        assertThrows(RuntimeException.class, () -> otpService.verifyOtp("9876543210", "123456"));

        OtpRecord expired = OtpRecord.builder().mobileNumber("9876543210").otp("123456")
                .createdAt(LocalDateTime.now().minusMinutes(10)).expiresAt(LocalDateTime.now().minusMinutes(1)).verified(false).build();
        when(otpRepository.findFirstByMobileNumberOrderByCreatedAtDesc("9876543210")).thenReturn(Optional.of(expired));
        assertThrows(RuntimeException.class, () -> otpService.verifyOtp("9876543210", "123456"));

        OtpRecord current = OtpRecord.builder().mobileNumber("9876543210").otp("123456")
                .createdAt(LocalDateTime.now()).expiresAt(LocalDateTime.now().plusMinutes(5)).verified(false).build();
        when(otpRepository.findFirstByMobileNumberOrderByCreatedAtDesc("9876543210")).thenReturn(Optional.of(current));
        assertThrows(RuntimeException.class, () -> otpService.verifyOtp("9876543210", "654321"));
    }
}
