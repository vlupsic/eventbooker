import eventRepository from '../repositories/eventRepository.js';

const searchService = {
  async search(params = {}) {
    const q = params.q ?? params.query ?? '';
    const tag = params.tag ?? '';
    const page = Number(params.page || 1);
    const limit = Number(params.limit || 10);

    const { rows, total, page: p, limit: l } = await eventRepository.searchEventsPublic({ q, page, limit, tag });
    return {
      data: rows,
      meta: {
        page: p,
        limit: l,
        total,
        pageCount: l ? Math.max(1, Math.ceil(total / l)) : 1,
      },
    };
  },
};

export default searchService;