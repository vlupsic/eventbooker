import eventService from '../services/eventService.js';
import searchService from '../services/searchService.js';

export const eventController = {
  list: async (req, res, next) => {
    try {
      const result = await eventService.list(req.query);
      res.json(result);
    } catch (e) { next(e); }
  },

  search: async (req, res, next) => {
    try {
      const result = await searchService.search(req.query);
      res.json(result);
    } catch (e) { next(e); }
  },

  getById: async (req, res, next) => {
    try {
      const ev = await eventService.getById(Number(req.params.id));
      res.json({ event: ev });
    } catch (e) { next(e); }
  },

  create: async (req, res, next) => {
    try {
      const ev = await eventService.create(req.body, req.user.id);
      res.status(201).json({ event: ev });
    } catch (e) { next(e); }
  },

  update: async (req, res, next) => {
    try {
      const ev = await eventService.update(Number(req.params.id), req.body);
      res.json({ event: ev });
    } catch (e) { next(e); }
  },

  remove: async (req, res, next) => {
    try {
      const result = await eventService.remove(Number(req.params.id));
      res.json(result);
    } catch (e) { next(e); }
  },
};

export default eventController;