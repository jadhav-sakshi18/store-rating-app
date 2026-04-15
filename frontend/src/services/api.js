import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error.response?.data?.message || error.message);
  }
);

// Auth endpoints
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  signup: (userData) => api.post('/auth/signup', userData),
  logout: () => api.post('/auth/logout'),
};

// Admin endpoints
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (filters = {}, sort = {}) => api.get('/admin/users', { params: { ...filters, ...sort } }),
  getStores: (filters = {}, sort = {}) => api.get('/admin/stores', { params: { ...filters, ...sort } }),
  addUser: (userData) => api.post('/admin/users', userData),
  addStore: (storeData) => api.post('/admin/stores', storeData),
  getUserDetails: (userId) => api.get(`/admin/users/${userId}`),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  deleteStore: (storeId) => api.delete(`/admin/stores/${storeId}`),
};

// User endpoints
export const userAPI = {
  getStores: (searchTerm = '', filters = {}, sort = {}) =>
    api.get('/user/stores', { params: { search: searchTerm, ...filters, ...sort } }),
  submitRating: (storeId, rating) => api.post(`/user/ratings/${storeId}`, { rating }),
  updateRating: (storeId, rating) => api.put(`/user/ratings/${storeId}`, { rating }),
  updatePassword: (oldPassword, newPassword) =>
    api.put('/user/password', { oldPassword, newPassword }),
  getUserProfile: () => api.get('/user/profile'),
};

// Store Owner endpoints
export const storeOwnerAPI = {
  getDashboard: () => api.get('/store-owner/dashboard'),
  getRatings: (filters = {}, sort = {}) =>
    api.get('/store-owner/ratings', { params: { ...filters, ...sort } }),
  updatePassword: (oldPassword, newPassword) =>
    api.put('/store-owner/password', { oldPassword, newPassword }),
};

export default api;