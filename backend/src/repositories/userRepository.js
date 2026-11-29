import { pool } from '../config/db.js';

function mapUser(r) {
  if (!r) return null;
  return {
    id: r.id,
    email: r.email,
    firstName: r.first_name,
    lastName: r.last_name,
    role: r.role,
    status: r.status,
    createdAt: r.created_at
  };
}

export const userRepository = {
  async getByEmail(email) {
    const [rows] = await pool.query(
      `SELECT 
         id, 
         email, 
         first_name, 
         last_name, 
         role, 
         status, 
         password_hash AS passwordHash, 
         created_at
       FROM users 
       WHERE email = ? 
       LIMIT 1`, 
      [email]
    );
    const r = rows[0];
    if (!r) return null;
    return {
      id: r.id,
      email: r.email,
      first_name: r.first_name,
      last_name: r.last_name,
      role: r.role,
      status: r.status,
      passwordHash: r.passwordHash,
      created_at: r.created_at
    };
  },

  async getById(id) {
    const [rows] = await pool.query(
      `SELECT id, email, first_name, last_name, role, status, created_at
       FROM users WHERE id = ? LIMIT 1`, [id]
    );
    return mapUser(rows[0]);
  },

  async isEmailTaken(email, excludeId = null) {
    const params = [email];
    let sql = `SELECT id FROM users WHERE email = ?`;
    if (excludeId) {
      sql += ` AND id <> ?`;
      params.push(excludeId);
    }
    const [rows] = await pool.query(sql, params);
    return rows.length > 0;
  },

  async createUser({ email, firstName, lastName, role, status = 'active', passwordHash }) {
    const [res] = await pool.query(
      `INSERT INTO users (email, first_name, last_name, role, status, password_hash)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [email, firstName, lastName, role, status, passwordHash]
    );
    return res.insertId;
  },

  async updateUser(id, { email, firstName, lastName, role, status }) {
    const fields = [];
    const params = [];
    if (email !== undefined) { fields.push('email = ?'); params.push(email); }
    if (firstName !== undefined) { fields.push('first_name = ?'); params.push(firstName); }
    if (lastName !== undefined) { fields.push('last_name = ?'); params.push(lastName); }
    if (role !== undefined) { fields.push('role = ?'); params.push(role); }
    if (status !== undefined) { fields.push('status = ?'); params.push(status); }
    if (fields.length === 0) return 0;
    params.push(id);
    const [res] = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params
    );
    return res.affectedRows;
  },

  async updatePassword(id, passwordHash) {
    const [res] = await pool.query(
      `UPDATE users SET password_hash = ? WHERE id = ?`, [passwordHash, id]
    );
    return res.affectedRows;
  },

  async setStatus(id, status) {
    const [res] = await pool.query(
      `UPDATE users SET status = ? WHERE id = ?`, [status, id]
    );
    return res.affectedRows;
  },

  async listUsers({ offset = 0, limit = 10, search = '', role = null, status = null }) {
    const where = [];
    const params = [];
    if (search) {
      where.push(`(email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)`);
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    if (role) { where.push(`role = ?`); params.push(role); }
    if (status) { where.push(`status = ?`); params.push(status); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT id, email, first_name, last_name, role, status, created_at
       FROM users
       ${whereSql}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM users ${whereSql}`, params
    );

    return { rows: rows.map(mapUser), total };
  },

  async deleteUser(id) {
    const [res] = await pool.query(`DELETE FROM users WHERE id = ?`, [id]);
    return res.affectedRows;
  }
};

export default userRepository;