import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE + '/',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const userData = JSON.parse(localStorage.getItem('user') || '{}');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers['X-Test-User'] = `${userData.id}:${userData.role}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (studentId, password) => 
    api.post('/api/auth/login.php', { student_id: studentId, password }),
  register: (userData) => 
    api.post('/api/auth/register.php', userData),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

export const dashboardService = {
  getStats: () => api.get('/api/dashboard/stats.php'),
};

export const walletService = {
  getBalance: () => api.get('/api/wallet/balance.php'),
  getTransactions: (page = 1) => api.get(`/api/wallet/transactions.php?page=${page}`),
};

export const resourceService = {
  upload: (formData) => api.post('/api/resources/upload.php', formData),
  search: (params) => api.get('/api/resources/search.php', { params }),
  getMyUploads: () => api.get('/api/resources/my-uploads.php'),
  download: (id) => api.get(`/api/files/download.php?id=${id}`, { responseType: 'blob' }),
};

export const userService = {
  getProfile: () => api.get('/api/user/profile.php'),
  updateProfile: (data) => api.put('/api/user/update-profile.php', data),
  changePassword: (data) => api.put('/api/user/change-password.php', data),
};

export default api;
