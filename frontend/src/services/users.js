import { api } from './api';

function toPaged(r, fallback = {}) {
  const data = r?.data?.data || [];
  const meta = r?.data?.meta || {};
  return {
    items: data,
    totalPages: meta.pageCount ?? fallback.totalPages ?? 1,
    total: meta.total ?? fallback.total ?? data.length ?? 0,
    page: meta.page ?? fallback.page ?? 1,
    limit: meta.limit ?? fallback.limit ?? 10,
  };
}

export const usersApi = {
  list: (params) =>
    api.get('/api/users', { params })
      .then((r) => toPaged(r, { page: params?.page, limit: params?.limit })),
  get: (id) => api.get(`/api/users/${id}`).then(r => r.data.user),
  create: (payload) => api.post('/api/users', payload).then(r => r.data.user),
  update: (id, payload) => api.put(`/api/users/${id}`, payload).then(r => r.data.user),
  setStatus: (id, status) => api.patch(`/api/users/${id}/status`, { status }).then(r => r.data.user),
  activate: (id) => api.patch(`/api/users/${id}/status`, { status: 'active' }).then(r => r.data.user),
  deactivate: (id) => api.patch(`/api/users/${id}/status`, { status: 'inactive' }).then(r => r.data.user),
  remove: (id) => api.delete(`/api/users/${id}`).then(r => r.data),
};