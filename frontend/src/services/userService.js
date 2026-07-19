import api from './api';

const userService = {
  updateProfile: (data) => api.put('/users/profile', data),
  getCustomers: (params) => api.get('/users/customers', { params }),
  getById: (id) => api.get(`/users/${id}`),
  toggleStatus: (id) => api.put(`/users/${id}/status`),
  delete: (id) => api.delete(`/users/${id}`),
};

export default userService;
