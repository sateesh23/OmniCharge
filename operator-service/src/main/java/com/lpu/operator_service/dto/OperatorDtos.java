 package com.lpu.operator_service.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public class OperatorDtos {

    @Data
    public static class OperatorRequest {
        @NotBlank(message = "name is required")
        private String name;

        @NotBlank(message = "code is required")
        private String code;
    }

    @Data
    public static class PlanRequest {
        @NotBlank(message = "planName is required")
        private String planName;

        @NotNull(message = "price is required")
        @Min(value = 1, message = "price must be at least 1")
        private Double price;

        @NotNull(message = "validityDays is required")
        @Min(value = 1, message = "validityDays must be at least 1")
        private Integer validityDays;

        @NotBlank(message = "description is required")
        private String description;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class OperatorResponse {
        private Long id;
        private String name;
        private String code;
        private boolean active;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class PlanResponse {
        private Long id;
        private Long operatorId;
        private String operatorName;
        private String planName;
        private Double price;
        private Integer validityDays;
        private String description;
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
