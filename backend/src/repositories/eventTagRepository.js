import { pool } from '../config/db.js';

export const eventTagRepository = {
  async replaceEventTags(eventId, tagIds = []) {
    await pool.query(`DELETE FROM event_tags WHERE event_id = ?`, [eventId]);
    if (!tagIds.length) return;
    const values = tagIds.map(tagId => [eventId, tagId]);
    await pool.query(`INSERT INTO event_tags (event_id, tag_id) VALUES ?`, [values]);
  }
};

export default eventTagRepository;