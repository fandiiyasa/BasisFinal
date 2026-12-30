import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error.response?.data || error);
  }
);

// API methods
export const pelangganAPI = {
  getAll: () => api.get('/pelanggan'),
  getById: (id) => api.get(`/pelanggan/${id}`),
  create: (data) => api.post('/pelanggan', data),
  update: (id, data) => api.put(`/pelanggan/${id}`, data),
  delete: (id) => api.delete(`/pelanggan/${id}`),
};

export const barberAPI = {
  getAll: (status) => api.get('/barber', { params: { status } }),
  getById: (id) => api.get(`/barber/${id}`),
  create: (data) => api.post('/barber', data),
  update: (id, data) => api.put(`/barber/${id}`, data),
  delete: (id) => api.delete(`/barber/${id}`),
};

export const layananAPI = {
  getAll: () => api.get('/layanan'),
  getById: (id) => api.get(`/layanan/${id}`),
  create: (data) => api.post('/layanan', data),
  update: (id, data) => api.put(`/layanan/${id}`, data),
  delete: (id) => api.delete(`/layanan/${id}`),
};

export const bookingAPI = {
  getAll: (params) => api.get('/booking', { params }),
  getById: (id) => api.get(`/booking/${id}`),
  checkAvailability: (barber_id, jadwal) => 
    api.get('/booking/availability/check', { params: { barber_id, jadwal } }),
  create: (data) => api.post('/booking', data),
  updateStatus: (id, status) => api.put(`/booking/${id}/status`, { status }),
  delete: (id) => api.delete(`/booking/${id}`),
};

export const pembayaranAPI = {
  getAll: () => api.get('/pembayaran'),
  getById: (id) => api.get(`/pembayaran/${id}`),
  getByBookingId: (booking_id) => api.get(`/pembayaran/booking/${booking_id}`),
  create: (data) => api.post('/pembayaran', data),
  delete: (id) => api.delete(`/pembayaran/${id}`),
};

export default api;
