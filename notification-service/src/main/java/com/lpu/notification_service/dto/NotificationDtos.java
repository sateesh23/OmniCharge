package com.lpu.notification_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.*;

public class NotificationDtos {

    @Data
    @NoArgsConstructor
    public static class NotificationRequest {
        @NotNull(message = "userId is required")
        private Long userId;

        @NotBlank(message = "mobileNumber is required")
        @Pattern(regexp = "^[0-9]{10}$", message = "Mobile number must be exactly 10 digits")
        private String mobileNumber;

        @NotBlank(message = "message is required")
        private String message;

        private String type;
        private String email;
        private String subject;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class NotificationResponse {
        private Long id;
        private Long userId;
        private String mobileNumber;
        private String message;
        private String type;
        private String status;
        private boolean readStatus;
        private String sentAt;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class ApiResponse<T> {
        private boolean success;
        private String message;
        private T data;

        public static <T> ApiResponse<T> success(String msg, T data) {
            return new ApiResponse<>(true, msg, data);
        }

        public static <T> ApiResponse<T> error(String msg) {
            return new ApiResponse<>(false, msg, null);
        }
    }
}
