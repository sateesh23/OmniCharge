import api, { unwrap } from './api';

export const operatorService = {
  list: (params) => api.get('/api/operators', { params }).then(unwrap),
  byId: (id) => api.get(`/api/operators/${id}`).then(unwrap),
  plansByOperator: (id, params) => api.get(`/api/operators/${id}/plans`, { params }).then(unwrap),
  planById: (planId) => api.get(`/api/operators/plans/${planId}`).then(unwrap),
  plans: (params) => api.get('/api/operators/plans', { params }).then(unwrap),
  add: (body) => api.post('/api/operators/add', body).then(unwrap),
  addPlan: (id, body) => api.post(`/api/operators/${id}/plans/add`, body).then(unwrap),
  update: (id, body) => api.put(`/api/operators/${id}/update`, body).then(unwrap),
  updatePlan: (planId, body) => api.put(`/api/operators/plans/${planId}/update`, body).then(unwrap),
  activate: (id) => api.put(`/api/operators/${id}/activate`).then(unwrap),
  deactivate: (id) => api.delete(`/api/operators/${id}/deactivate`).then(unwrap),
  delete: (id) => api.delete(`/api/operators/${id}/delete`).then(unwrap),
  deletePlan: (planId) => api.delete(`/api/operators/plans/${planId}/delete`).then(unwrap),
  search: (params) => api.get('/api/operators/search', { params }).then(unwrap),
  count: () => api.get('/api/operators/count').then(unwrap),
};

export default operatorService;
