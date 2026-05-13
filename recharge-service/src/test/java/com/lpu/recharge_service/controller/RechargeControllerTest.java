package com.lpu.recharge_service.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lpu.recharge_service.dto.RechargeDtos;
import com.lpu.recharge_service.service.RechargeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class RechargeControllerTest {

    private MockMvc mockMvc;

    @Mock
    private RechargeService rechargeService;

    @InjectMocks
    private RechargeController rechargeController;

    private ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(rechargeController)
                .defaultRequest(get("/").accept(MediaType.APPLICATION_JSON))
                .build();
    }

    @Test
    void testInitiateRecharge() throws Exception {
        RechargeDtos.RechargeRequest request = new RechargeDtos.RechargeRequest();
        request.setUserId(1L);
        request.setMobileNumber("9876543210");
        request.setPlanId(1L);
        request.setPaymentMethod("CREDIT_CARD");

        RechargeDtos.RechargeResponse response = new RechargeDtos.RechargeResponse();
        response.setId(1L);
        response.setMobileNumber("9876543210");

        when(rechargeService.initiateRecharge(any(RechargeDtos.RechargeRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/recharges/initiate")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void testGetById() throws Exception {
        RechargeDtos.RechargeResponse response = new RechargeDtos.RechargeResponse();
        response.setId(1L);

        when(rechargeService.getRechargeById(1L)).thenReturn(response);

        mockMvc.perform(get("/api/recharges/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    void testHistory() throws Exception {
        com.lpu.recharge_service.dto.PaginatedResponse<RechargeDtos.RechargeResponse> paginated = new com.lpu.recharge_service.dto.PaginatedResponse<>();
        when(rechargeService.getRechargeHistory(eq(1L), any(Integer.class), any(Integer.class), anyString(), anyString())).thenReturn(paginated);

        mockMvc.perform(get("/api/recharges/user/1"))
                .andExpect(status().isOk());
    }

    @Test
    void testCancel() throws Exception {
        RechargeDtos.RechargeResponse response = new RechargeDtos.RechargeResponse();
        when(rechargeService.cancelRecharge(1L)).thenReturn(response);

        mockMvc.perform(put("/api/recharges/1/cancel"))
                .andExpect(status().isOk());
    }

    @Test
    void testUpdateStatus() throws Exception {
        RechargeDtos.RechargeResponse response = new RechargeDtos.RechargeResponse();
        when(rechargeService.updateRechargeStatus(1L, "SUCCESS")).thenReturn(response);

        mockMvc.perform(put("/api/recharges/1/status").param("status", "SUCCESS"))
                .andExpect(status().isOk());
    }

    @Test
    void testCount() throws Exception {
        when(rechargeService.getCount()).thenReturn(50L);

        mockMvc.perform(get("/api/recharges/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(50));
    }
}
