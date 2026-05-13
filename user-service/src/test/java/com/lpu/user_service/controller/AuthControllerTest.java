package com.lpu.user_service.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lpu.user_service.dto.AuthDtos;
import com.lpu.user_service.security.JwtUtil;
import com.lpu.user_service.service.OtpService;
import com.lpu.user_service.service.UserService;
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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class AuthControllerTest {

    private MockMvc mockMvc;

    @Mock
    private UserService userService;

    @Mock
    private OtpService otpService;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthController authController;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(authController)
                .defaultRequest(get("/").accept(MediaType.APPLICATION_JSON))
                .build();
    }

    @Test
    void testAdditionalAuthEndpoints() throws Exception {
        AuthDtos.AuthResponse authResponse = new AuthDtos.AuthResponse("token", 1L, "test@gmail.com", "Test User", "ROLE_USER", "ok");

        AuthDtos.RegisterRequest registerRequest = new AuthDtos.RegisterRequest();
        registerRequest.setEmail("admin@gmail.com");
        registerRequest.setPassword("Password@123");
        registerRequest.setFullName("Admin User");
        registerRequest.setMobileNumber("9876543211");

        when(userService.registerFirstAdmin(any())).thenReturn(authResponse);
        when(userService.registerAdmin(any())).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/register-first-admin")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/auth/register-admin")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated());

        AuthDtos.GoogleLoginRequest googleRequest = new AuthDtos.GoogleLoginRequest();
        googleRequest.setEmail("test@gmail.com");
        googleRequest.setName("Test User");
        when(userService.googleLogin(any())).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/google-login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(googleRequest)))
                .andExpect(status().isOk());
    }

    @Test
    void testOtpAndPasswordEndpoints() throws Exception {
        AuthDtos.AuthResponse authResponse = new AuthDtos.AuthResponse("token", 1L, "test@gmail.com", "Test User", "ROLE_USER", "ok");

        AuthDtos.VerifyEmailOtpRequest verifyEmailOtpRequest = new AuthDtos.VerifyEmailOtpRequest();
        verifyEmailOtpRequest.setEmail("test@gmail.com");
        verifyEmailOtpRequest.setOtp("123456");
        when(userService.verifyEmailOtp(any())).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/verify-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(verifyEmailOtpRequest)))
                .andExpect(status().isOk());

        AuthDtos.ResendEmailOtpRequest resendEmailOtpRequest = new AuthDtos.ResendEmailOtpRequest();
        resendEmailOtpRequest.setEmail("test@gmail.com");
        when(userService.resendEmailOtp(any())).thenReturn("resent");

        mockMvc.perform(post("/api/auth/resend-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(resendEmailOtpRequest)))
                .andExpect(status().isOk());

        AuthDtos.VerifyOtpRequest verifyOtpRequest = new AuthDtos.VerifyOtpRequest();
        verifyOtpRequest.setMobileNumber("9876543210");
        verifyOtpRequest.setOtp("123456");
        when(otpService.verifyOtp("9876543210", "123456")).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/otp/verify")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(verifyOtpRequest)))
                .andExpect(status().isOk());

        AuthDtos.ResetPasswordRequest resetPasswordRequest = new AuthDtos.ResetPasswordRequest();
        resetPasswordRequest.setEmail("test@gmail.com");
        resetPasswordRequest.setNewPassword("Password@123");
        resetPasswordRequest.setConfirmPassword("Password@123");
        when(userService.resetPassword(any())).thenReturn("done");

        mockMvc.perform(post("/api/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(resetPasswordRequest)))
                .andExpect(status().isOk());
    }

    @Test
    void testProfileUpdatePasswordAndSearchEndpoints() throws Exception {
        AuthDtos.UserProfileResponse profile = new AuthDtos.UserProfileResponse(1L, "Test User", "test@gmail.com", "9876543210", "ROLE_USER", true, "now");
        when(userService.getProfileFromToken("token")).thenReturn(profile);
        when(jwtUtil.extractUsername("token")).thenReturn("test@gmail.com");
        when(userService.updateProfile(anyString(), any())).thenReturn(profile);
        when(userService.updatePassword(anyString(), any())).thenReturn("done");
        when(userService.searchByEmail(anyString(), any(Integer.class), any(Integer.class), anyString(), anyString()))
                .thenReturn(new com.lpu.user_service.dto.PaginatedResponse<>());

        mockMvc.perform(get("/api/auth/profile").header("Authorization", "Bearer token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value("test@gmail.com"));

        AuthDtos.UpdateProfileRequest updateProfileRequest = new AuthDtos.UpdateProfileRequest();
        updateProfileRequest.setFullName("Updated");
        mockMvc.perform(put("/api/auth/update-profile")
                .header("Authorization", "Bearer token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updateProfileRequest)))
                .andExpect(status().isOk());

        AuthDtos.UpdatePasswordRequest updatePasswordRequest = new AuthDtos.UpdatePasswordRequest();
        updatePasswordRequest.setCurrentPassword("old");
        updatePasswordRequest.setNewPassword("newPass");
        mockMvc.perform(put("/api/auth/update-password")
                .header("Authorization", "Bearer token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatePasswordRequest)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/users/search").param("email", "test"))
                .andExpect(status().isOk());
    }

    @Test
    void testRegister() throws Exception {
        AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
        req.setEmail("test@gmail.com");
        req.setPassword("Password@123");
        req.setFullName("Test User");
        req.setMobileNumber("9876543210");

        when(userService.register(any())).thenReturn(null);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void testLogin() throws Exception {
        AuthDtos.LoginRequest req = new AuthDtos.LoginRequest();
        req.setEmail("test@gmail.com");
        req.setPassword("Password@123");

        when(userService.login(any())).thenReturn(null);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void testGetAllUsers() throws Exception {
        when(userService.getAllUsers(0, 10, "id", "asc"))
                .thenReturn(new com.lpu.user_service.dto.PaginatedResponse<>());

        mockMvc.perform(get("/api/auth/users"))
                .andExpect(status().isOk());
    }

    @Test
    void testGetUserById() throws Exception {
        AuthDtos.UserProfileResponse profile = new AuthDtos.UserProfileResponse();
        when(userService.getUserById(1L)).thenReturn(profile);

        mockMvc.perform(get("/api/auth/users/1"))
                .andExpect(status().isOk());
    }

    @Test
    void testGetUserCount() throws Exception {
        when(userService.getUserCount()).thenReturn(42L);

        mockMvc.perform(get("/api/auth/users/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(42));
    }

    @Test
    void testDeleteUser() throws Exception {
        when(userService.deleteUser(1L)).thenReturn("Deleted");

        mockMvc.perform(delete("/api/auth/users/1"))
                .andExpect(status().isOk());
    }

    @Test
    void testToggleStatus() throws Exception {
        AuthDtos.UserProfileResponse profile = new AuthDtos.UserProfileResponse();
        when(userService.toggleUserStatus(1L)).thenReturn(profile);

        mockMvc.perform(put("/api/auth/users/1/toggle-status"))
                .andExpect(status().isOk());
    }

    @Test
    void testSendOtp() throws Exception {
        AuthDtos.SendOtpRequest req = new AuthDtos.SendOtpRequest();
        req.setMobileNumber("9876543210");

        when(otpService.generateAndSendOtp("9876543210")).thenReturn("OTP sent");

        mockMvc.perform(post("/api/auth/otp/send")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk());
    }

    @Test
    void testForgotPassword() throws Exception {
        AuthDtos.ForgotPasswordRequest req = new AuthDtos.ForgotPasswordRequest();
        req.setEmail("test@gmail.com");

        when(userService.forgotPassword(any())).thenReturn("Reset token sent");

        mockMvc.perform(post("/api/auth/forgot-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk());
    }
}
