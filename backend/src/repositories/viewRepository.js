import { pool } from '../config/db.js';

export const viewRepository = {
  async addViewOnce(eventId, visitorId) {
    try {
      await pool.query(
        `INSERT INTO event_views (event_id, visitor_id) VALUES (?, ?)`,
        [eventId, visitorId]
      );
      await pool.query(`UPDATE events SET views = views + 1 WHERE id = ?`, [eventId]);
      return true;
    } catch {
      return false;
    }
  },

  async mostViewedLast30d(limit = 10) {
    const [rows] = await pool.query(
      `SELECT e.*, 
              CONCAT(u.first_name,' ',u.last_name) AS author_name, 
              c.name AS category_name,
              (SELECT GROUP_CONCAT(t.name ORDER BY t.name SEPARATOR ',')
                 FROM event_tags et JOIN tags t ON t.id = et.tag_id
                WHERE et.event_id = e.id) AS tags,
              COALESCE(v.cnt, 0) AS views_30d
         FROM events e
         JOIN users u ON u.id = e.author_id
         JOIN categories c ON c.id = e.category_id
         LEFT JOIN (
           SELECT event_id, COUNT(*) AS cnt
             FROM event_views
            WHERE viewed_at >= NOW() - INTERVAL 30 DAY
            GROUP BY event_id
         ) v ON v.event_id = e.id
        ORDER BY views_30d DESC, e.created_at DESC
        LIMIT ?`,
      [Number(limit)]
    );
    return rows;
  }
};

export default viewRepository;