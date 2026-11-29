import userService from '../services/userService.js';

export const userController = {
  list: async (req, res, next) => {
    try {
      const result = await userService.list(req.query);
      res.json(result);
    } catch (e) { next(e); }
  },

  getById: async (req, res, next) => {
    try {
      const user = await userService.getById(Number(req.params.id));
      res.json({ user });
    } catch (e) { next(e); }
  },

  create: async (req, res, next) => {
    try {
      const user = await userService.create(req.body);
      res.status(201).json({ user });
    } catch (e) { next(e); }
  },

  update: async (req, res, next) => {
    try {
      const user = await userService.update(Number(req.params.id), req.body);
      res.json({ user });
    } catch (e) { next(e); }
  },

  setStatus: async (req, res, next) => {
    try {
      const { status } = req.body || {};
      const user = await userService.setStatus(Number(req.params.id), status);
      res.json({ user });
    } catch (e) { next(e); }
  },

  remove: async (req, res, next) => {
    try {
      const result = await userService.remove(Number(req.params.id));
      res.json(result);
    } catch (e) { next(e); }
  },
};

export default userController;