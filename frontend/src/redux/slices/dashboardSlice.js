import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import authService from '../../services/authService';
import operatorService from '../../services/operatorService';
import paymentService from '../../services/paymentService';
import rechargeService from '../../services/rechargeService';
import notificationService from '../../services/notificationService';
import { getApiError } from '../../services/api';

export const fetchDashboardStats = createAsyncThunk('dashboard/fetchDashboardStats', async (_, { rejectWithValue }) => {
  try {
    const [users, operators, recharges, payments, paymentRevenue, rechargeRevenue, notifications] = await Promise.allSettled([
      authService.usersCount(),
      operatorService.count(),
      rechargeService.count(),
      paymentService.count(),
      paymentService.revenue(),
      rechargeService.revenue(),
      notificationService.count(),
    ]);

    const value = (result, fallback = 0) => (result.status === 'fulfilled' ? result.value : fallback);
    return {
      users: value(users),
      operators: value(operators),
      recharges: value(recharges),
      payments: value(payments),
      paymentRevenue: value(paymentRevenue, {}),
      rechargeRevenue: value(rechargeRevenue, {}),
      notifications: value(notifications),
    };
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: null,
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export default dashboardSlice.reducer;
