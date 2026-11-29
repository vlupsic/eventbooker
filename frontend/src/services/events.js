import { api } from './api';

export function adaptEvent(e = {}) {
  const tags = Array.isArray(e.tags)
    ? e.tags
    : typeof e.tags === 'string' && e.tags.length
      ? e.tags.split(',').map(t => t.trim()).filter(Boolean)
      : [];
    const likes = Number(e.likes ?? 0);
    const dislikes = Number(e.dislikes ?? 0);
    const reactionsTotal = likes + dislikes;

    return {
    id: e.id,
    title: e.title || e.name || '',
    description: e.description || '',
    createdAt: e.createdAt || e['created_at'] || null,
    scheduledAt: e.occursAt || e['occurs_at'] || e.scheduledAt || null,
    location: e.location || '',
    views: e.views ?? 0,
    likes: e.likes ?? 0,
    dislikes: e.dislikes ?? 0,
    maxCapacity: e.maxCapacity ?? e['max_capacity'] ?? null,
    category: {
      id: e.categoryId ?? e['category_id'] ?? null,
      name: e.categoryName || e['category_name'] || e.category?.name || null,
    },
    author: {
      name: e.authorName || e['author_name'] || e.author?.name || null,
    },
      reactionsTotal,
      reactions: reactionsTotal,
      totalReactions: reactionsTotal,
      reactionsNet: likes - dislikes,

      tags,
  };
}


function toPaged(r, fallback = {}) {
    const data = r?.data?.data || r?.data?.events || [];
    const meta = r?.data?.meta || {};
    const items = (Array.isArray(data) ? data : []).map(adaptEvent);
    return {
        items,
        totalPages: meta.pageCount ?? fallback.totalPages ?? 1,
        total: meta.total ?? fallback.total ?? items.length ?? 0,
        page: meta.page ?? fallback.page ?? 1,
        limit: meta.limit ?? fallback.limit ?? 10,
    };
}


function toSqlDateTime(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return null;
    const pad = (n) => String(n).padStart(2, '0');
    const y = d.getFullYear();
    const m = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hh = pad(d.getHours());
    const mm = pad(d.getMinutes());
    const ss = pad(d.getSeconds());
    return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
}


function adaptPayload(payload) {
    const occursAtRaw = payload.occursAt ?? payload.scheduledAt;
    const occursAt = occursAtRaw ? toSqlDateTime(occursAtRaw) : null;

    return {
        title: (payload.title || '').trim(),
        description: (payload.description || '').trim(),
        occursAt,
        location: (payload.location || '').trim(),
        categoryId: payload.categoryId != null ? Number(payload.categoryId) : null,
        maxCapacity:
            payload.maxCapacity === '' || payload.maxCapacity == null
                ? null
                : Number(payload.maxCapacity),
        tags: Array.isArray(payload.tags)
            ? payload.tags
            : (payload.tags || payload.tagsInput || '')
                .split(/[,\-;#]/)
                .map((t) => t.trim())
                .filter(Boolean),
    };
}


export const eventsApi = {
    latest: () =>
        api.get('/api/public/latest').then((r) => {
            const events = (r.data?.events || []).map(adaptEvent);
            return events;
        }),

    topReactions: () =>
        api.get('/api/public/most-reacted').then((r) => {
            const events = (r.data?.events || []).map(adaptEvent);
            return events;
        }),

    byCategory: (categoryId, params) =>
        api
            .get(`/api/public/categories/${categoryId}/events`, { params })
            .then((r) => toPaged(r, { page: params?.page, limit: params?.limit })),

    list: (params) =>
        api
            .get('/api/events', { params })
            .then((r) => toPaged(r, { page: params?.page, limit: params?.limit })),

    search: (query, params) =>
        api
            .get('/api/events/search', { params: { query, ...(params || {}) } })
            .then((r) => toPaged(r, { page: params?.page, limit: params?.limit })),

    get: (id) =>
        api.get(`/api/events/${id}`).then((r) => adaptEvent(r.data?.event || {})),

    create: (payload) => {
        const body = adaptPayload(payload);
        return api.post('/api/events', body).then((r) => adaptEvent(r.data?.event || {}));
    },

    update: (id, payload) => {
        const body = adaptPayload(payload);
        return api.put(`/api/events/${id}`, body).then((r) => adaptEvent(r.data?.event || {}));
    },

    remove: (id) => api.delete(`/api/events/${id}`).then((r) => r.data),
};

