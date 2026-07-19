import api from './api';

const invoiceService = {
  create: (data) => api.post('/invoices', data),
  getAll: (params) => api.get('/invoices', { params }),
  getMyInvoices: (params) => api.get('/invoices/my-invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  updateStatus: (id, status) => api.put(`/invoices/${id}/status`, { status }),
  downloadPdf: async (id, filename) => {
    const res = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename || 'invoice.pdf');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};

export default invoiceService;
