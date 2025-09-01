import axios from "axios";

// Definicije DTO oblika (plain JS, bez JSDoc). Ovo NIJE runtime validacija, već živa dokumentacija.
// Tipovi su opisani tekstualno: "string", "number", "ISO string", "array<string>", "number|null", ...
export const DTO = {
    // Entiteti koje PRIMAMO od backend-a
    User: {
        id: "string",
        email: "string",
        firstName: "string",
        lastName: "string",
        name: "string (opciono, kombinovano ime)", // opcionalno polje
        role: "'admin' | 'event_creator'",
        status: "'active' | 'inactive'",
    },
    Category: {
        id: "string",
        name: "string",
        description: "string",
    },
    Event: {
        id: "string",
        title: "string",
        description: "string",
        createdAt: "ISO string",
        scheduledAt: "ISO string",
        location: "string",
        views: "number",
        likes: "number",
        dislikes: "number",
        author: { id: "string", name: "string (opciono)", firstName: "string (opciono)", lastName: "string (opciono)" },
        category: { id: "string", name: "string" },
        tags: "array<string>",
        maxCapacity: "number|null",
        rsvpCount: "number (opciono)",
    },
    Comment: {
        id: "string",
        authorName: "string",
        text: "string",
        createdAt: "ISO string",
        likes: "number",
        dislikes: "number",
    },

    // Standardni paginirani odgovor
    Paginated: {
        items: "array<T>",
        totalPages: "number",
        page: "number (opciono)",
        total: "number (opciono)",
    },

    // Payload-i koje ŠALJEMO backend-u
    Payloads: {
        CreateEvent: {
            title: "string",
            description: "string",
            scheduledAt: "ISO string",
            location: "string",
            categoryId: "string",
            tags: "array<string>",
            maxCapacity: "number|null (opciono)",
        },
        UpdateEvent: {
            title: "string",
            description: "string",
            scheduledAt: "ISO string",
            location: "string",
            categoryId: "string",
            tags: "array<string>",
            maxCapacity: "number|null (opciono)",
        },
        CreateComment: {
            authorName: "string",
            text: "string",
        },
        CreateUser: {
            firstName: "string",
            lastName: "string",
            email: "string",
            role: "'admin' | 'event_creator'",
            password: "string",
        },
        UpdateUser: {
            firstName: "string",
            lastName: "string",
            email: "string",
            role: "'admin' | 'event_creator'",
        },
    },

    // Auth odgovori
    Auth: {
        LoginResponse: {
            token: "string",
            user: "User",
        },
    },

    // Kratki “example” objekti (po želji koristi za referencu u dev-u)
    Examples: {
        EventItem: {
            id: "evt_123",
            title: "JS Conf 2025",
            description: "Konferencija o JavaScript-u...",
            createdAt: "2025-01-01T12:00:00.000Z",
            scheduledAt: "2025-02-10T09:00:00.000Z",
            location: "Beograd",
            views: 123,
            likes: 10,
            dislikes: 1,
            author: { id: "usr_1", name: "Pera Peric" },
            category: { id: "cat_1", name: "Konferencije" },
            tags: ["it", "startap", "networking"],
            maxCapacity: 200,
            rsvpCount: 57,
        },
        CreateEventPayload: {
            title: "Novi događaj",
            description: "Opis događaja",
            scheduledAt: "2025-03-10T18:00:00.000Z",
            location: "Novi Sad",
            categoryId: "cat_1",
            tags: ["it", "meetup"],
            maxCapacity: null,
        },
    },
};

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const buildPageQuery = (page = 1, limit = 10) => ({ page, limit });

export const categoriesApi = {
    list: (params) => api.get("/categories", { params }).then((r) => r.data),
    get: (id) => api.get(`/categories/${id}`).then((r) => r.data),
    create: (payload) => api.post("/categories", payload).then((r) => r.data),
    update: (id, payload) => api.put(`/categories/${id}`, payload).then((r) => r.data),
    remove: (id) => api.delete(`/categories/${id}`).then((r) => r.data),
};

export const eventsApi = {
    list: (params) => api.get("/events", { params }).then((r) => r.data),
    latest: () => api.get("/events/latest", { params: { limit: 10 } }).then((r) => r.data),
    trending: () => api.get("/events/trending", { params: { limit: 10 } }).then((r) => r.data),
    byCategory: (categoryId, params) =>
        api.get(`/categories/${categoryId}/events`, { params }).then((r) => r.data),
    search: (q, params) => api.get("/events/search", { params: { q, ...params } }).then((r) => r.data),
    get: (id) => api.get(`/events/${id}`).then((r) => r.data),
    create: (payload) => api.post("/events", payload).then((r) => r.data),
    update: (id, payload) => api.put(`/events/${id}`, payload).then((r) => r.data),
    remove: (id) => api.delete(`/events/${id}`).then((r) => r.data),
    like: (id, reaction) => api.post(`/events/${id}/react`, { reaction }).then((r) => r.data),
    view: (id, visitorId) => api.post(`/events/${id}/view`, { visitorId }).then((r) => r.data),
    rsvp: (id) => api.post(`/events/${id}/rsvp`).then((r) => r.data),
    related: (id) => api.get(`/events/${id}/related`, { params: { limit: 3 } }).then((r) => r.data),
    topReactions: () => api.get("/events/top-reactions", { params: { limit: 3 } }).then((r) => r.data),
};

export const commentsApi = {
    list: (eventId, params) => api.get(`/events/${eventId}/comments`, { params }).then((r) => r.data),
    create: (eventId, payload) => api.post(`/events/${eventId}/comments`, payload).then((r) => r.data),
    react: (eventId, commentId, reaction) =>
        api.post(`/events/${eventId}/comments/${commentId}/react`, { reaction }).then((r) => r.data),
};

export const usersApi = {
    list: (params) => api.get("/users", { params }).then((r) => r.data),
    get: (id) => api.get(`/users/${id}`).then((r) => r.data),
    create: (payload) => api.post("/users", payload).then((r) => r.data),
    update: (id, payload) => api.put(`/users/${id}`, payload).then((r) => r.data),
    activate: (id) => api.post(`/users/${id}/activate`).then((r) => r.data),
    deactivate: (id) => api.post(`/users/${id}/deactivate`).then((r) => r.data),
};

export default api;

