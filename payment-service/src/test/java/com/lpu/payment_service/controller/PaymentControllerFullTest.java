package com.lpu.payment_service.controller;

import com.lpu.payment_service.dto.PaymentDtos;
import com.lpu.payment_service.service.PaymentService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.util.Collections;
import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(PaymentController.class)
@org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc(addFilters = false)
public class PaymentControllerFullTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PaymentService paymentService;

    @MockBean
    private com.lpu.payment_service.security.JwtAuthFilter jwtAuthFilter;

    @MockBean
    private com.lpu.payment_service.security.JwtUtil jwtUtil;

    private ObjectMapper mapper = new ObjectMapper();

    @BeforeEach
    void setup() {
        // Common stubs for service methods used across tests
        PaymentDtos.PaymentResponse resp = new PaymentDtos.PaymentResponse();
        resp.setId(1L);
        resp.setStatus("SUCCESS");
        resp.setAmount(100.0);
        
        PaymentDtos.OtpResponse otpResp = new PaymentDtos.OtpResponse();
        otpResp.setPaymentId(1L);
        otpResp.setMessage("OTP sent to email");
        
        Mockito.when(paymentService.initiatePayment(any()))
                .thenReturn(otpResp);
        Mockito.when(paymentService.getById(anyLong()))
                .thenReturn(resp);
        Mockito.when(paymentService.getByUser(anyLong(), anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(new com.lpu.payment_service.dto.PaginatedResponse<>(Collections.singletonList(resp), 1, 0, 1L, 1, true));
        Mockito.when(paymentService.getByTransactionId(anyString()))
                .thenReturn(resp);
        Mockito.when(paymentService.getByRechargeId(anyLong()))
                .thenReturn(resp);
        Mockito.when(paymentService.getByStatus(anyString(), anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(new com.lpu.payment_service.dto.PaginatedResponse<>(Collections.singletonList(resp), 1, 0, 1L, 1, true));
        Mockito.when(paymentService.getByMethod(anyString(), anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(new com.lpu.payment_service.dto.PaginatedResponse<>(Collections.singletonList(resp), 1, 0, 1L, 1, true));
        Mockito.when(paymentService.getAll(anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(new com.lpu.payment_service.dto.PaginatedResponse<>(Collections.singletonList(resp), 1, 0, 1L, 1, true));
        Mockito.when(paymentService.deletePayment(anyLong()))
                .thenReturn("Deleted");
        Mockito.when(paymentService.getCount()).thenReturn(1L);
    }

    @Test
    void testInitiate() throws Exception {
        PaymentDtos.PaymentRequest req = new PaymentDtos.PaymentRequest();
        req.setAmount(100.0);
        req.setUserId(1L);
        req.setRechargeId(1L);
        req.setMobileNumber("1234567890");
        req.setPaymentMethod("UPI");
        
        mockMvc.perform(post("/api/payments/initiate")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.paymentId", is(1)));
    }

    @Test
    void testVerifyOtp() throws Exception {
        PaymentDtos.OtpVerifyRequest req = new PaymentDtos.OtpVerifyRequest();
        req.setPaymentId(1L);
        req.setOtp("123456");
        
        PaymentDtos.PaymentResponse resp = new PaymentDtos.PaymentResponse();
        resp.setId(1L);
        resp.setStatus("SUCCESS");
        
        Mockito.when(paymentService.verifyOtpAndCompletePayment(any()))
                .thenReturn(resp);

        mockMvc.perform(post("/api/payments/verify-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status", is("SUCCESS")));
    }

    @Test
    void testGetById() throws Exception {
        mockMvc.perform(get("/api/payments/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id", is(1)))
                .andExpect(jsonPath("$.data.status", is("SUCCESS")));
    }

    @Test
    void testHistoryByUser() throws Exception {
        mockMvc.perform(get("/api/payments/user/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].id", is(1)));
    }

    @Test
    void testByTxn() throws Exception {
        mockMvc.perform(get("/api/payments/transaction/TXN123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id", is(1)));
    }

    @Test
    void testByRecharge() throws Exception {
        mockMvc.perform(get("/api/payments/recharge/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id", is(1)));
    }

    @Test
    void testByStatus() throws Exception {
        mockMvc.perform(get("/api/payments/status/SUCCESS"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].status", is("SUCCESS")));
    }

    @Test
    void testByMethod() throws Exception {
        mockMvc.perform(get("/api/payments/method/UPI"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].id", is(1)));
    }

    @Test
    void testGetAllAdmin() throws Exception {
        mockMvc.perform(get("/api/payments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].status", is("SUCCESS")));
    }

    @Test
    void testDelete() throws Exception {
        mockMvc.perform(delete("/api/payments/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Deleted")));
    }

    @Test
    void testCount() throws Exception {
        mockMvc.perform(get("/api/payments/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", is(1)));
    }

    @Test
    void testRevenue() throws Exception {
        Mockito.when(paymentService.getRevenueStats())
                .thenReturn(new PaymentDtos.RevenueResponse());
        mockMvc.perform(get("/api/payments/revenue"))
                .andExpect(status().isOk());
    }

    @Test
    void testInitiateValidationFailure() throws Exception {
        PaymentDtos.PaymentRequest req = new PaymentDtos.PaymentRequest();
        // missing required fields
        mockMvc.perform(post("/api/payments/initiate")
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testByTxnNotFound() throws Exception {
        Mockito.when(paymentService.getByTransactionId(anyString())).thenReturn(null);
        mockMvc.perform(get("/api/payments/transaction/INVALID"))
                .andExpect(status().isOk());
    }

    @Test
    void testByRechargeNotFound() throws Exception {
        Mockito.when(paymentService.getByRechargeId(anyLong())).thenReturn(null);
        mockMvc.perform(get("/api/payments/recharge/999"))
                .andExpect(status().isOk());
    }

    @Test
    void testDeleteNotFound() throws Exception {
        Mockito.when(paymentService.deletePayment(anyLong())).thenReturn("Not Found");
        mockMvc.perform(delete("/api/payments/999"))
                .andExpect(status().isOk());
    }

    @Test
    void testHistoryWithPagination() throws Exception {
        mockMvc.perform(get("/api/payments/user/1")
                .param("page", "1")
                .param("size", "5")
                .param("sortBy", "id")
                .param("dir", "asc"))
                .andExpect(status().isOk());
    }

    @Test
    void testByStatusWithPagination() throws Exception {
        mockMvc.perform(get("/api/payments/status/SUCCESS")
                .param("page", "0")
                .param("size", "20"))
                .andExpect(status().isOk());
    }

    @Test
    void testApiResponseError() throws Exception {
        // Just to cover the error factory method
        PaymentDtos.ApiResponse<String> error = PaymentDtos.ApiResponse.error("Some error");
        assert !error.isSuccess();
    }
}
