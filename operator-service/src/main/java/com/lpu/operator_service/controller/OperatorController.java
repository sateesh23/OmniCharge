package com.lpu.operator_service.controller;

import com.lpu.operator_service.dto.OperatorDtos;
import com.lpu.operator_service.service.OperatorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/operators")
@RequiredArgsConstructor
@Tag(name = "Operators & Plans", description = "Telecom operator and recharge plan management. Write operations require ADMIN JWT.")
public class OperatorController {

    private final OperatorService operatorService;

    @GetMapping
    @Operation(summary = "Get all active operators (public)")
    public ResponseEntity<OperatorDtos.ApiResponse<com.lpu.operator_service.dto.PaginatedResponse<OperatorDtos.OperatorResponse>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String dir) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Fetched", operatorService.getAllOperators(page, size, sortBy, dir)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get single operator by ID (public)")
    public ResponseEntity<OperatorDtos.ApiResponse<OperatorDtos.OperatorResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Fetched", operatorService.getOperatorById(id)));
    }

    @GetMapping("/{id}/plans")
    @Operation(summary = "Get plans by operator (public)")
    public ResponseEntity<OperatorDtos.ApiResponse<com.lpu.operator_service.dto.PaginatedResponse<OperatorDtos.PlanResponse>>> getPlans(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String dir) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Fetched", operatorService.getPlansByOperator(id, page, size, sortBy, dir)));
    }

    @GetMapping("/plans/{planId}")
    @Operation(summary = "Get single plan by ID (public)")
    public ResponseEntity<OperatorDtos.ApiResponse<OperatorDtos.PlanResponse>> getPlan(@PathVariable Long planId) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Fetched", operatorService.getPlanById(planId)));
    }

    @GetMapping("/plans")
    @Operation(summary = "Get all plans across all operators (public)")
    public ResponseEntity<OperatorDtos.ApiResponse<com.lpu.operator_service.dto.PaginatedResponse<OperatorDtos.PlanResponse>>> getAllPlans(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String dir) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Fetched", operatorService.getAllPlans(page, size, sortBy, dir)));
    }

    @PostMapping("/add")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add operator (admin)")
    public ResponseEntity<OperatorDtos.ApiResponse<OperatorDtos.OperatorResponse>> add(
            @Valid @RequestBody OperatorDtos.OperatorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(OperatorDtos.ApiResponse.success("Operator added", operatorService.addOperator(request.getName(), request.getCode())));
    }

    @PostMapping("/{id}/plans/add")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add plan to operator (admin)")
    public ResponseEntity<OperatorDtos.ApiResponse<OperatorDtos.PlanResponse>> addPlan(
            @PathVariable Long id, @Valid @RequestBody OperatorDtos.PlanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(OperatorDtos.ApiResponse.success("Plan added",
                        operatorService.addPlan(id, request.getPlanName(), request.getPrice(), request.getValidityDays(), request.getDescription())));
    }

    @PutMapping("/{id}/update")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update operator name and code (admin)")
    public ResponseEntity<OperatorDtos.ApiResponse<OperatorDtos.OperatorResponse>> updateOperator(
            @PathVariable Long id, @Valid @RequestBody OperatorDtos.OperatorRequest request) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Operator updated",
                operatorService.updateOperator(id, request.getName(), request.getCode())));
    }

    @PutMapping("/plans/{planId}/update")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update plan price and validity (admin)")
    public ResponseEntity<OperatorDtos.ApiResponse<OperatorDtos.PlanResponse>> updatePlan(
            @PathVariable Long planId, @Valid @RequestBody OperatorDtos.PlanRequest request) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Plan updated",
                operatorService.updatePlan(planId, request.getPrice(), request.getValidityDays())));
    }

    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Re-activate a deactivated operator (admin)")
    public ResponseEntity<OperatorDtos.ApiResponse<OperatorDtos.OperatorResponse>> activate(@PathVariable Long id) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Operator activated",
                operatorService.activateOperator(id)));
    }

    @DeleteMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Deactivate operator - soft delete (admin)")
    public ResponseEntity<OperatorDtos.ApiResponse<String>> deactivate(@PathVariable Long id) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success(operatorService.deactivateOperator(id), null));
    }

    @DeleteMapping("/{id}/delete")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Permanently delete operator (admin)")
    public ResponseEntity<OperatorDtos.ApiResponse<String>> deleteOperator(@PathVariable Long id) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success(operatorService.deleteOperator(id), null));
    }

    @DeleteMapping("/plans/{planId}/delete")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a recharge plan (admin)")
    public ResponseEntity<OperatorDtos.ApiResponse<String>> deletePlan(@PathVariable Long planId) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success(operatorService.deletePlan(planId), null));
    }

    @GetMapping("/search")
    @Operation(summary = "Search operators by name (public)")
    public ResponseEntity<OperatorDtos.ApiResponse<com.lpu.operator_service.dto.PaginatedResponse<OperatorDtos.OperatorResponse>>> search(
            @RequestParam String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String dir) {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Fetched", operatorService.searchOperators(name, page, size, sortBy, dir)));
    }

    @GetMapping("/count")
    @Operation(summary = "Get active operator count")
    public ResponseEntity<OperatorDtos.ApiResponse<Long>> count() {
        return ResponseEntity.ok(OperatorDtos.ApiResponse.success("Fetched", operatorService.getOperatorCount()));
    }
}
