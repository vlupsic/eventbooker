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

export const categoriesApi = {
  list: (params) =>
    api.get('/api/categories', { params })
      .then((r) => toPaged(r, { page: params?.page, limit: params?.limit })),
  get: (id) => api.get(`/api/categories/${id}`).then(r => r.data.category),
  create: (payload) => api.post('/api/categories', payload).then(r => r.data.category),
  update: (id, payload) => api.put(`/api/categories/${id}`, payload).then(r => r.data.category),
  remove: (id) => api.delete(`/api/categories/${id}`).then(r => r.data),
};