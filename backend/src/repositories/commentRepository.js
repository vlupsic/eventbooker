import { pool } from '../config/db.js';

function mapComment(r) {
  return {
    id: r.id,
    eventId: r.event_id,
    authorName: r.author_name,
    text: r.text,
    createdAt: r.created_at,
    likes: r.likes,
    dislikes: r.dislikes
  };
}

export const commentRepository = {
  async listByEvent(eventId, { offset = 0, limit = 10 }) {
    const [rows] = await pool.query(
      `SELECT id, event_id, author_name, text, created_at, likes, dislikes
         FROM comments
        WHERE event_id = ?
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?`,
      [eventId, Number(limit), Number(offset)]
    );
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM comments WHERE event_id = ?`,
      [eventId]
    );
    return { rows: rows.map(mapComment), total: Number(total || 0) };
  },

  async create(eventId, { authorName, text }) {
    const [res] = await pool.query(
      `INSERT INTO comments (event_id, author_name, text) VALUES (?, ?, ?)`,
      [eventId, authorName, text]
    );
    return res.insertId;
  },

  async getById(id) {
    const [rows] = await pool.query(
      `SELECT id, event_id, author_name, text, created_at, likes, dislikes
         FROM comments WHERE id = ? LIMIT 1`,
      [id]
    );
    return rows.length ? mapComment(rows[0]) : null;
  },

  async delete(id) {
    const [res] = await pool.query(`DELETE FROM comments WHERE id = ?`, [id]);
    return res.affectedRows;
  }
};

export default commentRepository;