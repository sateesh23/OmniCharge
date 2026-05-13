package com.lpu.user_service;

import com.lpu.user_service.dto.AuthDtos;
import com.lpu.user_service.entity.User;
import com.lpu.user_service.repository.UserRepository;
import com.lpu.user_service.security.JwtUtil;
import com.lpu.user_service.security.UserDetailsServiceImpl;
import com.lpu.user_service.service.EmailOtpService;
import com.lpu.user_service.service.UserService;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.authentication.*;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@org.springframework.test.context.ActiveProfiles("test")
public class UserServiceTest {

	@Mock private UserRepository userRepository;
	@Mock private PasswordEncoder passwordEncoder;
	@Mock private JwtUtil jwtUtil;
	@Mock private AuthenticationManager authenticationManager;
	@Mock private UserDetailsServiceImpl userDetailsService;
	@Mock private EmailOtpService emailOtpService;

	@InjectMocks
	private UserService userService;

	private User testUser;
	private User adminUser;

	@BeforeEach
	void setUp() {
		testUser = new User();
		testUser.setId(1L);
		testUser.setEmail("test@gmail.com");
		testUser.setFullName("Test User");
		testUser.setPassword("encoded_password");
		testUser.setMobileNumber("9876543210");
		testUser.setRole(User.Role.ROLE_USER);
		testUser.setEnabled(true);
		testUser.setCreatedAt(LocalDateTime.now());

		adminUser = new User();
		adminUser.setId(2L);
		adminUser.setEmail("admin@lpu.com");
		adminUser.setFullName("Admin User");
		adminUser.setPassword("encoded_admin");
		adminUser.setMobileNumber("9000000001");
		adminUser.setRole(User.Role.ROLE_ADMIN);
		adminUser.setEnabled(true);
		adminUser.setCreatedAt(LocalDateTime.now());
	}

	private UserDetails mockUserDetails(String email, String role) {
		return new org.springframework.security.core.userdetails.User(email, "encoded_password",
				List.of(new SimpleGrantedAuthority(role)));
	}

	// ═══════════════════════════════════════════════════════════════════
	// REGISTER TESTS (5 tests)
	// ═══════════════════════════════════════════════════════════════════

	@Test
	@DisplayName("register: success — new email & mobile returns JWT token")
	void testRegister_success() {
		AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
		req.setFullName("Test User");
		req.setEmail("test@gmail.com");
		req.setPassword("pass123");
		req.setMobileNumber("9876543210");

		when(userRepository.existsByEmail("test@gmail.com")).thenReturn(false);
		when(userRepository.existsByMobileNumber("9876543210")).thenReturn(false);
		when(passwordEncoder.encode("pass123")).thenReturn("encoded_password");
		when(userRepository.save(any(User.class))).thenReturn(testUser);
		when(emailOtpService.shouldExposeOtpInResponse()).thenReturn(false);

		AuthDtos.AuthResponse response = userService.register(req);

		assertNotNull(response);
		assertNull(response.getToken());
		assertEquals("ROLE_USER", response.getRole());
		assertEquals("test@gmail.com", response.getEmail());
		verify(passwordEncoder).encode("pass123");
		verify(userRepository).save(any(User.class));
		verify(emailOtpService).sendAccountVerificationOtp(any(User.class));
	}

	@Test
	@DisplayName("register: duplicate email → RuntimeException, save() never called")
	void testRegister_duplicateEmail_throws() {
		AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
		req.setEmail("test@gmail.com");
		req.setMobileNumber("9876543210");
		when(userRepository.existsByEmail("test@gmail.com")).thenReturn(true);

		assertThrows(RuntimeException.class, () -> userService.register(req));
		verify(userRepository, never()).save(any());
	}

	@Test
	@DisplayName("register: duplicate mobile → RuntimeException, save() never called")
	void testRegister_duplicateMobile_throws() {
		AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
		req.setEmail("new@gmail.com");
		req.setMobileNumber("9876543210");
		when(userRepository.existsByEmail("new@gmail.com")).thenReturn(false);
		when(userRepository.existsByMobileNumber("9876543210")).thenReturn(true);

		assertThrows(RuntimeException.class, () -> userService.register(req));
		verify(userRepository, never()).save(any());
	}

