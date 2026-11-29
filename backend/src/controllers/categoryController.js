import categoryService from '../services/categoryService.js';

export const categoryController = {
  list: async (req, res, next) => {
    try {
      const result = await categoryService.list(req.query);
      res.json(result);
    } catch (e) { next(e); }
  },

  getById: async (req, res, next) => {
    try {
      const cat = await categoryService.getById(Number(req.params.id));
      res.json({ category: cat });
    } catch (e) { next(e); }
  },

  create: async (req, res, next) => {
    try {
      const cat = await categoryService.create(req.body);
      res.status(201).json({ category: cat });
    } catch (e) { next(e); }
  },

  update: async (req, res, next) => {
    try {
      const cat = await categoryService.update(Number(req.params.id), req.body);
      res.json({ category: cat });
    } catch (e) { next(e); }
  },

  remove: async (req, res, next) => {
    try {
      const result = await categoryService.remove(Number(req.params.id));
      res.json(result);
    } catch (e) { next(e); }
  },
};

export default categoryController;