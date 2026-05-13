import api, { unwrap, unwrapMessage } from './api';

function assertAuthPayload(data, fallbackMessage = 'Could not complete sign-in.') {
  if (data && typeof data === 'object' && typeof data.token === 'string' && data.token.length > 0) {
    return data;
  }
  const err = new Error(fallbackMessage);
  throw err;
}

export const authService = {
  register: (body) => api.post('/api/auth/register', body, { skipAuth: true }).then(unwrap),
  registerFirstAdmin: (body) => api.post('/api/auth/register-first-admin', body, { skipAuth: true }).then(unwrap),
  registerAdmin: (body) => api.post('/api/auth/register-admin', body).then(unwrap),
  login: (body) => api.post('/api/auth/login', body, { skipAuth: true }).then(unwrap),
  googleLogin: async (body) => {
    try {
      return assertAuthPayload(
        unwrap(await api.post('/api/auth/google-login', body, { skipAuth: true })),
        'Sign-in succeeded but server returned no token. Try again.',
      );
    } catch (error) {
      if ([403, 404, 405, 503].includes(error?.response?.status)) {
        try {
          return assertAuthPayload(
            unwrap(await api.post('/api/auth/oauth2/google-login', body, { skipAuth: true })),
            'Sign-in succeeded but server returned no token. Try again.',
          );
        } catch (fallbackError) {
          if ([403, 404, 405, 503].includes(fallbackError?.response?.status)) {
            // Direct user-service fallback when gateway discovery/routing is temporarily unavailable.
            return assertAuthPayload(
              unwrap(
                await api.post('http://localhost:8081/api/auth/google-login', body, { skipAuth: true }),
              ),
              'Sign-in succeeded but server returned no token. Try again.',
            );
          }
          throw fallbackError;
        }
      }
      throw error;
    }
  },
  verifyRegistrationOtp: (body) => api.post('/api/auth/verify-otp', body, { skipAuth: true }).then(unwrap),
  resendRegistrationOtp: (body) => api.post('/api/auth/resend-otp', body, { skipAuth: true }).then(unwrap),
  sendOtp: (body) => api.post('/api/auth/otp/send', body, { skipAuth: true }).then(unwrap),
  verifyOtp: (body) => api.post('/api/auth/otp/verify', body, { skipAuth: true }).then(unwrap),
  profile: () => api.get('/api/auth/profile').then(unwrap),
  updateProfile: (body) => api.put('/api/auth/update-profile', body).then(unwrap),
  forgotPassword: (body) => api.post('/api/auth/forgot-password', body, { skipAuth: true }).then(unwrapMessage),
  resetPassword: (body) => api.post('/api/auth/reset-password', body, { skipAuth: true }).then(unwrapMessage),
  updatePassword: (body) => api.put('/api/auth/update-password', body).then(unwrapMessage),
  users: (params) => api.get('/api/auth/users', { params }).then(unwrap),
  userById: (id) => api.get(`/api/auth/users/${id}`).then(unwrap),
  deleteUser: (id) => api.delete(`/api/auth/users/${id}`).then(unwrapMessage),
  toggleUserStatus: (id) => api.put(`/api/auth/users/${id}/toggle-status`).then(unwrap),
  usersCount: () => api.get('/api/auth/users/count').then(unwrap),
  searchUsers: (params) => api.get('/api/auth/users/search', { params }).then(unwrap),
};

export default authService;
