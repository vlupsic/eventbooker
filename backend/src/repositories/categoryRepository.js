import { pool } from '../config/db.js';

function mapCategory(r) {
  if (!r) return null;
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    createdAt: r.created_at
  };
}

export const categoryRepository = {
  async list({ offset = 0, limit = 10, search = '' }) {
    const where = [];
    const params = [];
    if (search) {
      where.push('(name LIKE ? OR description LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT id, name, description, created_at
       FROM categories
       ${whereSql}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM categories ${whereSql}`,
      params
    );
    return { rows: rows.map(mapCategory), total };
  },

  async getById(id) {
    const [rows] = await pool.query(
      `SELECT id, name, description, created_at
       FROM categories WHERE id = ? LIMIT 1`,
      [id]
    );
    return mapCategory(rows[0]);
  },

  async isNameTaken(name, excludeId = null) {
    const params = [name];
    let sql = `SELECT id FROM categories WHERE name = ?`;
    if (excludeId) {
      sql += ` AND id <> ?`;
      params.push(excludeId);
    }
    const [rows] = await pool.query(sql, params);
    return rows.length > 0;
  },

  async create({ name, description }) {
    const [res] = await pool.query(
      `INSERT INTO categories (name, description) VALUES (?, ?)`,
      [name, description]
    );
    return res.insertId;
  },

  async update(id, { name, description }) {
    const fields = [];
    const params = [];
    if (name !== undefined) { fields.push('name = ?'); params.push(name); }
    if (description !== undefined) { fields.push('description = ?'); params.push(description); }
    if (!fields.length) return 0;
    params.push(id);
    const [res] = await pool.query(
      `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`,
      params
    );
    return res.affectedRows;
  },

  async delete(id) {
    const [res] = await pool.query(`DELETE FROM categories WHERE id = ?`, [id]);
    return res.affectedRows;
  },

  async countEventsInCategory(categoryId) {
    const [[{ cnt }]] = await pool.query(
      `SELECT COUNT(*) AS cnt FROM events WHERE category_id = ?`,
      [categoryId]
    );
    return Number(cnt || 0);
  },
};

export default categoryRepository;