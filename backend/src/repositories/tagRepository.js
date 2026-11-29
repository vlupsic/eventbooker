import { pool } from '../config/db.js';

export const tagRepository = {
  async getByName(name) {
    const [rows] = await pool.query(`SELECT id, name FROM tags WHERE name = ? LIMIT 1`, [name]);
    return rows[0] || null;
  },

  async create(name) {
    const [res] = await pool.query(`INSERT INTO tags (name) VALUES (?)`, [name]);
    return res.insertId;
  },

  async getOrCreateMany(tagNames = []) {
    const ids = [];
    for (const raw of tagNames) {
      const name = String(raw).trim().toLowerCase();
      if (!name) continue;
      const existing = await this.getByName(name);
      if (existing) {
        ids.push(existing.id);
      } else {
        try {
          const id = await this.create(name);
          ids.push(id);
        } catch {
          const ex2 = await this.getByName(name);
          if (ex2) ids.push(ex2.id);
        }
      }
    }
    return Array.from(new Set(ids));
  }
};

export default tagRepository;