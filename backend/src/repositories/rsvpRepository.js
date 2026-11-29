import { pool } from '../config/db.js';

export const rsvpRepository = {
  async countByEvent(eventId) {
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM rsvps WHERE event_id = ?`,
      [eventId]
    );
    return Number(total || 0);
  },

  async add(eventId, userIdentifier) {
    await pool.query(
      `INSERT INTO rsvps (event_id, user_identifier) VALUES (?, ?)`,
      [eventId, userIdentifier]
    );
    return true;
  }
};

export default rsvpRepository;