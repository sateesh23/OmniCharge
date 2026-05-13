package com.lpu.recharge_service.controller;

import com.lpu.recharge_service.dto.RechargeDtos;
import com.lpu.recharge_service.service.RechargeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.beans.factory.annotation.Autowired;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.mockito.ArgumentMatchers.*;

@WebMvcTest(RechargeController.class)
@org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc(addFilters = false)
public class RechargeControllerFullTest {
    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private RechargeService rechargeService;

    @MockBean
    private com.lpu.recharge_service.security.JwtAuthFilter jwtAuthFilter;

    @MockBean
    private com.lpu.recharge_service.security.JwtUtil jwtUtil;

    private RechargeDtos.RechargeResponse mockResponse;
    private RechargeDtos.ApiResponse<RechargeDtos.RechargeResponse> successResp;
    private RechargeDtos.ApiResponse<String> deleteResp;

    @BeforeEach
    public void setup() {
        mockResponse = new RechargeDtos.RechargeResponse();
        successResp = RechargeDtos.ApiResponse.success("ok", mockResponse);
        deleteResp = RechargeDtos.ApiResponse.success("deleted", null);
        Mockito.when(rechargeService.initiateRecharge(any())).thenReturn(mockResponse);
        Mockito.when(rechargeService.getRechargeById(anyLong())).thenReturn(mockResponse);
        Mockito.when(rechargeService.getRechargeHistory(anyLong(), anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(new com.lpu.recharge_service.dto.PaginatedResponse<>());
        Mockito.when(rechargeService.getRechargesByMobile(anyString(), anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(new com.lpu.recharge_service.dto.PaginatedResponse<>());
        Mockito.when(rechargeService.cancelRecharge(anyLong())).thenReturn(mockResponse);
        Mockito.when(rechargeService.updateRechargeStatus(anyLong(), anyString())).thenReturn(mockResponse);
        Mockito.when(rechargeService.getByStatus(anyString(), anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(new com.lpu.recharge_service.dto.PaginatedResponse<>());
        Mockito.when(rechargeService.getByOperator(anyString(), anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(new com.lpu.recharge_service.dto.PaginatedResponse<>());
        Mockito.when(rechargeService.getRecent()).thenReturn(java.util.Collections.emptyList());
        Mockito.when(rechargeService.getAll(anyInt(), anyInt(), anyString(), anyString()))
                .thenReturn(new com.lpu.recharge_service.dto.PaginatedResponse<>());
        Mockito.when(rechargeService.deleteRecharge(anyLong())).thenReturn("deleted");
        Mockito.when(rechargeService.getCount()).thenReturn(0L);
        Mockito.when(rechargeService.getRevenueStats()).thenReturn(new RechargeDtos.RevenueResponse());
    }

    @Test
    public void testInitiate() throws Exception {
        RechargeDtos.RechargeRequest req = new RechargeDtos.RechargeRequest();
        req.setUserId(1L);
        req.setMobileNumber("1234567890");
        req.setPlanId(1L);
        req.setPaymentMethod("UPI");
        
        mockMvc.perform(post("/api/recharges/initiate")
                .contentType(MediaType.APPLICATION_JSON)
                .content(new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testById() throws Exception {
        mockMvc.perform(get("/api/recharges/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testHistory() throws Exception {
        mockMvc.perform(get("/api/recharges/user/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testRecent() throws Exception {
        mockMvc.perform(get("/api/recharges/recent"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testByStatus() throws Exception {
        mockMvc.perform(get("/api/recharges/status/SUCCESS"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testByOperator() throws Exception {
        mockMvc.perform(get("/api/recharges/operator/Jio"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testByMobile() throws Exception {
        mockMvc.perform(get("/api/recharges/mobile/1234567890"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testCancel() throws Exception {
        mockMvc.perform(put("/api/recharges/1/cancel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testUpdateStatus() throws Exception {
        mockMvc.perform(put("/api/recharges/1/status").param("status", "SUCCESS"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testGetAll() throws Exception {
        mockMvc.perform(get("/api/recharges"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testDelete() throws Exception {
        mockMvc.perform(delete("/api/recharges/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testCount() throws Exception {
        mockMvc.perform(get("/api/recharges/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(0));
    }

    @Test
    public void testRevenue() throws Exception {
        mockMvc.perform(get("/api/recharges/revenue"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    public void testByIdNotFound() throws Exception {
        Mockito.when(rechargeService.getRechargeById(anyLong())).thenReturn(null);
        mockMvc.perform(get("/api/recharges/999"))
                .andExpect(status().isOk()); // Controller doesn't check for null, it returns success with null data
    }
}
