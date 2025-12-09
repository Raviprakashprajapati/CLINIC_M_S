import axios from 'axios';

const API_URL = '/api';

// Appointments
export const appointmentAPI = {
  create: (data) => axios.post(`${API_URL}/appointments`, data),
  getMyAppointments: () => axios.get(`${API_URL}/appointments/my-appointments`),
  getDoctorAppointments: (params) => axios.get(`${API_URL}/appointments/doctor-appointments`, { params }),
  getAll: (params) => axios.get(`${API_URL}/appointments`, { params }),
  getById: (id) => axios.get(`${API_URL}/appointments/${id}`),
  update: (id, data) => axios.put(`${API_URL}/appointments/${id}`, data),
  cancel: (id, reason) => axios.put(`${API_URL}/appointments/${id}/cancel`, { cancellationReason: reason }),
  delete: (id) => axios.delete(`${API_URL}/appointments/${id}`)
};

// Slots
export const slotAPI = {
  create: (data) => axios.post(`${API_URL}/slots`, data),
  createBulk: (slots) => axios.post(`${API_URL}/slots/bulk`, { slots }),
  getAll: (params) => axios.get(`${API_URL}/slots`, { params }),
  getMySlots: (params) => axios.get(`${API_URL}/slots/my-slots`, { params }),
  update: (id, data) => axios.put(`${API_URL}/slots/${id}`, data),
  delete: (id) => axios.delete(`${API_URL}/slots/${id}`)
};

// Users
export const userAPI = {
  getAll: (params) => axios.get(`${API_URL}/users`, { params }),
  getDoctors: (params) => axios.get(`${API_URL}/users/doctors`, { params }),
  getById: (id) => axios.get(`${API_URL}/users/${id}`),
  update: (id, data) => axios.put(`${API_URL}/users/${id}`, data),
  delete: (id) => axios.delete(`${API_URL}/users/${id}`)
};

// Patient Records
export const recordAPI = {
  create: (data) => axios.post(`${API_URL}/records`, data),
  getMyRecords: () => axios.get(`${API_URL}/records/my-records`),
  getDoctorRecords: (params) => axios.get(`${API_URL}/records/doctor-records`, { params }),
  getAll: (params) => axios.get(`${API_URL}/records`, { params }),
  getById: (id) => axios.get(`${API_URL}/records/${id}`),
  update: (id, data) => axios.put(`${API_URL}/records/${id}`, data),
  delete: (id) => axios.delete(`${API_URL}/records/${id}`)
};

export default {
  appointmentAPI,
  slotAPI,
  userAPI,
  recordAPI
};
