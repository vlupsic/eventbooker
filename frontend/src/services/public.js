import { api } from './api';
import { adaptEvent } from './events';

export const publicApi = {
    latest: () =>
        api.get('/api/public/latest').then(r => (r.data.events || []).map(adaptEvent)),
    mostViewed: () =>
        api.get('/api/public/most-viewed').then(r => (r.data?.events || []).map(adaptEvent)),
    mostReacted: () =>
        api.get('/api/public/most-reacted').then(r => (r.data?.events || []).map(adaptEvent)),
    categories: () => api.get('/api/public/categories').then(r => r.data.categories),
    eventsByCategory: (categoryId, params) =>
        api.get(`/api/public/categories/${categoryId}/events`, { params }).then(r => ({
            ...r.data,
            data: (r.data?.data || []).map(adaptEvent),
        })),
    search: (params) =>
        api.get('/api/public/search', {
            params: {
                q: params?.q ?? '',
                tag: params?.tag ?? '',
                page: params?.page,
                limit: params?.limit,
            },
        }).then((r) => ({
            ...r.data,
            data: (r.data?.data || []).map(adaptEvent),
        })),
    details: (id) =>
        api.get(`/api/public/events/${id}`).then(r => adaptEvent(r.data.event || {})),
    comments: (id, params) =>
        api.get(`/api/public/events/${id}/comments`, { params }).then(r => {
            const data = Array.isArray(r.data?.data) ? r.data.data : [];
            const meta = r.data?.meta || {};
            return {
                items: data,
                totalPages: meta.pageCount ?? 1,
                total: meta.total ?? data.length ?? 0,
                page: meta.page ?? params?.page ?? 1,
                limit: meta.limit ?? params?.limit ?? 10,
            };
        }),
    addComment: (id, payload) =>
        api.post(`/api/public/events/${id}/comments`, payload).then(r => r.data.comment),
    reactEvent: (id, type) =>
        api.post(`/api/public/events/${id}/react`, { type }).then(r => r.data),
    reactComment: (commentId, type) =>
        api.post(`/api/public/comments/${commentId}/react`, { type }).then(r => r.data),
    rsvp: (eventId) =>
        api.post(`/api/public/events/${eventId}/rsvp`).then(r => {
            return { ok: !!r.data?.ok, count: Number(r.data?.count ?? 0) };
        }),
    rsvpCount: (eventId) =>
        api.get(`/api/public/events/${eventId}/rsvp-count`).then(r => Number(r.data?.count ?? 0)),
    related: (eventId) =>
        api.get(`/api/public/events/${eventId}/related`).then(r => (r.data.events || []).map(adaptEvent)),
};