import api from './api';

const technicianService = {
  getAll: (params) => api.get('/technicians', { params }),
  getById: (id) => api.get(`/technicians/${id}`),
  update: (id, data) => api.put(`/technicians/${id}`, data),
  delete: (id) => api.delete(`/technicians/${id}`),
  getMyRepairs: (params) => api.get('/technicians/my-repairs', { params }),
};

export default technicianService;
