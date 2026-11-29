import { pool } from '../config/db.js';

export const reactionRepository = {
  async reactEvent(eventId, visitorId, reaction) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.query(
        `SELECT id, reaction FROM event_reactions WHERE event_id = ? AND visitor_id = ? FOR UPDATE`,
        [eventId, visitorId]
      );
      if (rows.length) {
        if (rows[0].reaction === reaction) {
          await conn.commit();
          return { changed: false };
        }
        await conn.query(`UPDATE event_reactions SET reaction = ? WHERE id = ?`, [reaction, rows[0].id]);
      } else {
        await conn.query(
          `INSERT INTO event_reactions (event_id, visitor_id, reaction) VALUES (?, ?, ?)`,
          [eventId, visitorId, reaction]
        );
      }
      if (reaction === 'like') {
        await conn.query(`UPDATE events SET likes = likes + 1, dislikes = GREATEST(dislikes - 1, 0) WHERE id = ?`, [eventId]);
      } else {
        await conn.query(`UPDATE events SET dislikes = dislikes + 1, likes = GREATEST(likes - 1, 0) WHERE id = ?`, [eventId]);
      }
      await conn.commit();
      return { changed: true };
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },

  async reactComment(commentId, visitorId, reaction) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.query(
        `SELECT id, reaction FROM comment_reactions WHERE comment_id = ? AND visitor_id = ? FOR UPDATE`,
        [commentId, visitorId]
      );
      if (rows.length) {
        if (rows[0].reaction === reaction) {
          await conn.commit();
          return { changed: false };
        }
        await conn.query(`UPDATE comment_reactions SET reaction = ? WHERE id = ?`, [reaction, rows[0].id]);
      } else {
        await conn.query(
          `INSERT INTO comment_reactions (comment_id, visitor_id, reaction) VALUES (?, ?, ?)`,
          [commentId, visitorId, reaction]
        );
      }
      if (reaction === 'like') {
        await conn.query(
          `UPDATE comments SET likes = likes + 1, dislikes = GREATEST(dislikes - 1, 0) WHERE id = ?`,
          [commentId]
        );
      } else {
        await conn.query(
          `UPDATE comments SET dislikes = dislikes + 1, likes = GREATEST(likes - 1, 0) WHERE id = ?`,
          [commentId]
        );
      }
      await conn.commit();
      return { changed: true };
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  }
};

export default reactionRepository;