package com.lpu.payment_service.service;

import com.lpu.payment_service.dto.PaymentDtos;
import com.lpu.payment_service.entity.Payment;
import com.lpu.payment_service.repository.PaymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.amqp.rabbit.core.RabbitTemplate;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private RabbitTemplate rabbitTemplate;

    @InjectMocks
    private PaymentService paymentService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testInitiatePayment() {
        PaymentDtos.PaymentRequest req = new PaymentDtos.PaymentRequest();
        req.setUserId(1L);
        req.setRechargeId(1L);
        req.setAmount(100.0);
        req.setMobileNumber("1234567890");
        req.setPaymentMethod("UPI");
        req.setEmail("test@test.com");

        when(paymentRepository.findByRechargeId(1L)).thenReturn(Optional.empty());
        when(paymentRepository.save(any())).thenAnswer(i -> i.getArguments()[0]);

        PaymentDtos.OtpResponse resp = paymentService.initiatePayment(req);

        assertNotNull(resp);
        assertEquals("test@test.com", req.getEmail());
        verify(paymentRepository, times(1)).save(any());
        verify(rabbitTemplate, times(1)).convertAndSend(anyString(), anyString(), any());
    }

    @Test
    void testVerifyOtpSuccess() {
        Payment p = new Payment();
        p.setId(1L);
        p.setStatus(Payment.PaymentStatus.PENDING);
        p.setOtp("123456");
        p.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
        p.setAmount(100.0);
        p.setPaymentMethod(Payment.PaymentMethod.UPI);
        p.setTransactionId("TXN1");

        when(paymentRepository.findById(1L)).thenReturn(Optional.of(p));
        when(paymentRepository.save(any())).thenReturn(p);

        PaymentDtos.OtpVerifyRequest req = new PaymentDtos.OtpVerifyRequest(1L, "123456");
        PaymentDtos.PaymentResponse resp = paymentService.verifyOtpAndCompletePayment(req);

        assertEquals("SUCCESS", resp.getStatus());
    }

    @Test
    void testVerifyOtpExpired() {
        Payment p = new Payment();
        p.setId(1L);
        p.setStatus(Payment.PaymentStatus.PENDING);
        p.setOtp("123456");
        p.setOtpExpiry(LocalDateTime.now().minusMinutes(1));

        when(paymentRepository.findById(1L)).thenReturn(Optional.of(p));

        PaymentDtos.OtpVerifyRequest req = new PaymentDtos.OtpVerifyRequest(1L, "123456");
        assertThrows(RuntimeException.class, () -> paymentService.verifyOtpAndCompletePayment(req));
    }

    @Test
    void testGetRevenue() {
        when(paymentRepository.count()).thenReturn(10L);
        when(paymentRepository.sumRevenueBySuccessStatus()).thenReturn(1000.0);
        when(paymentRepository.countByStatus(any())).thenReturn(5L);

        PaymentDtos.RevenueResponse resp = paymentService.getRevenueStats();
        assertEquals(10, resp.getTotalTransactions());
        assertEquals(1000.0, resp.getTotalRevenue());
    }
}
