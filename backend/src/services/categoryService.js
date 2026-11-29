import { parsePagination } from '../utils/pagination.js';
import categoryRepository from '../repositories/categoryRepository.js';

export const categoryService = {
  async list(query) {
    const { page, limit, offset } = parsePagination(query);
    const search = query.search || '';
    const { rows, total } = await categoryRepository.list({ offset, limit, search });
    return { data: rows, meta: { page, limit, total, pageCount: Math.ceil(total / limit) } };
  },

  async getById(id) {
    const c = await categoryRepository.getById(id);
    if (!c) {
      const e = new Error('Category not found');
      e.status = 404;
      throw e;
    }
    return c;
  },

  async create(payload) {
    const { name, description } = payload || {};
    if (!name || !description) {
      const e = new Error('Name and description are required');
      e.status = 400;
      throw e;
    }
    if (await categoryRepository.isNameTaken(name)) {
      const e = new Error('Category name already exists');
      e.status = 409;
      throw e;
    }
    const id = await categoryRepository.create({ name, description });
    return categoryRepository.getById(id);
  },

  async update(id, payload) {
    const { name, description } = payload || {};
    if (name && await categoryRepository.isNameTaken(name, id)) {
      const e = new Error('Category name already exists');
      e.status = 409;
      throw e;
    }
    const affected = await categoryRepository.update(id, { name, description });
    if (affected === 0) {
      const exists = await categoryRepository.getById(id);
      if (!exists) {
        const e = new Error('Category not found');
        e.status = 404;
        throw e;
      }
    }
    return categoryRepository.getById(id);
  },

  async remove(id) {
    const exists = await categoryRepository.getById(id);
    if (!exists) {
      const e = new Error('Category not found');
      e.status = 404;
      throw e;
    }
    const used = await categoryRepository.countEventsInCategory(id);
    if (used > 0) {
      const e = new Error('Cannot delete category with existing events');
      e.status = 400;
      throw e;
    }
    await categoryRepository.delete(id);
    return { ok: true };
  },
};

export default categoryService;