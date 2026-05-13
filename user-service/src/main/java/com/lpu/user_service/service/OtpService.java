package com.lpu.user_service.service;

import com.lpu.user_service.dto.AuthDtos;
import com.lpu.user_service.entity.OtpRecord;
import com.lpu.user_service.entity.User;
import com.lpu.user_service.repository.OtpRecordRepository;
import com.lpu.user_service.repository.UserRepository;
import com.lpu.user_service.security.JwtUtil;
import com.lpu.user_service.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.security.SecureRandom;

@Service
@Slf4j
@RequiredArgsConstructor
public class OtpService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final OtpRecordRepository otpRepository;
    private final EmailOtpService emailOtpService;
    private final JwtUtil jwtUtil;
    private final UserDetailsServiceImpl userDetailsService;

    @Value("${spring.profiles.active:dev}")
    private String activeProfile;

    public String generateAndSendOtp(String mobileNumber) {
        User user = userRepository.findByMobileNumber(mobileNumber)
                .orElseThrow(() -> new RuntimeException("Mobile number not registered in OmniCharge"));

        if (!user.isEnabled()) {
            throw new RuntimeException("Account is disabled");
        }

        String otp = String.format("%06d", SECURE_RANDOM.nextInt(999999));

        OtpRecord record = OtpRecord.builder()
                .mobileNumber(mobileNumber)
                .otp(otp)
                .createdAt(LocalDateTime.now())
                .expiresAt(LocalDateTime.now().plusMinutes(5))
                .verified(false)
                .build();
        otpRepository.save(record);

        emailOtpService.sendLoginOtp(user, otp);
        
        log.info("OTP generated for mobile: {}", mobileNumber);
        return buildDeliveryMessage(user, otp);
    }

    public AuthDtos.AuthResponse verifyOtp(String mobileNumber, String otp) {
        User user = userRepository.findByMobileNumber(mobileNumber)
                .orElseThrow(() -> new RuntimeException("Mobile number not found"));

        OtpRecord record = otpRepository.findFirstByMobileNumberOrderByCreatedAtDesc(mobileNumber)
                .orElseThrow(() -> new RuntimeException("No OTP found for this mobile number"));

        if (record.isVerified()) {
            throw new RuntimeException("OTP already verified");
        }
        if (record.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP expired");
        }
        if (!record.getOtp().equals(otp)) {
            throw new RuntimeException("Invalid OTP");
        }

        record.setVerified(true);
        otpRepository.save(record);

        String token = jwtUtil.generateToken(userDetailsService.loadUserByUsername(user.getEmail()));
        log.info("User {} logged in via OTP", user.getEmail());

        return new AuthDtos.AuthResponse(token, user.getId(), user.getEmail(), user.getFullName(),
                user.getRole().name(), "Login via OTP successful");
    }

    private String buildDeliveryMessage(User user, String otp) {
        String baseMessage = "OTP sent to the email registered with mobile number "
                + maskMobile(user.getMobileNumber()) + " (" + maskEmail(user.getEmail()) + ").";

        if (shouldExposeOtpInResponse()) {
            return baseMessage + " Demo OTP: " + otp;
        }

        return baseMessage + " Check your inbox and spam folder.";
    }

    private boolean shouldExposeOtpInResponse() {
        return !"prod".equalsIgnoreCase(activeProfile) || emailOtpService.shouldExposeOtpInResponse();
    }

    private String maskMobile(String mobileNumber) {
        return "******" + mobileNumber.substring(Math.max(0, mobileNumber.length() - 4));
    }

    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) {
            return "your email";
        }
        String[] parts = email.split("@", 2);
        String name = parts[0];
        String visible = name.length() <= 2 ? name.substring(0, 1) : name.substring(0, 2);
        return visible + "***@" + parts[1];
    }
}
