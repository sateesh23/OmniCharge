import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const publicAuthPaths = [
  '/api/auth/register',
  '/api/auth/login',
  '/api/auth/register-first-admin',
  '/api/auth/google-login',
  '/api/auth/oauth2/google-login',
  '/api/auth/verify-otp',
  '/api/auth/resend-otp',
  '/api/auth/otp/send',
  '/api/auth/otp/verify',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
];

const isPublicAuthRequest = (config) => {
  if (config?.skipAuth) return true;
  const url = config?.url || '';
  return publicAuthPaths.some((path) => url === path || url.endsWith(path));
};

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

export const setAuthStorage = (payload) => {
  if (!payload) return;
  const token = payload.token || payload.accessToken;
  if (token) localStorage.setItem('token', token);

  const user = {
    userId: payload.userId ?? payload.id,
    id: payload.userId ?? payload.id,
    email: payload.email,
    fullName: payload.fullName || payload.name,
    name: payload.fullName || payload.name,
    role: payload.role || 'ROLE_USER',
    mobileNumber: payload.mobileNumber,
  };

  if (user.email || user.userId) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  return { token, user };
};

export const clearAuthStorage = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const unwrap = (response) => {
  const body = response?.data;
  if (body && typeof body === 'object' && 'data' in body) {
    return body.data;
  }
  return body;
};

export const unwrapMessage = (response) => response?.data?.message || 'Done';

export const pageParams = ({
  page = 0,
  size = 10,
  sortBy,
  dir,
  status,
  method,
  name,
  email,
} = {}) => {
  const params = { page, size };
  if (sortBy) params.sortBy = sortBy;
  if (dir) params.dir = dir;
  if (status) params.status = status;
  if (method) params.method = method;
  if (name) params.name = name;
  if (email) params.email = email;
  return params;
};

export const getApiError = (error, fallback = 'Request failed.') => {
  const data = error?.response?.data;
  
  // Handle validation errors with field-level details
  if (data?.data && typeof data.data === 'object' && !Array.isArray(data.data)) {
    const fieldErrors = Object.entries(data.data)
      .map(([field, msg]) => `${field}: ${msg}`)
      .join(' | ');
    if (fieldErrors) return fieldErrors;
  }
  
  // Handle other error responses
  return (
    data?.message
    || data?.error
    || (typeof data?.data === 'string' ? data.data : null)
    || error?.message
    || fallback
  );
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && !isPublicAuthRequest(config)) {
    config.headers.Authorization = `Bearer ${token}`;
  } else if (config.headers?.Authorization) {
    delete config.headers.Authorization;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const path = window.location.pathname;
    const isAuthPage = ['/login', '/register', '/forgot-password', '/reset-password'].includes(path);

    if (status === 401 && !isAuthPage) {
      clearAuthStorage();
      window.location.assign('/login');
    }

    const isAuthRequest = isPublicAuthRequest(error?.config);

    if (status === 403 && !isAuthPage && !isAuthRequest && !path.startsWith('/dashboard')) {
      window.location.assign('/dashboard');
    }

    return Promise.reject(error);
  },
);

export default api;