	@Test
	@DisplayName("register: response contains fullName and userId")
	void testRegister_responseContainsAllFields() {
		AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
		req.setFullName("Test User");
		req.setEmail("test@gmail.com");
		req.setPassword("pass123");
		req.setMobileNumber("9876543210");

		when(userRepository.existsByEmail(anyString())).thenReturn(false);
		when(userRepository.existsByMobileNumber(anyString())).thenReturn(false);
		when(passwordEncoder.encode(anyString())).thenReturn("encoded");
		when(userRepository.save(any(User.class))).thenReturn(testUser);
		when(emailOtpService.shouldExposeOtpInResponse()).thenReturn(false);

		AuthDtos.AuthResponse response = userService.register(req);

		assertEquals(1L, response.getUserId());
		assertEquals("Test User", response.getFullName());
	}

	@Test
	@DisplayName("register: password is encoded before saving")
	void testRegister_passwordEncoded() {
		AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
		req.setFullName("Test");
		req.setEmail("enc@test.com");
		req.setPassword("rawPassword");
		req.setMobileNumber("1234567890");

		when(userRepository.existsByEmail(anyString())).thenReturn(false);
		when(userRepository.existsByMobileNumber(anyString())).thenReturn(false);
		when(passwordEncoder.encode("rawPassword")).thenReturn("ENCODED_RAW");
		when(userRepository.save(any(User.class))).thenReturn(testUser);
		when(emailOtpService.shouldExposeOtpInResponse()).thenReturn(false);

		userService.register(req);

		ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
		verify(userRepository).save(captor.capture());
		assertEquals("ENCODED_RAW", captor.getValue().getPassword());
	}

	// ═══════════════════════════════════════════════════════════════════
	// LOGIN TESTS (4 tests)
	// ═══════════════════════════════════════════════════════════════════

	@Test
	@DisplayName("login: valid credentials → returns AuthResponse with JWT")
	void testLogin_success() {
		AuthDtos.LoginRequest req = new AuthDtos.LoginRequest();
		req.setEmail("test@gmail.com");
		req.setPassword("pass123");

		when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(null);
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(userDetailsService.loadUserByUsername("test@gmail.com"))
				.thenReturn(mockUserDetails("test@gmail.com", "ROLE_USER"));
		when(jwtUtil.generateToken(any(UserDetails.class))).thenReturn("login-token");

		AuthDtos.AuthResponse response = userService.login(req);

		assertEquals("login-token", response.getToken());
		assertEquals("test@gmail.com", response.getEmail());
		verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
	}

	@Test
	@DisplayName("login: wrong password → BadCredentialsException propagates")
	void testLogin_badCredentials_throws() {
		AuthDtos.LoginRequest req = new AuthDtos.LoginRequest();
		req.setEmail("test@gmail.com");
		req.setPassword("wrongpassword");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("Bad credentials"));

