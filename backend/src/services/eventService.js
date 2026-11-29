import eventRepository from '../repositories/eventRepository.js';
import tagRepository from '../repositories/tagRepository.js';
import eventTagRepository from '../repositories/eventTagRepository.js';
import { parsePagination } from '../utils/pagination.js';

function parseTags(input) {
  if (!input) return [];
  if (Array.isArray(input)) return input.map(String);
  return String(input)
    .split(/[,;|#]+|\s+-\s+|\s{2,}/g)
    .flatMap(s => String(s).split(/[,\s]+/g))
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
}

function validateEventPayload(p) {
  const required = ['title', 'description', 'occursAt', 'location', 'categoryId'];
  for (const k of required) {
    if (p[k] === undefined || p[k] === null || String(p[k]).trim() === '') {
      const e = new Error(`Field '${k}' is required`);
      e.status = 400;
      throw e;
    }
  }
  if (p.maxCapacity !== undefined && p.maxCapacity !== null && Number(p.maxCapacity) < 0) {
    const e = new Error('maxCapacity must be >= 0 or null');
    e.status = 400;
    throw e;
  }
}

export const eventService = {
  async list(query) {
    const { page, limit, offset } = parsePagination(query);
    const { rows, total } = await eventRepository.list({ offset, limit });
    return { data: rows, meta: { page, limit, total, pageCount: Math.ceil(total / limit) } };
  },

  async search(query) {
    const { page, limit, offset } = parsePagination(query);
    const q = query.query || '';
    const { rows, total } = await eventRepository.search({ query: q, offset, limit });
    return { data: rows, meta: { page, limit, total, pageCount: Math.ceil(total / limit) } };
  },

  async getById(id) {
    const ev = await eventRepository.getById(id);
    if (!ev) {
      const e = new Error('Event not found');
      e.status = 404;
      throw e;
    }
    return ev;
  },

  async create(payload, authorId) {
    validateEventPayload(payload);
    const tags = parseTags(payload.tags);
    const eventId = await eventRepository.create({
      title: payload.title,
      description: payload.description,
      occursAt: payload.occursAt,
      location: payload.location,
      categoryId: payload.categoryId,
      maxCapacity: payload.maxCapacity ?? null,
      authorId
    });
    if (tags.length) {
      const tagIds = await tagRepository.getOrCreateMany(tags);
      await eventTagRepository.replaceEventTags(eventId, tagIds);
    }
    return eventRepository.getById(eventId);
  },

  async update(id, payload) {
    if (payload.maxCapacity !== undefined && payload.maxCapacity !== null && Number(payload.maxCapacity) < 0) {
      const e = new Error('maxCapacity must be >= 0 or null');
      e.status = 400;
      throw e;
    }
    await eventRepository.update(id, {
      title: payload.title,
      description: payload.description,
      occursAt: payload.occursAt,
      location: payload.location,
      categoryId: payload.categoryId,
      maxCapacity: payload.maxCapacity ?? null
    });
    if (payload.tags !== undefined) {
      const tags = parseTags(payload.tags);
      const tagIds = await tagRepository.getOrCreateMany(tags);
      await eventTagRepository.replaceEventTags(id, tagIds);
    }
    const ev = await eventRepository.getById(id);
    if (!ev) {
      const e = new Error('Event not found');
      e.status = 404;
      throw e;
    }
    return ev;
  },

  async remove(id) {
    const ev = await eventRepository.getById(id);
    if (!ev) {
      const e = new Error('Event not found');
      e.status = 404;
      throw e;
    }
    await eventRepository.delete(id);
    return { ok: true };
  }
};

export default eventService;