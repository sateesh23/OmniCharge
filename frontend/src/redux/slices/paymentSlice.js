import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import paymentService from '../../services/paymentService';
import rechargeService from '../../services/rechargeService';
import { getApiError } from '../../services/api';

const makeThunk = (type, call) => createAsyncThunk(type, async (payload, { rejectWithValue }) => {
  try {
    return await call(payload);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const initiateRecharge = makeThunk('payment/initiateRecharge', rechargeService.initiate);
export const initiatePayment = makeThunk('payment/initiatePayment', paymentService.initiate);
export const verifyOtp = createAsyncThunk('payment/verifyOtp', async (payload, { rejectWithValue, getState }) => {
  try {
    const payment = await paymentService.verifyOtp(payload);
    if (payment?.status === 'SUCCESS' && payment?.rechargeId) {
      await rechargeService.updateStatus(payment.rechargeId, 'SUCCESS');
    }
    return payment;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const paymentSlice = createSlice({
  name: 'payment',
  initialState: {
    recharge: null,
    paymentOtp: null,
    payment: null,
    transactionId: null,
    rechargeStatus: 'idle',
    paymentStatus: 'idle',
    otpStatus: 'idle',
    error: null,
  },
  reducers: {
    resetPaymentFlow: (state) => {
      state.recharge = null;
      state.paymentOtp = null;
      state.payment = null;
      state.transactionId = null;
      state.rechargeStatus = 'idle';
      state.paymentStatus = 'idle';
      state.otpStatus = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initiateRecharge.pending, (state) => {
        state.rechargeStatus = 'loading';
        state.error = null;
      })
      .addCase(initiateRecharge.fulfilled, (state, action) => {
        state.rechargeStatus = 'succeeded';
        state.recharge = action.payload;
      })
      .addCase(initiateRecharge.rejected, (state, action) => {
        state.rechargeStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(initiatePayment.pending, (state) => {
        state.paymentStatus = 'loading';
        state.error = null;
      })
      .addCase(initiatePayment.fulfilled, (state, action) => {
        state.paymentStatus = 'succeeded';
        state.paymentOtp = action.payload;
        state.transactionId = action.payload?.transactionId;
      })
      .addCase(initiatePayment.rejected, (state, action) => {
        state.paymentStatus = 'failed';
        state.error = action.payload;
      })
      .addCase(verifyOtp.pending, (state) => {
        state.otpStatus = 'loading';
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.otpStatus = 'succeeded';
        state.payment = action.payload;
        state.transactionId = action.payload?.transactionId || state.transactionId;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.otpStatus = 'failed';
        state.error = action.payload;
      });
  },
});

export const { resetPaymentFlow } = paymentSlice.actions;
export default paymentSlice.reducer;
