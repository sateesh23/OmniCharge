package com.lpu.operator_service.exception;

import com.lpu.operator_service.dto.OperatorDtos;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    public ResponseEntity<OperatorDtos.ApiResponse<java.util.Map<String, String>>> handleValidation(
            org.springframework.web.bind.MethodArgumentNotValidException ex) {
        java.util.Map<String, String> errors = new java.util.HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(e -> 
            errors.put(e.getField(), e.getDefaultMessage()));
        return ResponseEntity.badRequest()
                .body(new OperatorDtos.ApiResponse<>(false, "Validation failed", errors));
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<OperatorDtos.ApiResponse<Object>> handleRuntime(RuntimeException ex) {
        return ResponseEntity.badRequest().body(OperatorDtos.ApiResponse.error(ex.getMessage()));
    }

    @ExceptionHandler({
        org.springframework.dao.CannotAcquireLockException.class,
        org.springframework.dao.PessimisticLockingFailureException.class
    })
    public ResponseEntity<OperatorDtos.ApiResponse<Object>> handleDeadlockException(org.springframework.dao.DataAccessException ex) {
        return ResponseEntity.status(org.springframework.http.HttpStatus.CONFLICT)
                .body(OperatorDtos.ApiResponse.error("Transaction deadlock or lock timeout detected. Please retry."));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<OperatorDtos.ApiResponse<Object>> handleGeneral(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(OperatorDtos.ApiResponse.error("Something went wrong: " + ex.getMessage()));
    }
}
