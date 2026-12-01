import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'sweety_token';

let onUnauthorizedCallback = null;

export const setUnauthorizedHandler = (handler) => {
  onUnauthorizedCallback = handler;
};

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url ?? '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      onUnauthorizedCallback?.();
    }

    const message =
      error.response?.data?.error ||
      error.message ||
      'Something went wrong. Please try again.';

    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const readingsApi = {
  list: (date) =>
    api.get('/readings', { params: date ? { date } : undefined }).then((r) => r.data.readings),
  create: (payload) => api.post('/readings', payload).then((r) => r.data.reading),
  update: (id, payload) => api.put(`/readings/${id}`, payload).then((r) => r.data.reading),
  remove: (id) => api.delete(`/readings/${id}`).then((r) => r.data),
};

export const reportsApi = {
  get: (type, date) =>
    api.get(`/reports/${type}`, { params: date ? { date } : undefined }).then((r) => r.data),
};

export default api;
