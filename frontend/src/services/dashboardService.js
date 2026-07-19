import api from './api';

const dashboardService = {
  getAdminStats: () => api.get('/dashboard/admin'),
  getCustomerStats: () => api.get('/dashboard/customer'),
  getTechnicianStats: () => api.get('/dashboard/technician'),
};

export default dashboardService;
