import api, { unwrap } from './api';

export const notificationService = {
  send: (body) => api.post('/api/notifications/send', body).then(unwrap),
  byId: (id) => api.get(`/api/notifications/${id}`).then(unwrap),
  byUser: (userId) => api.get(`/api/notifications/user/${userId}`).then(unwrap),
  byMobile: (mobile) => api.get(`/api/notifications/mobile/${mobile}`).then(unwrap),
  byType: (type) => api.get(`/api/notifications/type/${type}`).then(unwrap),
  unreadByUser: (userId) => api.get(`/api/notifications/unread/user/${userId}`).then(unwrap),
  unreadCount: (userId) => api.get(`/api/notifications/unread/count/${userId}`).then(unwrap),
  markRead: (id) => api.put(`/api/notifications/${id}/mark-read`).then(unwrap),
  delete: (id) => api.delete(`/api/notifications/${id}`).then(unwrap),
  clearUser: (userId) => api.delete(`/api/notifications/user/${userId}/clear`).then(unwrap),
  list: () => api.get('/api/notifications').then(unwrap),
  count: () => api.get('/api/notifications/count').then(unwrap),
};

export default notificationService;
