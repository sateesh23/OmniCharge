import api, { unwrap } from './api';

export const paymentService = {
  initiate: (body) => api.post('/api/payments/initiate', body).then(unwrap),
  verifyOtp: (body) => api.post('/api/payments/verify-otp', body).then(unwrap),
  byId: (id) => api.get(`/api/payments/${id}`).then(unwrap),
  byUser: (userId, params) => api.get(`/api/payments/user/${userId}`, { params }).then(unwrap),
  byTransaction: (txnId) => api.get(`/api/payments/transaction/${txnId}`).then(unwrap),
  byRecharge: (rechargeId) => api.get(`/api/payments/recharge/${rechargeId}`).then(unwrap),
  byStatus: (status, params) => api.get(`/api/payments/status/${status}`, { params }).then(unwrap),
  byMethod: (method, params) => api.get(`/api/payments/method/${method}`, { params }).then(unwrap),
  list: (params) => api.get('/api/payments', { params }).then(unwrap),
  delete: (id) => api.delete(`/api/payments/${id}`).then(unwrap),
  count: () => api.get('/api/payments/count').then(unwrap),
  revenue: () => api.get('/api/payments/revenue').then(unwrap),
};

export default paymentService;
