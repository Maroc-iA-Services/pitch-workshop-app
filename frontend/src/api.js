import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Student endpoints
export const submitStudent = (data) => api.post('/api/students/submit', data);
export const getStudentPdfUrl = (id) => `${API_BASE}/api/students/${id}/pdf`;

// Admin endpoints
export const adminLogin = (password) => api.post('/api/admin/login', { password });

export const getStudents = (token, params = {}) =>
  api.get('/api/admin/students', { params: { token, ...params } });

export const getStudent = (token, id) =>
  api.get(`/api/admin/students/${id}`, { params: { token } });

export const deleteStudent = (token, id) =>
  api.delete(`/api/admin/students/${id}`, { params: { token } });

export const getStats = (token) =>
  api.get('/api/admin/stats', { params: { token } });

export const exportCsvUrl = (token) => `${API_BASE}/api/admin/export/csv?token=${token}`;
export const exportJsonUrl = (token) => `${API_BASE}/api/admin/export/json?token=${token}`;
export const exportAllPdfsUrl = (token) => `${API_BASE}/api/admin/export/all-pdfs?token=${token}`;

export default api;
