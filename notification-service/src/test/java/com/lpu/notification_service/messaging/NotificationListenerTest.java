package com.lpu.notification_service.messaging;

import com.lpu.notification_service.dto.NotificationDtos;
import com.lpu.notification_service.service.EmailService;
import com.lpu.notification_service.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationListenerTest {

    @Mock private NotificationService notificationService;
    @Mock private EmailService emailService;

    private NotificationListener listener;

    @BeforeEach
    void setUp() {
        listener = new NotificationListener(notificationService, emailService);
    }

    @Test
    void onNotificationEventMapsEventToRequest() {
        NotificationEvent event = new NotificationEvent(5L, "9876543210", "Paid", "EMAIL", "u@gmail.com", "Receipt");

        listener.onNotificationEvent(event);

        ArgumentCaptor<NotificationDtos.NotificationRequest> captor =
                ArgumentCaptor.forClass(NotificationDtos.NotificationRequest.class);
        verify(notificationService).sendNotification(captor.capture());
        assertEquals(5L, captor.getValue().getUserId());
        assertEquals("9876543210", captor.getValue().getMobileNumber());
        assertEquals("Paid", captor.getValue().getMessage());
        assertEquals("EMAIL", captor.getValue().getType());
        assertEquals("u@gmail.com", captor.getValue().getEmail());
        assertEquals("Receipt", captor.getValue().getSubject());
    }

    @Test
    void onNotificationEventDefaultsMissingTypeToSmsAndSwallowsFailures() {
        NotificationEvent event = new NotificationEvent(5L, "9876543210", "Paid", null, null, null);
        doThrow(new RuntimeException("db down")).when(notificationService).sendNotification(any());

        listener.onNotificationEvent(event);

        verify(notificationService).sendNotification(argThat(req -> "SMS".equals(req.getType())));
    }
}
