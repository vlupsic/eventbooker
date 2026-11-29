import eventRepository from '../repositories/eventRepository.js';
import categoryRepository from '../repositories/categoryRepository.js';
import searchService from '../services/searchService.js';
import viewRepository from '../repositories/viewRepository.js';
import commentRepository from '../repositories/commentRepository.js';
import reactionRepository from '../repositories/reactionRepository.js';
import rsvpRepository from '../repositories/rsvpRepository.js';
import { parsePagination } from '../utils/pagination.js';

export const publicController = {
  latest: async (_req, res, next) => {
    try {
      const { rows } = await eventRepository.list({ offset: 0, limit: 10 });
      res.json({ events: rows });
    } catch (e) { next(e); }
  },

  mostViewed: async (_req, res, next) => {
    try {
      const rows = await viewRepository.mostViewedLast30d(10);
      res.json({ events: rows });
    } catch (e) { next(e); }
  },

  listCategories: async (_req, res, next) => {
    try {
      const { rows } = await categoryRepository.list({ offset: 0, limit: 1000, search: '' });
      res.json({ categories: rows });
    } catch (e) { next(e); }
  },

  listByCategory: async (req, res, next) => {
    try {
      const { page, limit, offset } = parsePagination(req.query);
      const categoryId = Number(req.params.id);
      const [rows] = await (await import('../config/db.js')).pool.query(
        `SELECT 
           e.*,
           CONCAT(u.first_name, ' ', u.last_name) AS author_name,
           c.name AS category_name,
           (SELECT GROUP_CONCAT(t.name ORDER BY t.name SEPARATOR ',') 
              FROM event_tags et JOIN tags t ON t.id = et.tag_id 
             WHERE et.event_id = e.id) AS tags
         FROM events e
         JOIN users u ON u.id = e.author_id
         JOIN categories c ON c.id = e.category_id
        WHERE e.category_id = ?
        ORDER BY e.created_at DESC
        LIMIT ? OFFSET ?`,
        [categoryId, Number(limit), Number(offset)]
      );
      const [[{ total }]] = await (await import('../config/db.js')).pool.query(
        `SELECT COUNT(*) AS total FROM events WHERE category_id = ?`,
        [categoryId]
      );
      res.json({ data: rows, meta: { page, limit, total, pageCount: Math.ceil(total / limit) } });
    } catch (e) { next(e); }
  },

  search: async (req, res, next) => {
    try {
      const result = await searchService.search(req.query);
      res.json(result);
    } catch (e) { next(e); }
  },

  details: async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const ev = await eventRepository.getById(id);
      if (!ev) return res.status(404).json({ error: 'Event not found' });
      if (req.visitorId) await viewRepository.addViewOnce(id, req.visitorId);
      res.json({ event: ev });
    } catch (e) { next(e); }
  },

  listComments: async (req, res, next) => {
    try {
      const eventId = Number(req.params.id);
      const { page, limit, offset } = parsePagination(req.query);
      const { rows, total } = await commentRepository.listByEvent(eventId, { offset, limit });
      res.json({ data: rows, meta: { page, limit, total, pageCount: Math.ceil(total / limit) } });
    } catch (e) { next(e); }
  },

  addComment: async (req, res, next) => {
    try {
      const eventId = Number(req.params.id);
      const { authorName, text } = req.body || {};
      if (!authorName || !text) return res.status(400).json({ error: 'authorName and text are required' });
      const id = await commentRepository.create(eventId, { authorName, text });
      const c = await commentRepository.getById(id);
      res.status(201).json({ comment: c });
    } catch (e) { next(e); }
  },

  reactEvent: async (req, res, next) => {
    try {
      const eventId = Number(req.params.id);
      const { type } = req.body || {};
      if (!req.visitorId) return res.status(400).json({ error: 'visitor not identified' });
      if (!['like', 'dislike'].includes(type)) return res.status(400).json({ error: 'Invalid reaction' });
      const result = await reactionRepository.reactEvent(eventId, req.visitorId, type);
      res.json({ ok: true, changed: result.changed });
    } catch (e) { next(e); }
  },

  reactComment: async (req, res, next) => {
    try {
      const commentId = Number(req.params.commentId);
      const { type } = req.body || {};
      if (!req.visitorId) return res.status(400).json({ error: 'visitor not identified' });
      if (!['like', 'dislike'].includes(type)) return res.status(400).json({ error: 'Invalid reaction' });
      const result = await reactionRepository.reactComment(commentId, req.visitorId, type);
      res.json({ ok: true, changed: result.changed });
    } catch (e) { next(e); }
  },

  rsvp: async (req, res, next) => {
    try {
      const eventId = Number(req.params.id);
      const idOrEmail = (req.user?.email || req.user?.id || req.visitorId);
      if (!idOrEmail) return res.status(400).json({ error: 'identifier missing' });
      const ev = await eventRepository.getById(eventId);
      if (!ev) return res.status(404).json({ error: 'Event not found' });
      if (!ev.maxCapacity || ev.maxCapacity <= 0) return res.status(400).json({ error: 'RSVP disabled' });
      const count = await rsvpRepository.countByEvent(eventId);
      if (count >= ev.maxCapacity) return res.status(400).json({ error: 'Event is full' });
      try {
        await rsvpRepository.add(eventId, String(idOrEmail));
      } catch {
        return res.status(409).json({ error: 'Already RSVPed' });
      }
      const after = await rsvpRepository.countByEvent(eventId);
      res.status(201).json({ ok: true, count: after });
    } catch (e) { next(e); }
  },

  rsvpCount: async (req, res, next) => {
    try {
      const eventId = Number(req.params.id);
      const count = await rsvpRepository.countByEvent(eventId);
      res.json({ count });
    } catch (e) { next(e); }
  },

  related: async (req, res, next) => {
    try {
      const eventId = Number(req.params.id);
      const items = await eventRepository.related(eventId, 3);
      res.json({ events: items });
    } catch (e) { next(e); }
  },

  mostReacted: async (_req, res, next) => {
    try {
      const rows = await eventRepository.mostReacted(3);
      res.json({ events: rows });
    } catch (e) { next(e); }
  },
};

export default publicController;