import api from './axios'

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login:         (data)   => api.post('/auth/login', data),
  logout:        ()       => api.post('/auth/logout'),
  profile:       ()       => api.get('/auth/profile'),
  updateProfile: (data)   => api.put('/auth/profile', data),
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const dashboardApi = {
  stats: () => api.get('/dashboard'),
}

// ── Utilisateurs ──────────────────────────────────────────────────────────────
export const usersApi = {
  list:         (params)   => api.get('/users', { params }),
  get:          (id)       => api.get(`/users/${id}`),
  create:       (data)     => api.post('/users', data),
  update:       (id, data) => api.put(`/users/${id}`, data),
  delete:       (id)       => api.delete(`/users/${id}`),
  toggleStatus: (id)       => api.patch(`/users/${id}/toggle-status`),
}

// ── Catégories ────────────────────────────────────────────────────────────────
export const categoriesApi = {
  list:   (params)   => api.get('/categories', { params }),
  get:    (id)       => api.get(`/categories/${id}`),
  create: (data)     => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id)       => api.delete(`/categories/${id}`),
}

// ── Matériels ─────────────────────────────────────────────────────────────────
export const materialsApi = {
  list:   (params)   => api.get('/materials', { params }),
  get:    (id)       => api.get(`/materials/${id}`),
  create: (data)     => api.post('/materials', data),
  update: (id, data) => api.put(`/materials/${id}`, data),
  delete: (id)       => api.delete(`/materials/${id}`),
}

// ── Emprunts ──────────────────────────────────────────────────────────────────
export const loansApi = {
  list:   (params) => api.get('/loans', { params }),
  get:    (id)     => api.get(`/loans/${id}`),
  create: (data)   => api.post('/loans', data),
  return: (id)     => api.patch(`/loans/${id}/return`),
}