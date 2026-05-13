package com.lpu.payment_service.exception;

import com.lpu.payment_service.dto.PaymentDtos;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<PaymentDtos.ApiResponse<Map<String, String>>> handleValidation(
            MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        for (FieldError e : ex.getBindingResult().getFieldErrors()) {
            errors.put(e.getField(), e.getDefaultMessage());
        }
        return ResponseEntity.badRequest()
                .body(new PaymentDtos.ApiResponse<>(false, "Validation failed", errors));
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<PaymentDtos.ApiResponse<Object>> handleRuntime(RuntimeException ex) {
        return ResponseEntity.badRequest().body(PaymentDtos.ApiResponse.error(ex.getMessage()));
    }

    @ExceptionHandler({
        org.springframework.dao.CannotAcquireLockException.class,
        org.springframework.dao.PessimisticLockingFailureException.class
    })
    public ResponseEntity<PaymentDtos.ApiResponse<Object>> handleDeadlockException(org.springframework.dao.DataAccessException ex) {
        return ResponseEntity.status(org.springframework.http.HttpStatus.CONFLICT)
                .body(PaymentDtos.ApiResponse.error("Transaction deadlock or lock timeout detected. Please retry."));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<PaymentDtos.ApiResponse<Object>> handleGeneral(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(PaymentDtos.ApiResponse.error("Something went wrong: " + ex.getMessage()));
    }
}
