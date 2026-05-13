import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import rechargeService from '../../services/rechargeService';
import { getApiError } from '../../services/api';

const makeThunk = (type, call) => createAsyncThunk(type, async (payload, { rejectWithValue }) => {
  try {
    return await call(payload);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const listFrom = (payload) => payload?.content || (Array.isArray(payload) ? payload : []);

export const fetchUserRecharges = makeThunk('recharge/fetchUserRecharges', ({ userId, params = {} }) => rechargeService.byUser(userId, params));
export const fetchRecentRecharges = makeThunk('recharge/fetchRecentRecharges', rechargeService.recent);
export const fetchAllRecharges = makeThunk('recharge/fetchAllRecharges', (params = {}) => rechargeService.list(params));
export const fetchRechargesByStatus = makeThunk('recharge/fetchRechargesByStatus', ({ status, params = {} }) => rechargeService.byStatus(status, params));
export const fetchRechargesByOperator = makeThunk('recharge/fetchRechargesByOperator', ({ name, params = {} }) => rechargeService.byOperator(name, params));
export const fetchRechargesByMobile = makeThunk('recharge/fetchRechargesByMobile', ({ mobile, params = {} }) => rechargeService.byMobile(mobile, params));

const rechargeSlice = createSlice({
  name: 'recharge',
  initialState: {
    items: [],
    recent: [],
    page: null,
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    [fetchUserRecharges, fetchAllRecharges, fetchRechargesByStatus, fetchRechargesByOperator, fetchRechargesByMobile].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.status = 'loading';
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.status = 'succeeded';
          state.items = listFrom(action.payload);
          state.page = action.payload;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    });

    builder.addCase(fetchRecentRecharges.fulfilled, (state, action) => {
      state.recent = listFrom(action.payload);
    });
  },
});

export default rechargeSlice.reducer;
