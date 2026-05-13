package com.lpu.payment_service.service;

import com.lpu.payment_service.config.RabbitMQConfig;
import com.lpu.payment_service.dto.PaymentDtos;
import com.lpu.payment_service.entity.Payment;
import com.lpu.payment_service.messaging.NotificationEvent;
import com.lpu.payment_service.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final RabbitTemplate rabbitTemplate;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${spring.profiles.active:dev}")
    private String activeProfile;

    /**
     * Step 1: Initiate payment - creates PENDING payment and generates 6-digit OTP.
     * OTP is sent to the user's registered email via RabbitMQ notification.
     * User must call /verify-otp with the OTP to complete payment.
     */
    public PaymentDtos.OtpResponse initiatePayment(PaymentDtos.PaymentRequest req) {
        log.info("Initiating payment for recharge: {} method: {}", req.getRechargeId(), req.getPaymentMethod());

        if (paymentRepository.findByRechargeId(req.getRechargeId()).isPresent()) {
            throw new RuntimeException("Payment already exists for recharge id: " + req.getRechargeId());
        }

        Payment payment = new Payment();
        payment.setUserId(req.getUserId());
        payment.setRechargeId(req.getRechargeId());
        payment.setAmount(req.getAmount());
        payment.setMobileNumber(req.getMobileNumber());
        payment.setEmail(req.getEmail());
        payment.setPaymentDetails(req.getPaymentDetails());
        payment.setTransactionId("TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase());

        try {
            payment.setPaymentMethod(Payment.PaymentMethod.valueOf(req.getPaymentMethod()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid payment method. Allowed: UPI, CREDIT_CARD, DEBIT_CARD, WALLET");
        }

        String otp = generateOtp();
        payment.setOtp(otp);
        payment.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
        payment.setStatus(Payment.PaymentStatus.PENDING);

        Payment saved = paymentRepository.save(payment);
        log.info("Payment initiated. TxnId: {} OTP generated for mobile: {}", saved.getTransactionId(), req.getMobileNumber());

        String recipientEmail = req.getEmail();
        sendOtpNotification(req.getUserId(), req.getMobileNumber(), recipientEmail, otp, saved.getTransactionId(), req.getPaymentMethod());

        return new PaymentDtos.OtpResponse(
                saved.getId(),
                saved.getTransactionId(),
                buildOtpMessage(req.getMobileNumber(), recipientEmail, otp),
                recipientEmail != null && !recipientEmail.isBlank()
                        ? maskEmail(recipientEmail)
                        : formatMobileWithCountryCode(req.getMobileNumber())
        );
    }

    /**
     * Step 2: Verify OTP and complete payment.
     * If OTP matches and is not expired, payment status changes to SUCCESS.
     * A success notification is sent via RabbitMQ.
     */
    public PaymentDtos.PaymentResponse verifyOtpAndCompletePayment(PaymentDtos.OtpVerifyRequest req) {
        Payment payment = paymentRepository.findById(req.getPaymentId())
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + req.getPaymentId()));

        if (payment.getStatus() != Payment.PaymentStatus.PENDING) {
            throw new RuntimeException("Payment is not in PENDING state. Current status: " + payment.getStatus());
        }

        if (payment.getOtpExpiry() != null && LocalDateTime.now().isAfter(payment.getOtpExpiry())) {
            payment.setStatus(Payment.PaymentStatus.FAILED);
            payment.setFailureReason("OTP expired");
            paymentRepository.save(payment);
            throw new RuntimeException("OTP has expired. Please initiate a new payment.");
        }

        if (!payment.getOtp().equals(req.getOtp())) {
            throw new RuntimeException("Invalid OTP. Please check and try again.");
        }

        payment.setStatus(Payment.PaymentStatus.SUCCESS);
        payment.setOtp(null);
        payment.setOtpExpiry(null);
        Payment completed = paymentRepository.save(payment);
        log.info("Payment completed successfully. TxnId: {}", completed.getTransactionId());

        return mapToResponse(completed);
    }

    public PaymentDtos.PaymentResponse getById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));
        return mapToResponse(payment);
    }

    public com.lpu.payment_service.dto.PaginatedResponse<PaymentDtos.PaymentResponse> getByUser(Long userId, int page, int size, String sortBy, String dir) {
        org.springframework.data.domain.Sort sort = dir.equalsIgnoreCase("desc") ? 
            org.springframework.data.domain.Sort.by(sortBy).descending() : org.springframework.data.domain.Sort.by(sortBy).ascending();
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, sort);
        org.springframework.data.domain.Page<Payment> paymentPage = paymentRepository.findByUserId(userId, pageable);
        List<PaymentDtos.PaymentResponse> content = paymentPage.getContent().stream()
                .map(this::mapToResponse).collect(Collectors.toList());
        return new com.lpu.payment_service.dto.PaginatedResponse<>(content, paymentPage.getNumber(), paymentPage.getSize(),
                paymentPage.getTotalElements(), paymentPage.getTotalPages(), paymentPage.isLast());
    }

    public PaymentDtos.PaymentResponse getByTransactionId(String txnId) {
        Payment payment = paymentRepository.findByTransactionId(txnId)
                .orElseThrow(() -> new RuntimeException("Payment not found with txnId: " + txnId));
        return mapToResponse(payment);
    }

    public PaymentDtos.PaymentResponse getByRechargeId(Long rechargeId) {
        Payment payment = paymentRepository.findByRechargeId(rechargeId)
                .orElseThrow(() -> new RuntimeException("Payment not found for recharge id: " + rechargeId));
        return mapToResponse(payment);
    }

    public com.lpu.payment_service.dto.PaginatedResponse<PaymentDtos.PaymentResponse> getByStatus(String status, int page, int size, String sortBy, String dir) {
        Payment.PaymentStatus paymentStatus;
        try {
            paymentStatus = Payment.PaymentStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status. Allowed: PENDING, SUCCESS, FAILED, REFUNDED");
        }
        org.springframework.data.domain.Sort sort = dir.equalsIgnoreCase("desc") ? 
            org.springframework.data.domain.Sort.by(sortBy).descending() : org.springframework.data.domain.Sort.by(sortBy).ascending();
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, sort);
        org.springframework.data.domain.Page<Payment> paymentPage = paymentRepository.findByStatus(paymentStatus, pageable);
        List<PaymentDtos.PaymentResponse> content = paymentPage.getContent().stream()
                .map(this::mapToResponse).collect(Collectors.toList());
        return new com.lpu.payment_service.dto.PaginatedResponse<>(content, paymentPage.getNumber(), paymentPage.getSize(),
                paymentPage.getTotalElements(), paymentPage.getTotalPages(), paymentPage.isLast());
    }

    public com.lpu.payment_service.dto.PaginatedResponse<PaymentDtos.PaymentResponse> getByMethod(String method, int page, int size, String sortBy, String dir) {
        Payment.PaymentMethod paymentMethod;
        try {
            paymentMethod = Payment.PaymentMethod.valueOf(method.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid method. Allowed: UPI, CREDIT_CARD, DEBIT_CARD, WALLET");
        }
        org.springframework.data.domain.Sort sort = dir.equalsIgnoreCase("desc") ? 
            org.springframework.data.domain.Sort.by(sortBy).descending() : org.springframework.data.domain.Sort.by(sortBy).ascending();
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, sort);
        org.springframework.data.domain.Page<Payment> paymentPage = paymentRepository.findByPaymentMethod(paymentMethod, pageable);
        List<PaymentDtos.PaymentResponse> content = paymentPage.getContent().stream()
                .map(this::mapToResponse).collect(Collectors.toList());
        return new com.lpu.payment_service.dto.PaginatedResponse<>(content, paymentPage.getNumber(), paymentPage.getSize(),
                paymentPage.getTotalElements(), paymentPage.getTotalPages(), paymentPage.isLast());
    }

    public com.lpu.payment_service.dto.PaginatedResponse<PaymentDtos.PaymentResponse> getAll(int page, int size, String sortBy, String dir) {
        org.springframework.data.domain.Sort sort = dir.equalsIgnoreCase("desc") ? 
            org.springframework.data.domain.Sort.by(sortBy).descending() : org.springframework.data.domain.Sort.by(sortBy).ascending();
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, sort);
        org.springframework.data.domain.Page<Payment> paymentPage = paymentRepository.findAll(pageable);
        List<PaymentDtos.PaymentResponse> content = paymentPage.getContent().stream()
                .map(this::mapToResponse).collect(Collectors.toList());
        return new com.lpu.payment_service.dto.PaginatedResponse<>(content, paymentPage.getNumber(), paymentPage.getSize(),
                paymentPage.getTotalElements(), paymentPage.getTotalPages(), paymentPage.isLast());
    }

    public String deletePayment(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found with id: " + id));
        paymentRepository.delete(payment);
        log.info("Payment deleted. Id: {}", id);
        return "Payment deleted successfully";
    }

    public PaymentDtos.RevenueResponse getRevenueStats() {
        long total = paymentRepository.count();
        double revenue = paymentRepository.sumRevenueBySuccessStatus();
        long success = paymentRepository.countByStatus(Payment.PaymentStatus.SUCCESS);
        long failed = paymentRepository.countByStatus(Payment.PaymentStatus.FAILED);
        long pending = paymentRepository.countByStatus(Payment.PaymentStatus.PENDING);
        return new PaymentDtos.RevenueResponse(total, revenue, success, failed, pending);
    }

    public long getCount() {
        return paymentRepository.count();
    }

    private String generateOtp() {
        int otp = 100000 + secureRandom.nextInt(900000);
        return String.valueOf(otp);
    }

    private String buildOtpMessage(String mobileNumber, String email, String otp) {
        String message = email != null && !email.isBlank()
                ? "OTP sent to the email registered."
                : "OTP sent to the mobile number registered.";

        if (!"prod".equalsIgnoreCase(activeProfile)) {
            return message + " Demo OTP: " + otp;
        }

        return message;
    }

    private String formatMobileWithCountryCode(String mobile) {
        // Assumes India as default country code (+91)
        // Format: +91 XXXXX XXXXX
        if (mobile == null || mobile.length() != 10) {
            return "+91 " + mobile;
        }
        return "+91 " + mobile.substring(0, 5) + " " + mobile.substring(5);
    }

    private void sendOtpNotification(Long userId, String mobile, String email, String otp, String txnId, String method) {
        try {
            String msg = String.format(
                    "OmniCharge: Your OTP for %s payment (TxnId: %s) is %s. Valid for 5 minutes. Do not share with anyone.",
                    method, txnId, otp);
            String type = email != null && !email.isBlank() ? "EMAIL" : "SMS";
            rabbitTemplate.convertAndSend(
                    RabbitMQConfig.NOTIFICATION_EXCHANGE,
                    RabbitMQConfig.NOTIFICATION_ROUTING_KEY,
                    new NotificationEvent(userId, mobile, msg, type, email, "OmniCharge Payment OTP"));
            log.info("OTP notification sent via RabbitMQ - Type: {} email: {} mobile: {}", type, email, mobile);
        } catch (Exception e) {
            log.warn("Failed to send OTP notification via RabbitMQ: {}", e.getMessage());
        }
    }

    private void sendSuccessNotification(Payment payment) {
        try {
            String subject = "OmniCharge: Recharge Successful";
            String msg = String.format(
                    "OmniCharge: Payment of Rs.%.0f via %s is successful. TxnId: %s. Thank you for using OmniCharge.",
                    payment.getAmount(), payment.getPaymentMethod().name(), payment.getTransactionId());
            String type = payment.getEmail() != null && !payment.getEmail().isBlank() ? "EMAIL" : "SMS";
            rabbitTemplate.convertAndSend(
                    RabbitMQConfig.NOTIFICATION_EXCHANGE,
                    RabbitMQConfig.NOTIFICATION_ROUTING_KEY,
                    new NotificationEvent(payment.getUserId(), payment.getMobileNumber(), msg, type, payment.getEmail(), subject));
            log.info("Payment success notification sent via RabbitMQ - Type: {}", type);
        } catch (Exception e) {
            log.warn("Failed to send success notification via RabbitMQ: {}", e.getMessage());
        }
    }



    private PaymentDtos.PaymentResponse mapToResponse(Payment p) {
        return new PaymentDtos.PaymentResponse(
                p.getId(), p.getTransactionId(), p.getUserId(), p.getRechargeId(),
                p.getAmount(), p.getMobileNumber(), p.getStatus().name(), p.getPaymentMethod().name(),
                p.getPaymentDetails(),
                p.getCreatedAt() != null ? p.getCreatedAt().toString() : "",
                p.getUpdatedAt() != null ? p.getUpdatedAt().toString() : "");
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
