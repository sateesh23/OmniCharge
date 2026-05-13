import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import authService from '../../services/authService';
import { clearAuthStorage, getApiError, getStoredUser, setAuthStorage } from '../../services/api';

const authThunk = (type, call) => createAsyncThunk(type, async (payload, { rejectWithValue }) => {
  try {
    return await call(payload);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const loginUser = authThunk('auth/loginUser', authService.login);
export const registerUser = authThunk('auth/registerUser', authService.register);
export const registerFirstAdmin = authThunk('auth/registerFirstAdmin', authService.registerFirstAdmin);
export const registerAdminUser = authThunk('auth/registerAdminUser', authService.registerAdmin);
export const googleLoginUser = authThunk('auth/googleLoginUser', authService.googleLogin);
export const verifyRegistrationOtp = authThunk('auth/verifyRegistrationOtp', authService.verifyRegistrationOtp);
export const resendRegistrationOtp = authThunk('auth/resendRegistrationOtp', authService.resendRegistrationOtp);
export const sendLoginOtp = authThunk('auth/sendLoginOtp', authService.sendOtp);
export const verifyLoginOtp = authThunk('auth/verifyLoginOtp', authService.verifyOtp);
export const forgotPassword = authThunk('auth/forgotPassword', authService.forgotPassword);
export const resetPassword = authThunk('auth/resetPassword', authService.resetPassword);
export const fetchProfile = authThunk('auth/fetchProfile', authService.profile);
export const updateProfile = authThunk('auth/updateProfile', authService.updateProfile);
export const updatePassword = authThunk('auth/updatePassword', authService.updatePassword);

const initialState = {
  token: localStorage.getItem('token'),
  user: getStoredUser(),
  profile: null,
  status: 'idle',
  otpStatus: 'idle',
  error: null,
  message: null,
};

const applyAuth = (state, payload) => {
  const stored = setAuthStorage(payload);
  state.token = stored?.token ?? payload?.token ?? state.token;
  // Always replace user on successful login so Redux matches localStorage
  state.user = stored?.user ?? state.user ?? null;
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      clearAuthStorage();
      state.token = null;
      state.user = null;
      state.profile = null;
      state.status = 'idle';
      state.otpStatus = 'idle';
      state.error = null;
      state.message = null;
    },
    clearAuthFeedback: (state) => {
      state.error = null;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    const authFulfilled = [loginUser, registerFirstAdmin, registerAdminUser, googleLoginUser, verifyLoginOtp, verifyRegistrationOtp];
    authFulfilled.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.status = 'loading';
          state.error = null;
          state.message = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.status = 'succeeded';
          applyAuth(state, action.payload);
          state.message = action.payload?.message || 'Signed in successfully.';
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    });

    builder
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.message = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.message = action.payload?.message || 'Registration successful. Check your email for the OTP.';
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(resendRegistrationOtp.pending, (state) => {
        state.otpStatus = 'loading';
        state.error = null;
      })
      .addCase(resendRegistrationOtp.fulfilled, (state, action) => {
        state.otpStatus = 'sent';
        state.message = action.payload?.message || action.payload || 'OTP resent.';
      })
      .addCase(resendRegistrationOtp.rejected, (state, action) => {
        state.otpStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(sendLoginOtp.pending, (state) => {
        state.otpStatus = 'loading';
        state.error = null;
      })
      .addCase(sendLoginOtp.fulfilled, (state, action) => {
        state.otpStatus = 'sent';
        state.message = action.payload?.message || action.payload || 'OTP sent.';
      })
      .addCase(sendLoginOtp.rejected, (state, action) => {
        state.otpStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.message = action.payload;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.message = action.payload;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.profile = action.payload;
        state.user = {
          ...(state.user || {}),
          ...action.payload,
          userId: action.payload?.id ?? state.user?.userId,
          id: action.payload?.id ?? state.user?.id,
          name: action.payload?.fullName || state.user?.name,
        };
        localStorage.setItem('user', JSON.stringify(state.user));
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.profile = action.payload;
        const updated = setAuthStorage({ ...state.user, ...action.payload });
        state.user = updated.user;
        state.message = 'Profile updated successfully.';
      })

      .addCase(updatePassword.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.message = action.payload || 'Password updated successfully.';
      });

    [forgotPassword, resetPassword, fetchProfile, updateProfile, updatePassword].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.status = 'loading';
          state.error = null;
          state.message = null;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    });
  },
});

export const { logout, clearAuthFeedback } = authSlice.actions;
export default authSlice.reducer;
