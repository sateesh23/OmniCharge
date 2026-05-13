import api, { unwrap } from './api';

export const rechargeService = {
  initiate: (body) => api.post('/api/recharges/initiate', body).then(unwrap),
  byId: (id) => api.get(`/api/recharges/${id}`).then(unwrap),
  byUser: (userId, params) => api.get(`/api/recharges/user/${userId}`, { params }).then(unwrap),
  byMobile: (mobile, params) => api.get(`/api/recharges/mobile/${mobile}`, { params }).then(unwrap),
  cancel: (id) => api.put(`/api/recharges/${id}/cancel`).then(unwrap),
  updateStatus: (id, status) => api.put(`/api/recharges/${id}/status`, null, { params: { status } }).then(unwrap),
  byStatus: (status, params) => api.get(`/api/recharges/status/${status}`, { params }).then(unwrap),
  byOperator: (name, params) => api.get(`/api/recharges/operator/${name}`, { params }).then(unwrap),
  recent: () => api.get('/api/recharges/recent').then(unwrap),
  list: (params) => api.get('/api/recharges', { params }).then(unwrap),
  delete: (id) => api.delete(`/api/recharges/${id}`).then(unwrap),
  count: () => api.get('/api/recharges/count').then(unwrap),
  revenue: () => api.get('/api/recharges/revenue').then(unwrap),
};

export default rechargeService;