		assertThrows(BadCredentialsException.class, () -> userService.login(req));
	}

	@Test
	@DisplayName("login: auth passes but user not in DB → RuntimeException")
	void testLogin_userNotFound_throws() {
		AuthDtos.LoginRequest req = new AuthDtos.LoginRequest();
		req.setEmail("gone@gmail.com");
		req.setPassword("anypass");
		when(authenticationManager.authenticate(any())).thenReturn(null);
		when(userRepository.findByEmail("gone@gmail.com")).thenReturn(Optional.empty());

		assertThrows(RuntimeException.class, () -> userService.login(req));
	}

	@Test
	@DisplayName("login: disabled account → RuntimeException")
	void testLogin_disabledAccount_throws() {
		AuthDtos.LoginRequest req = new AuthDtos.LoginRequest();
		req.setEmail("test@gmail.com");
		req.setPassword("pass123");
		testUser.setEnabled(false);
		when(authenticationManager.authenticate(any())).thenReturn(null);
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));

		assertThrows(RuntimeException.class, () -> userService.login(req));
	}

	// ═══════════════════════════════════════════════════════════════════
	// PROFILE TESTS (3 tests)
	// ═══════════════════════════════════════════════════════════════════

	@Test
	@DisplayName("getProfile: existing user → returns complete profile")
	void testGetProfile_success() {
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));

		AuthDtos.UserProfileResponse profile = userService.getProfile("test@gmail.com");

		assertNotNull(profile);
		assertEquals("test@gmail.com", profile.getEmail());
		assertEquals("Test User", profile.getFullName());
		assertEquals("9876543210", profile.getMobileNumber());
		assertEquals("ROLE_USER", profile.getRole());
		assertTrue(profile.isEnabled());
		assertNotNull(profile.getCreatedAt());
	}

	@Test
	@DisplayName("getProfile: non-existent user → RuntimeException")
	void testGetProfile_notFound_throws() {
		when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());
		assertThrows(RuntimeException.class, () -> userService.getProfile("nobody@x.com"));
	}

	@Test
	@DisplayName("getProfileFromToken: extracts email from token and returns profile")
	void testGetProfileFromToken_success() {
		when(jwtUtil.extractUsername("some-jwt-token")).thenReturn("test@gmail.com");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));

		AuthDtos.UserProfileResponse profile = userService.getProfileFromToken("some-jwt-token");

		assertEquals("test@gmail.com", profile.getEmail());
		verify(jwtUtil).extractUsername("some-jwt-token");
	}

	// ═══════════════════════════════════════════════════════════════════
	// UPDATE PROFILE TESTS (3 tests)
	// ═══════════════════════════════════════════════════════════════════

	@Test
	@DisplayName("updateProfile: updates fullName successfully")
	void testUpdateProfile_fullName() {
		AuthDtos.UpdateProfileRequest req = new AuthDtos.UpdateProfileRequest();
		req.setFullName("Updated Name");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

		AuthDtos.UserProfileResponse result = userService.updateProfile("test@gmail.com", req);

		assertEquals("Updated Name", result.getFullName());
	}

	@Test
	@DisplayName("updateProfile: updates mobileNumber successfully")
	void testUpdateProfile_mobileNumber() {
		AuthDtos.UpdateProfileRequest req = new AuthDtos.UpdateProfileRequest();
		req.setMobileNumber("1111111111");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(userRepository.existsByMobileNumber("1111111111")).thenReturn(false);
		when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

		AuthDtos.UserProfileResponse result = userService.updateProfile("test@gmail.com", req);

		assertEquals("1111111111", result.getMobileNumber());
	}

	@Test
	@DisplayName("updateProfile: duplicate mobile → RuntimeException")
	void testUpdateProfile_duplicateMobile_throws() {
		AuthDtos.UpdateProfileRequest req = new AuthDtos.UpdateProfileRequest();
		req.setMobileNumber("9000000001");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(userRepository.existsByMobileNumber("9000000001")).thenReturn(true);

		assertThrows(RuntimeException.class, () -> userService.updateProfile("test@gmail.com", req));
	}

	// ═══════════════════════════════════════════════════════════════════
	// ADMIN REGISTRATION TESTS (2 tests)
	// ═══════════════════════════════════════════════════════════════════

	@Test
	@DisplayName("registerAdmin: success → role is ROLE_ADMIN")
	void testRegisterAdmin_success() {
		AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
		req.setFullName("Admin User");
		req.setEmail("admin@lpu.com");
		req.setPassword("admin123");
		req.setMobileNumber("9000000001");

		when(userRepository.existsByEmail("admin@lpu.com")).thenReturn(false);
		when(userRepository.existsByMobileNumber("9000000001")).thenReturn(false);
		when(passwordEncoder.encode("admin123")).thenReturn("encoded_admin");
		when(userRepository.save(any(User.class))).thenReturn(adminUser);
		when(userDetailsService.loadUserByUsername("admin@lpu.com"))
				.thenReturn(mockUserDetails("admin@lpu.com", "ROLE_ADMIN"));
		when(jwtUtil.generateToken(any(UserDetails.class))).thenReturn("admin-token");

		AuthDtos.AuthResponse response = userService.registerAdmin(req);

		assertEquals("ROLE_ADMIN", response.getRole());
		assertEquals("admin-token", response.getToken());
		assertEquals("admin@lpu.com", response.getEmail());
	}

	@Test
	@DisplayName("registerFirstAdmin: fails when admin already exists")
	void testRegisterFirstAdmin_alreadyExists_throws() {
		AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
		req.setEmail("admin2@lpu.com");
		req.setMobileNumber("9000000002");
		when(userRepository.countByRole(User.Role.ROLE_ADMIN)).thenReturn(1L);

		assertThrows(RuntimeException.class, () -> userService.registerFirstAdmin(req));
	}

	// ═══════════════════════════════════════════════════════════════════
	// PASSWORD RESET / UPDATE TESTS (5 tests)
	// ═══════════════════════════════════════════════════════════════════

	@Test
	@DisplayName("resetPassword: passwords match → saved and returns success message")
	void testResetPassword_success() {
		AuthDtos.ResetPasswordRequest req = new AuthDtos.ResetPasswordRequest();
		req.setEmail("test@gmail.com");
		req.setNewPassword("newPass123");
		req.setConfirmPassword("newPass123");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(passwordEncoder.encode("newPass123")).thenReturn("encodedNewPass");
		when(userRepository.save(any(User.class))).thenReturn(testUser);

		String result = userService.resetPassword(req);

		assertEquals("Password updated successfully", result);
		verify(userRepository).save(any(User.class));
		verify(passwordEncoder).encode("newPass123");
	}

	@Test
	@DisplayName("resetPassword: passwords don't match → RuntimeException before DB call")
	void testResetPassword_mismatch_throws() {
		AuthDtos.ResetPasswordRequest req = new AuthDtos.ResetPasswordRequest();
		req.setEmail("test@gmail.com");
		req.setNewPassword("abc123");
		req.setConfirmPassword("xyz999");

		assertThrows(RuntimeException.class, () -> userService.resetPassword(req));
		verify(userRepository, never()).findByEmail(anyString());
		verify(userRepository, never()).save(any());
	}

	@Test
	@DisplayName("forgotPassword: existing user → returns reset token")
	void testForgotPassword_success() {
		AuthDtos.ForgotPasswordRequest req = new AuthDtos.ForgotPasswordRequest();
		req.setEmail("test@gmail.com");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(userDetailsService.loadUserByUsername("test@gmail.com"))
				.thenReturn(mockUserDetails("test@gmail.com", "ROLE_USER"));
		when(jwtUtil.generateToken(any())).thenReturn("reset-token");

		String token = userService.forgotPassword(req);

		assertEquals("reset-token", token);
	}

	@Test
	@DisplayName("forgotPassword: non-existent user → RuntimeException")
	void testForgotPassword_notFound_throws() {
		AuthDtos.ForgotPasswordRequest req = new AuthDtos.ForgotPasswordRequest();
		req.setEmail("noone@x.com");
		when(userRepository.findByEmail("noone@x.com")).thenReturn(Optional.empty());

		assertThrows(RuntimeException.class, () -> userService.forgotPassword(req));
	}

	@Test
	@DisplayName("updatePassword: correct current password → updates successfully")
	void testUpdatePassword_success() {
		AuthDtos.UpdatePasswordRequest req = new AuthDtos.UpdatePasswordRequest();
		req.setCurrentPassword("oldPass");
		req.setNewPassword("newPass");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(passwordEncoder.matches("oldPass", "encoded_password")).thenReturn(true);
		when(passwordEncoder.encode("newPass")).thenReturn("encoded_new");
		when(userRepository.save(any())).thenReturn(testUser);

		String result = userService.updatePassword("test@gmail.com", req);

		assertEquals("Password updated successfully", result);
	}

	// ═══════════════════════════════════════════════════════════════════
	// ADMIN OPERATIONS TESTS (6 tests)
	// ═══════════════════════════════════════════════════════════════════

	@Test
	@DisplayName("getAllUsers: returns list of user profiles")
	void testGetAllUsers() {
		org.springframework.data.domain.Page<User> page = new org.springframework.data.domain.PageImpl<>(List.of(testUser, adminUser));
		when(userRepository.findAll(any(org.springframework.data.domain.Pageable.class))).thenReturn(page);

		com.lpu.user_service.dto.PaginatedResponse<AuthDtos.UserProfileResponse> users = userService.getAllUsers(0, 10, "id", "asc");

		assertEquals(2, users.getContent().size());
		assertEquals("test@gmail.com", users.getContent().get(0).getEmail());
		assertEquals("admin@lpu.com", users.getContent().get(1).getEmail());
	}

	@Test
	@DisplayName("getAllUsers: empty DB returns empty list")
	void testGetAllUsers_emptyList() {
		org.springframework.data.domain.Page<User> page = new org.springframework.data.domain.PageImpl<>(List.of());
		when(userRepository.findAll(any(org.springframework.data.domain.Pageable.class))).thenReturn(page);
		assertEquals(0, userService.getAllUsers(0, 10, "id", "asc").getContent().size());
	}

	@Test
	@DisplayName("getUserById: existing ID → returns profile")
	void testGetUserById_success() {
		when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

		AuthDtos.UserProfileResponse result = userService.getUserById(1L);

		assertEquals("Test User", result.getFullName());
		assertEquals(1L, result.getId());
	}

	@Test
	@DisplayName("deleteUser: existing user → deleted successfully")
	void testDeleteUser_success() {
		when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

		String result = userService.deleteUser(1L);

		assertEquals("User deleted successfully", result);
		verify(userRepository).delete(testUser);
	}

	@Test
	@DisplayName("toggleUserStatus: enabled → disabled")
	void testToggleUserStatus_enableToDisable() {
		testUser.setEnabled(true);
		when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
		when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

		AuthDtos.UserProfileResponse result = userService.toggleUserStatus(1L);

		assertFalse(result.isEnabled());
	}

	@Test
	@DisplayName("toggleUserStatus: disabled → enabled")
	void testToggleUserStatus_disableToEnable() {
		testUser.setEnabled(false);
		when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
		when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));

		AuthDtos.UserProfileResponse result = userService.toggleUserStatus(1L);

		assertTrue(result.isEnabled());
	}

	// ═══════════════════════════════════════════════════════════════════
	// UTILITY TESTS (3 tests)
	// ═══════════════════════════════════════════════════════════════════

	@Test
	@DisplayName("getUserCount: returns total count")
	void testGetUserCount() {
		when(userRepository.count()).thenReturn(42L);
		assertEquals(42L, userService.getUserCount());
	}

	@Test
	@DisplayName("searchByEmail: finds matching users")
	void testSearchByEmail_found() {
		org.springframework.data.domain.Page<User> page = new org.springframework.data.domain.PageImpl<>(List.of(testUser));
		when(userRepository.findByEmailContainingIgnoreCase(eq("test"), any(org.springframework.data.domain.Pageable.class))).thenReturn(page);

		com.lpu.user_service.dto.PaginatedResponse<AuthDtos.UserProfileResponse> results = userService.searchByEmail("test", 0, 10, "id", "asc");

		assertEquals(1, results.getContent().size());
		assertEquals("test@gmail.com", results.getContent().get(0).getEmail());
	}

	@Test
	@DisplayName("searchByEmail: no matches → empty list")
	void testSearchByEmail_notFound() {
		org.springframework.data.domain.Page<User> page = new org.springframework.data.domain.PageImpl<>(List.of());
		when(userRepository.findByEmailContainingIgnoreCase(eq("zzz"), any(org.springframework.data.domain.Pageable.class))).thenReturn(page);
		assertEquals(0, userService.searchByEmail("zzz", 0, 10, "id", "asc").getContent().size());
	}

	@Test
	@DisplayName("verifyEmailOtp: valid OTP enables user and returns token")
	void testVerifyEmailOtp_success() {
		testUser.setEnabled(false);
		testUser.setOtpCode("123456");
		testUser.setOtpExpiryAt(LocalDateTime.now().plusMinutes(5));
		AuthDtos.VerifyEmailOtpRequest req = new AuthDtos.VerifyEmailOtpRequest();
		req.setEmail("test@gmail.com");
		req.setOtp("123456");

		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
		when(userDetailsService.loadUserByUsername("test@gmail.com"))
				.thenReturn(mockUserDetails("test@gmail.com", "ROLE_USER"));
		when(jwtUtil.generateToken(any(UserDetails.class))).thenReturn("verified-token");

		AuthDtos.AuthResponse response = userService.verifyEmailOtp(req);

		assertEquals("verified-token", response.getToken());
		assertTrue(testUser.isEnabled());
		assertNull(testUser.getOtpCode());
	}

	@Test
	@DisplayName("verifyEmailOtp: already verified returns authenticated response")
	void testVerifyEmailOtp_alreadyVerified() {
		testUser.setEnabled(true);
		AuthDtos.VerifyEmailOtpRequest req = new AuthDtos.VerifyEmailOtpRequest();
		req.setEmail("test@gmail.com");
		req.setOtp("123456");

		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(userDetailsService.loadUserByUsername("test@gmail.com"))
				.thenReturn(mockUserDetails("test@gmail.com", "ROLE_USER"));
		when(jwtUtil.generateToken(any(UserDetails.class))).thenReturn("existing-token");

		assertEquals("Account is already verified", userService.verifyEmailOtp(req).getMessage());
	}

	@Test
	@DisplayName("verifyEmailOtp: invalid OTP states throw")
	void testVerifyEmailOtp_invalidStates() {
		AuthDtos.VerifyEmailOtpRequest req = new AuthDtos.VerifyEmailOtpRequest();
		req.setEmail("test@gmail.com");
		req.setOtp("123456");

		testUser.setEnabled(false);
		testUser.setOtpCode(null);
		testUser.setOtpExpiryAt(null);
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		assertThrows(RuntimeException.class, () -> userService.verifyEmailOtp(req));

		testUser.setOtpCode("123456");
		testUser.setOtpExpiryAt(LocalDateTime.now().minusMinutes(1));
		assertThrows(RuntimeException.class, () -> userService.verifyEmailOtp(req));

		testUser.setOtpExpiryAt(LocalDateTime.now().plusMinutes(5));
		req.setOtp("000000");
		assertThrows(RuntimeException.class, () -> userService.verifyEmailOtp(req));
	}

	@Test
	@DisplayName("resendEmailOtp: supports email mobile and verified flows")
	void testResendEmailOtp_flows() {
		testUser.setEnabled(false);
		AuthDtos.ResendEmailOtpRequest emailReq = new AuthDtos.ResendEmailOtpRequest();
		emailReq.setEmail("test@gmail.com");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
		when(emailOtpService.shouldExposeOtpInResponse()).thenReturn(true);

		assertTrue(userService.resendEmailOtp(emailReq).contains("Demo OTP:"));
		verify(emailOtpService, atLeastOnce()).sendAccountVerificationOtp(any(User.class));

		AuthDtos.ResendEmailOtpRequest mobileReq = new AuthDtos.ResendEmailOtpRequest();
		mobileReq.setMobileNumber("9876543210");
		when(userRepository.findByMobileNumber("9876543210")).thenReturn(Optional.of(testUser));
		assertTrue(userService.resendEmailOtp(mobileReq).contains("Verification OTP sent"));

		testUser.setEnabled(true);
		assertEquals("Account is already verified. Please login.", userService.resendEmailOtp(mobileReq));
	}

	@Test
	@DisplayName("resendEmailOtp: rejects empty lookup")
	void testResendEmailOtp_requiresEmailOrMobile() {
		assertThrows(RuntimeException.class, () -> userService.resendEmailOtp(new AuthDtos.ResendEmailOtpRequest()));
	}

	@Test
	@DisplayName("googleLogin: creates new user with generated mobile")
	void testGoogleLogin_createsUser() {
		AuthDtos.GoogleLoginRequest req = new AuthDtos.GoogleLoginRequest();
		req.setEmail("newuser@gmail.com");
		req.setName("New User");

		when(userRepository.findByEmail("newuser@gmail.com")).thenReturn(Optional.empty());
		when(passwordEncoder.encode("GOOGLE_LOGIN_NOPASS")).thenReturn("encoded-google");
		when(userRepository.existsByMobileNumber(anyString())).thenReturn(false);
		when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
			User saved = invocation.getArgument(0);
			saved.setId(10L);
			return saved;
		});
		when(userDetailsService.loadUserByUsername("newuser@gmail.com"))
				.thenReturn(mockUserDetails("newuser@gmail.com", "ROLE_USER"));
		when(jwtUtil.generateToken(any(UserDetails.class))).thenReturn("google-token");

		AuthDtos.AuthResponse response = userService.googleLogin(req);

		assertEquals("google-token", response.getToken());
		assertEquals("newuser@gmail.com", response.getEmail());
		verify(userRepository).save(argThat(user -> user.getMobileNumber().matches("9\\d{9}")));
	}

	@Test
	@DisplayName("googleLogin: existing enabled user logs in and disabled user throws")
	void testGoogleLogin_existingUserStates() {
		AuthDtos.GoogleLoginRequest req = new AuthDtos.GoogleLoginRequest();
		req.setEmail("test@gmail.com");
		req.setName("Test User");

		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(userDetailsService.loadUserByUsername("test@gmail.com"))
				.thenReturn(mockUserDetails("test@gmail.com", "ROLE_USER"));
		when(jwtUtil.generateToken(any(UserDetails.class))).thenReturn("google-token");
		assertEquals("google-token", userService.googleLogin(req).getToken());

		testUser.setEnabled(false);
		assertThrows(RuntimeException.class, () -> userService.googleLogin(req));
	}

	@Test
	@DisplayName("registerFirstAdmin: success creates initial admin")
	void testRegisterFirstAdmin_success() {
		AuthDtos.RegisterRequest req = new AuthDtos.RegisterRequest();
		req.setFullName("First Admin");
		req.setEmail("first@gmail.com");
		req.setPassword("admin123");
		req.setMobileNumber("9000000009");

		when(userRepository.countByRole(User.Role.ROLE_ADMIN)).thenReturn(0L);
		when(userRepository.existsByEmail("first@gmail.com")).thenReturn(false);
		when(userRepository.existsByMobileNumber("9000000009")).thenReturn(false);
		when(passwordEncoder.encode("admin123")).thenReturn("encoded");
		when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
			User saved = invocation.getArgument(0);
			saved.setId(11L);
			return saved;
		});
		when(userDetailsService.loadUserByUsername("first@gmail.com"))
				.thenReturn(mockUserDetails("first@gmail.com", "ROLE_ADMIN"));
		when(jwtUtil.generateToken(any(UserDetails.class))).thenReturn("first-admin-token");

		AuthDtos.AuthResponse response = userService.registerFirstAdmin(req);

		assertEquals("ROLE_ADMIN", response.getRole());
		assertEquals("first-admin-token", response.getToken());
	}

	@Test
	@DisplayName("updatePassword: wrong current password throws")
	void testUpdatePassword_wrongCurrentPassword() {
		AuthDtos.UpdatePasswordRequest req = new AuthDtos.UpdatePasswordRequest();
		req.setCurrentPassword("wrong");
		req.setNewPassword("newPass");
		when(userRepository.findByEmail("test@gmail.com")).thenReturn(Optional.of(testUser));
		when(passwordEncoder.matches("wrong", "encoded_password")).thenReturn(false);

		assertThrows(RuntimeException.class, () -> userService.updatePassword("test@gmail.com", req));
	}
}
