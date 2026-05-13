package com.lpu.payment_service.dto;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PaymentDtoTest {

    @Test
    void testPaymentRequest() {
        PaymentDtos.PaymentRequest req = new PaymentDtos.PaymentRequest();
        req.setUserId(1L);
        req.setRechargeId(2L);
        req.setAmount(100.0);
        req.setMobileNumber("1234567890");
        req.setPaymentMethod("UPI");
        req.setEmail("test@test.com");
        req.setPaymentDetails("Some details");

        assertEquals(1L, req.getUserId());
        assertEquals(2L, req.getRechargeId());
        assertEquals(100.0, req.getAmount());
        assertEquals("1234567890", req.getMobileNumber());
        assertEquals("UPI", req.getPaymentMethod());
        assertEquals("test@test.com", req.getEmail());
        assertEquals("Some details", req.getPaymentDetails());
        assertNotNull(req.toString());
    }

    @Test
    void testOtpVerifyRequest() {
        PaymentDtos.OtpVerifyRequest req = new PaymentDtos.OtpVerifyRequest(1L, "123456");
        assertEquals(1L, req.getPaymentId());
        assertEquals("123456", req.getOtp());
        
        PaymentDtos.OtpVerifyRequest req2 = new PaymentDtos.OtpVerifyRequest();
        req2.setPaymentId(2L);
        req2.setOtp("654321");
        assertEquals(2L, req2.getPaymentId());
    }

    @Test
    void testPaymentResponse() {
        PaymentDtos.PaymentResponse resp = new PaymentDtos.PaymentResponse(
            1L, "TXN1", 2L, 3L, 100.0, "1234567890", "SUCCESS", "UPI", "Details", "now", "now"
        );
        assertEquals(1L, resp.getId());
        assertEquals("TXN1", resp.getTransactionId());
        assertNotNull(resp.toString());
    }

    @Test
    void testOtpResponse() {
        PaymentDtos.OtpResponse resp = new PaymentDtos.OtpResponse(1L, "TXN1", "Msg", "Email");
        assertEquals("Email", resp.getOtpSentTo());
    }

    @Test
    void testRevenueResponse() {
        PaymentDtos.RevenueResponse resp = new PaymentDtos.RevenueResponse(10, 1000.0, 8, 1, 1);
        assertEquals(10, resp.getTotalTransactions());
        assertEquals(1000.0, resp.getTotalRevenue());
    }

    @Test
    void testPaginatedResponse() {
        PaginatedResponse<String> resp = new PaginatedResponse<>(java.util.Collections.singletonList("test"), 0, 10, 1L, 1, true);
        assertEquals(1, resp.getContent().size());
        assertTrue(resp.isLast());
    }
}
