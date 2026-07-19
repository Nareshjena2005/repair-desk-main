import api from './api';

const repairService = {
  create: (formData) =>
    api.post('/repairs', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getMyRequests: (params) => api.get('/repairs/my-requests', { params }),
  getAll: (params) => api.get('/repairs', { params }),
  getById: (id) => api.get(`/repairs/${id}`),
  assignTechnician: (id, technicianId) => api.put(`/repairs/${id}/assign`, { technicianId }),
  updateStatus: (id, status, note) => api.put(`/repairs/${id}/status`, { status, note }),
  addNote: (id, note) => api.post(`/repairs/${id}/notes`, { note }),
  updateCost: (id, data) => api.put(`/repairs/${id}/cost`, data),
  cancel: (id) => api.put(`/repairs/${id}/cancel`),
};

export default repairService;
