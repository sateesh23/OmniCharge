import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import operatorReducer from './slices/operatorSlice';
import rechargeReducer from './slices/rechargeSlice';
import paymentReducer from './slices/paymentSlice';
import notificationReducer from './slices/notificationSlice';
import dashboardReducer from './slices/dashboardSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    operator: operatorReducer,
    recharge: rechargeReducer,
    payment: paymentReducer,
    notification: notificationReducer,
    dashboard: dashboardReducer,
  },
});

export default store;
