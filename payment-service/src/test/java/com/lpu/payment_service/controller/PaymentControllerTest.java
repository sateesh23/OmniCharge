package com.lpu.payment_service.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lpu.payment_service.dto.PaymentDtos;
import com.lpu.payment_service.service.PaymentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class PaymentControllerTest {

    private MockMvc mockMvc;

    @Mock
    private PaymentService paymentService;

    @InjectMocks
    private PaymentController paymentController;

    private ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(paymentController)
                .defaultRequest(get("/").accept(MediaType.APPLICATION_JSON))
                .build();
    }

    @Test
    void testInitiatePayment() throws Exception {
        PaymentDtos.PaymentRequest request = new PaymentDtos.PaymentRequest();
        request.setUserId(1L);
        request.setRechargeId(1L);
        request.setAmount(100.0);
        request.setMobileNumber("9876543210");
        request.setPaymentMethod("CREDIT_CARD");

        when(paymentService.initiatePayment(any(PaymentDtos.PaymentRequest.class))).thenReturn(new PaymentDtos.OtpResponse());

        mockMvc.perform(post("/api/payments/initiate")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void testGetPaymentById() throws Exception {
        PaymentDtos.PaymentResponse response = new PaymentDtos.PaymentResponse();
        response.setId(1L);

        when(paymentService.getById(1L)).thenReturn(response);

        mockMvc.perform(get("/api/payments/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    void testGetPaymentByRechargeId() throws Exception {
        PaymentDtos.PaymentResponse response = new PaymentDtos.PaymentResponse();
        response.setId(1L);

        when(paymentService.getByRechargeId(1L)).thenReturn(response);

        mockMvc.perform(get("/api/payments/recharge/1"))
                .andExpect(status().isOk());
    }

    @Test
    void testGetAll() throws Exception {
        when(paymentService.getAll(0, 10, "createdAt", "desc")).thenReturn(new com.lpu.payment_service.dto.PaginatedResponse<>());

        mockMvc.perform(get("/api/payments"))
                .andExpect(status().isOk());
    }

    @Test
    void testGetCount() throws Exception {
        when(paymentService.getCount()).thenReturn(25L);

        mockMvc.perform(get("/api/payments/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(25));
    }
}
