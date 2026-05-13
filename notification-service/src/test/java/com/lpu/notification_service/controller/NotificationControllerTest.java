package com.lpu.notification_service.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lpu.notification_service.dto.NotificationDtos;
import com.lpu.notification_service.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Collections;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class NotificationControllerTest {

    private MockMvc mockMvc;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private NotificationController notificationController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(notificationController)
                .defaultRequest(get("/").accept(MediaType.APPLICATION_JSON))
                .build();
    }

    @Test
    void testSendNotification() throws Exception {
        NotificationDtos.NotificationRequest request = new NotificationDtos.NotificationRequest();
        request.setUserId(1L);
        request.setMobileNumber("9876543210");
        request.setMessage("Hello");
        request.setType("SMS");

        NotificationDtos.NotificationResponse response = new NotificationDtos.NotificationResponse();
        response.setId(1L);
        response.setType("SMS");

        when(notificationService.sendNotification(org.mockito.ArgumentMatchers.any())).thenReturn(response);

        mockMvc.perform(post("/api/notifications/send")
                .contentType(MediaType.APPLICATION_JSON)
                .content(new ObjectMapper().writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void testGetNotificationById() throws Exception {
        NotificationDtos.NotificationResponse response = new NotificationDtos.NotificationResponse();
        response.setId(1L);

        when(notificationService.getById(1L)).thenReturn(response);

        mockMvc.perform(get("/api/notifications/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    void testGetByUser() throws Exception {
        List<NotificationDtos.NotificationResponse> list = Collections.emptyList();
        when(notificationService.getByUser(1L)).thenReturn(list);

        mockMvc.perform(get("/api/notifications/user/1"))
                .andExpect(status().isOk());
    }

    @Test
    void testGetByMobileAndTypeAndUnreadList() throws Exception {
        List<NotificationDtos.NotificationResponse> list = Collections.emptyList();
        when(notificationService.getByMobile("9876543210")).thenReturn(list);
        when(notificationService.getByType("SMS")).thenReturn(list);
        when(notificationService.getUnreadByUser(1L)).thenReturn(list);

        mockMvc.perform(get("/api/notifications/mobile/9876543210"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("No notifications found"));

        mockMvc.perform(get("/api/notifications/type/SMS"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/notifications/unread/user/1"))
                .andExpect(status().isOk());
    }

    @Test
    void testMarkReadDeleteAndClear() throws Exception {
        NotificationDtos.NotificationResponse response = new NotificationDtos.NotificationResponse();
        response.setId(1L);
        response.setReadStatus(true);

        when(notificationService.markAsRead(1L)).thenReturn(response);
        when(notificationService.deleteNotification(1L)).thenReturn("Notification deleted successfully");
        when(notificationService.clearUserNotifications(1L)).thenReturn("All notifications cleared for user 1");

        mockMvc.perform(put("/api/notifications/1/mark-read"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.readStatus").value(true));

        mockMvc.perform(delete("/api/notifications/1"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/notifications/user/1/clear"))
                .andExpect(status().isOk());
    }

    @Test
    void testGetAll() throws Exception {
        List<NotificationDtos.NotificationResponse> list = Collections.emptyList();
        when(notificationService.getAll()).thenReturn(list);

        mockMvc.perform(get("/api/notifications"))
                .andExpect(status().isOk());
    }

    @Test
    void testGetCount() throws Exception {
        when(notificationService.getCount()).thenReturn(10L);

        mockMvc.perform(get("/api/notifications/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(10));
    }

    @Test
    void testUnreadCount() throws Exception {
        when(notificationService.getUnreadCount(1L)).thenReturn(3L);

        mockMvc.perform(get("/api/notifications/unread/count/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(3));
    }
}
