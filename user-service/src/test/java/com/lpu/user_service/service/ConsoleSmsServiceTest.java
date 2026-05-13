package com.lpu.user_service.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class ConsoleSmsServiceTest {

    @Test
    void sendSmsLogsMessageWithoutThrowing() {
        ConsoleSmsService service = new ConsoleSmsService();

        assertDoesNotThrow(() -> service.sendSms("9876543210", "hello"));
    }
}
