import axios from 'axios';
import { getAuthToken, clearAuthToken } from '../utils/authToken';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

const isAuthFailure = (error) => {
  const status = error.response?.status;
  const msg = (error.response?.data?.message || '').toLowerCase();
  if (status === 401) return true;
  if (status === 403) {
    return (
      msg.includes('not authenticated') ||
      msg.includes('login again') ||
      msg.includes('session expired') ||
      msg.includes('please login')
    );
  }
  return false;
};

api.interceptors.request.use(
  (config) => {
    config.withCredentials = true;

    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    if (response.data && response.data.success === true && response.data.data !== undefined) {
      response.data = response.data.data;
    }
    return response;
  },
  (error) => {
    if (isAuthFailure(error)) {
      clearAuthToken('both');
      window.dispatchEvent(new Event('auth:unauthorized'));

      const isAdminRoute =
        typeof window !== 'undefined' &&
        window.location.pathname.startsWith('/admin');
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = isAdminRoute ? '/admin/login' : '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  adminLogin: (credentials) => api.post('/auth/admin-login', credentials),
  verifyOTP: (data) => api.post('/auth/verify-otp', data),
  resendOTP: (data) => api.post('/auth/resend-otp', data),
  verifyEmail: (data) => api.post('/auth/verify-email', data),
  resendVerification: (data) => api.post('/auth/resend-verification', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  changePassword: (data) => api.put('/auth/change-password', data),
  deleteAccount: () => api.delete('/auth/profile'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (token, data) => api.post(`/auth/reset-password/${token}`, data),
  // For multipart: don't set Content-Type — browser sets it automatically with boundary
  uploadAvatar: (formData, config) => api.post('/auth/upload-avatar', formData, config),
};

// Favorites API
export const favoritesAPI = {
  getAll: () => api.get('/favorites'),
  add: (carId) => api.post('/favorites', { carId }),
  remove: (carId) => api.delete(`/favorites/${carId}`),
};

// Cart API
export const cartAPI = {
  getCart: (userId) => api.get(`/cart/${userId}`),
  add: (data) => api.post('/cart', data),
  remove: (carId) => api.delete(`/cart/${carId}`),
  clear: (userId) => api.delete(`/cart/clear/${userId}`)
};

// User API
export const userAPI = {
  getDashboardStats: () => api.get('/users/dashboard-stats'),
  getActivityTimeline: (limit) => api.get(`/users/activity?limit=${limit || 5}`),
  getTodaySummary: () => api.get('/users/today-summary'),
};

// Cars API
export const carsAPI = {
  getAll: () => api.get('/cars'),
  getById: (id) => api.get(`/cars/${id}`),
  create: (carData, config) => api.post('/cars', carData, config),
  update: (id, carData, config) => api.put(`/cars/${id}`, carData, config),
  delete: (id) => api.delete(`/cars/${id}`),
  uploadImages: (formData, config) => api.post('/cars/upload-images', formData, config),
  uploadReport: (carId, formData, config) => api.post(`/cars/upload-report/${carId}`, formData, config),
  deleteReport: (carId) => api.delete(`/cars/report/${carId}`),
};

// Orders API
export const ordersAPI = {
  getAll: () => api.get('/orders'),
  getMy: () => api.get('/orders/my'),
  getById: (id) => api.get(`/orders/${id}`),
  create: (orderData) => api.post('/orders', orderData),
  checkout: (checkoutData) => api.post('/orders/checkout', checkoutData),
  update: (id, orderData) => api.put(`/orders/${id}`, orderData),
  delete: (id) => api.delete(`/orders/${id}`),
  uploadDocs: (id, formData, config) => api.post(`/orders/${id}/documents`, formData, config),
  downloadInvoice: (id) => api.get(`/orders/${id}/invoice`, { responseType: 'blob' }),
};

// Admin API
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAnalytics: () => api.get('/admin/analytics'),
  getReportsSummary: (timeframe) => api.get(`/admin/reports/summary?timeframe=${timeframe || 'all'}`),
  exportReport: (type, timeframe) => api.get(`/admin/reports/export/${type}?timeframe=${timeframe || 'all'}`, { responseType: 'blob' }),
  getMonthlyReport: (year) => api.get(`/admin/reports/monthly?year=${year || new Date().getFullYear()}`),
  getAllUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
};

// Appointments API
export const appointmentsAPI = {
  getAll: () => api.get('/appointments'),
  getMy: () => api.get('/appointments/my'),
  getMyBookings: (status) => api.get(`/appointments/my-bookings?status=${status || 'upcoming'}`),
  getById: (id) => api.get(`/appointments/${id}`),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  cancel: (id) => api.put(`/appointments/${id}`, { status: 'cancelled' }),
  delete: (id) => api.delete(`/appointments/${id}`),
};

// Services API
export const servicesAPI = {
  getAll: () => api.get('/services'),
  getById: (id) => api.get(`/services/${id}`),
  create: (serviceData) => api.post('/services', serviceData),
  update: (id, serviceData) => api.put(`/services/${id}`, serviceData),
  delete: (id) => api.delete(`/services/${id}`),
};

// Payments API
export const paymentsAPI = {
  getAll: (params) => api.get('/payments', { params }),
  getStats: () => api.get('/payments/stats'),
  getById: (id) => api.get(`/payments/${id}`),
  create: (paymentData) => api.post('/payments', paymentData),
  update: (id, paymentData) => api.put(`/payments/${id}`, paymentData),
  createPaymentIntent: (data) => api.post('/payments/create-intent', data),
  confirmPayment: (data) => api.post('/payments/confirm', data),
};

// Leads API
export const leadsAPI = {
  getAll: () => api.get('/leads'),
  getById: (id) => api.get(`/leads/${id}`),
  create: (leadData) => api.post('/leads', leadData),
  update: (id, leadData) => api.put(`/leads/${id}`, leadData),
  delete: (id) => api.delete(`/leads/${id}`),
};

// Inquiries API
export const inquiriesAPI = {
  submit: (data) => api.post('/inquiries', data),
  getAll: () => api.get('/inquiries'),
  getMy: (limit) => api.get(`/inquiries/my?limit=${limit || 3}`),
  update: (id, data) => api.put(`/inquiries/${id}`, data),
  delete: (id) => api.delete(`/inquiries/${id}`),
};

// Vehicle Expense API — per-car cost tracking
export const vehicleExpensesAPI = {
  getAll: () => api.get('/vehicle-expenses'),
  getSummary: () => api.get('/vehicle-expenses/summary'),
  getByCar: (carId) => api.get(`/vehicle-expenses/car/${carId}`),
  create: (data) => api.post('/vehicle-expenses', data),
  update: (id, data) => api.put(`/vehicle-expenses/${id}`, data),
  delete: (id) => api.delete(`/vehicle-expenses/${id}`),
};

// Reviews API
export const reviewsAPI = {
  getCarReviews: (carId) => api.get(`/reviews/car/${carId}`),
  addReview: (reviewData) => api.post('/reviews', reviewData),
};

// Employees API
export const employeesAPI = {
  getAll:   ()              => api.get('/employees'),
  getById:  (id)            => api.get(`/employees/${id}`),
  create:   (data, config)  => api.post('/employees', data, config),
  update:   (id, data, config) => api.put(`/employees/${id}`, data, config),
  delete:   (id)            => api.delete(`/employees/${id}`),
};

// Expenses API
export const expensesAPI = {
  getAll: () => api.get('/expenses'),
  getById: (id) => api.get(`/expenses/${id}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

// Salaries API
export const salariesAPI = {
  getAll:   ()         => api.get('/salaries'),
  getById:  (id)       => api.get(`/salaries/${id}`),
  create:   (data)     => api.post('/salaries', data),
  update:   (id, data) => api.put(`/salaries/${id}`, data),
  delete:   (id)       => api.delete(`/salaries/${id}`),
};

// Analytics API
export const analyticsAPI = {
  getSummary:            (period) => api.get(`/analytics/summary?period=${period}`),
  getMonthlyRevenue:     (year)   => api.get(`/analytics/monthly-revenue?year=${year}`),
  getPaymentMethods:     (period) => api.get(`/analytics/payment-methods?period=${period}`),
  getOrderStatus:        (period) => api.get(`/analytics/order-status?period=${period}`),
  getCustomerGrowth:     (year)   => api.get(`/analytics/customer-growth?year=${year}`),
  getTopCars:            (period) => api.get(`/analytics/top-cars?period=${period}`),
  getPerformanceSummary: (period) => api.get(`/analytics/performance-summary?period=${period}`),
  getSalesFunnel:        (period) => api.get(`/analytics/sales-funnel?period=${period}`),
  getRecentActivity:     (limit)  => api.get(`/analytics/recent-activity?limit=${limit || 10}`),
};

// Reports API
export const reportsAPI = {
  getSummary:        (period) => api.get(`/reports/summary?period=${period}`),
  getMonthly:        (year)   => api.get(`/reports/monthly?year=${year}`),
  getTopCars:        (period) => api.get(`/reports/top-cars?period=${period}`),
  getOrdersBreakdown:(params) => api.get('/reports/orders-breakdown', { params }),
  exportCSV:         (type, params) => api.get(`/reports/export/${type}`, { params, responseType: 'blob' }),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRevenueChart: (year) => api.get(`/dashboard/revenue-chart?year=${year || new Date().getFullYear()}`),
  getRecentOrders: () => api.get('/dashboard/recent-orders'),
  getRecentCustomers: () => api.get('/dashboard/recent-customers'),
  getTodaySummary: () => api.get('/dashboard/today-summary'),
  getRecentActivity: () => api.get('/dashboard/recent-activity'),
  getCarStatus: () => api.get('/dashboard/car-status'),
};

// Search API
export const searchAPI = {
  globalSearch: (query, limit) => api.get(`/search?q=${query}&limit=${limit || 3}`)
};

// Notifications API
export const notificationsAPI = {
  getAll: (limit) => api.get(`/notifications?limit=${limit || 20}`),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// Parts API (user-facing)
export const partsAPI = {
  getAll:            (params) => api.get('/parts', { params }),
  order:             (data)   => api.post('/parts/order', data),
  confirmStripe:     (data)   => api.post('/parts/confirm-stripe', data),
  getMyOrders:       ()       => api.get('/parts/my-orders'),
  getAllOrders:       ()       => api.get('/parts/orders'),
  updateOrderStatus: (id, data) => api.put(`/parts/orders/${id}`, data),
};

// Warranties API
export const warrantiesAPI = {
  getMy: () => api.get('/warranties/my'),
};

export default api;
