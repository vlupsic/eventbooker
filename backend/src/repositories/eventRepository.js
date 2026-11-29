import { pool } from '../config/db.js';

function escapeRegex(s = '') {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function tokenWordRegexBoundary(token) {
    const safe = escapeRegex(String(token).toLowerCase());
    return `(^|[^A-Za-z0-9_])${safe}([^A-Za-z0-9_]|$)`;
}

function buildTokenWhereClauses(token, ph, phLike) {
    const clauses = [];
    clauses.push(`(LOWER(e.title) REGEXP :${ph} OR LOWER(e.description) REGEXP :${ph})`);
    if (String(token).length >= 3) {
        clauses.push(`(LOWER(e.title) LIKE :${phLike} OR LOWER(e.description) LIKE :${phLike})`);
    }
    return `(${clauses.join(' OR ')})`;
}

export function mapEvent(r) {
    if (!r) return null;
    return {
        id: r.id,
        title: r.title,
        description: r.description,
        createdAt: r.created_at,
        occursAt: r.occurs_at,
        location: r.location,
        views: r.views,
        likes: r.likes,
        dislikes: r.dislikes,
        maxCapacity: r.max_capacity,
        authorId: r.author_id,
        categoryId: r.category_id,
        authorName: r.author_name,
        categoryName: r.category_name,
        tags: r.tags ? String(r.tags).split(',').filter(Boolean) : []
    };
}


export async function getById(id) {
  const sql = `
    SELECT
      e.id, e.title, e.description, e.created_at, e.occurs_at, e.location,
      e.views, e.likes, e.dislikes, e.max_capacity, e.author_id, e.category_id,
      CONCAT(u.first_name, ' ', u.last_name) AS author_name,
      c.name AS category_name,
      (
        SELECT GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ',')
        FROM event_tags et
        JOIN tags t ON t.id = et.tag_id
        WHERE et.event_id = e.id
      ) AS tags
    FROM events e
    LEFT JOIN users u ON u.id = e.author_id
    LEFT JOIN categories c ON c.id = e.category_id
    WHERE e.id = :id
    LIMIT 1
  `;
  const [rows] = await pool.query(sql, { id: Number(id) });
  return mapEvent(rows[0]);
}

export async function create({
  title,
  description,
  occursAt,
  location,
  categoryId,
  authorId,
  maxCapacity = null,
} = {}) {
  const sql = `
    INSERT INTO events
      (title, description, occurs_at, location, category_id, author_id, max_capacity)
    VALUES
      (:title, :description, :occursAt, :location, :categoryId, :authorId, :maxCapacity)
  `;
  const params = {
    title: String(title || '').trim(),
    description: String(description || '').trim(),
    occursAt,
    location: String(location || '').trim(),
    categoryId: Number(categoryId),
    authorId: Number(authorId),
    maxCapacity: maxCapacity == null ? null : Number(maxCapacity),
  };
  const [res] = await pool.query(sql, params);
  return res.insertId;
}

export async function list({ offset = 0, limit = 10 } = {}) {
  const safeLimit = Math.max(1, Math.min(100, Number(limit || 10)));
  const safeOffset = Math.max(0, Number(offset || 0));
  const sql = `
    SELECT
      e.id, e.title, e.description, e.created_at, e.occurs_at, e.location,
      e.views, e.likes, e.dislikes, e.max_capacity, e.author_id, e.category_id,
      CONCAT(u.first_name, ' ', u.last_name) AS author_name,
      c.name AS category_name,
      GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ',') AS tags
    FROM events e
    LEFT JOIN users u ON u.id = e.author_id
    LEFT JOIN categories c ON c.id = e.category_id
    LEFT JOIN event_tags et ON et.event_id = e.id
    LEFT JOIN tags t ON t.id = et.tag_id
    GROUP BY
      e.id, e.title, e.description, e.created_at, e.occurs_at, e.location,
      e.views, e.likes, e.dislikes, e.max_capacity, e.author_id, e.category_id,
      u.first_name, u.last_name, c.name
    ORDER BY e.created_at DESC
    LIMIT :limit OFFSET :offset
  `;
  const countSql = `SELECT COUNT(*) AS cnt FROM events`;
  const [rows] = await pool.query(sql, { limit: safeLimit, offset: safeOffset });
  const [countRows] = await pool.query(countSql);
  const total = Number(countRows?.[0]?.cnt || 0);
  return { rows: rows.map(mapEvent), total };
}

export async function search({ query, q, offset = 0, limit = 10, tag } = {}) {
    const term = (q ?? query ?? '').trim();
    const tagTerm = (tag || '').trim();

    if (!term && !tagTerm) {
        return { rows: [], total: 0 };
    }

    const whereParts = [];
    const params = {};

    if (term) {
        params.term = `%${term}%`;
        whereParts.push(`(e.title LIKE :term OR e.description LIKE :term)`);
    }

    if (tagTerm) {
        params.tagName = tagTerm.toLowerCase();
        whereParts.push(`
      EXISTS (
        SELECT 1
        FROM event_tags et2
        JOIN tags t2 ON t2.id = et2.tag_id
        WHERE et2.event_id = e.id AND LOWER(t2.name) = :tagName
      )
    `);
    }

    const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';

    const safeLimit = Math.max(1, Math.min(100, Number(limit || 10)));
    const safeOffset = Math.max(0, Number(offset || 0));

    const sql = `
        SELECT
            e.id, e.title, e.description, e.created_at, e.occurs_at, e.location,
            e.views, e.likes, e.dislikes, e.max_capacity, e.author_id, e.category_id,
            CONCAT(u.first_name, ' ', u.last_name) AS author_name,
            c.name AS category_name,
            GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ',') AS tags
        FROM events e
                 LEFT JOIN users u ON u.id = e.author_id
                 LEFT JOIN categories c ON c.id = e.category_id
                 LEFT JOIN event_tags et ON et.event_id = e.id
                 LEFT JOIN tags t ON t.id = et.tag_id
            ${whereSql}
        GROUP BY
            e.id, e.title, e.description, e.created_at, e.occurs_at, e.location,
            e.views, e.likes, e.dislikes, e.max_capacity, e.author_id, e.category_id,
            u.first_name, u.last_name, c.name
        ORDER BY e.created_at DESC
            LIMIT :limit OFFSET :offset
    `;

    const countSql = `
        SELECT COUNT(*) AS cnt
        FROM (
                 SELECT e.id
                 FROM events e
                          LEFT JOIN users u ON u.id = e.author_id
                          LEFT JOIN categories c ON c.id = e.category_id
                          LEFT JOIN event_tags et ON et.event_id = e.id
                          LEFT JOIN tags t ON t.id = et.tag_id
                     ${whereSql}
                 GROUP BY e.id
             ) x
    `;

    const execParams = { ...params, limit: safeLimit, offset: safeOffset };
    const [rows] = await pool.query(sql, execParams);
    const [countRows] = await pool.query(countSql, params);
    const total = Number(countRows?.[0]?.cnt || 0);

    return { rows: rows.map(mapEvent), total };
}


export async function searchEventsPublic({ q, page = 1, limit = 10, tag } = {}) {
    const safeLimit = Math.max(1, Math.min(100, Number(limit || 10)));
    const safePage = Number(page) > 0 ? Number(page) : 1;
    const offset = (safePage - 1) * safeLimit;

    const { rows, total } = await search({ q, tag, offset, limit: safeLimit });
    return { rows, total, page: safePage, limit: safeLimit };
}


export async function related(eventId, limit = 3) {
  const sql = `
    SELECT
      e.id, e.title, e.description, e.created_at, e.occurs_at, e.location,
      e.views, e.likes, e.dislikes, e.max_capacity, e.author_id, e.category_id,
      CONCAT(u.first_name, ' ', u.last_name) AS author_name,
      c.name AS category_name,
      GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ',') AS tags
    FROM events e
    LEFT JOIN users u ON u.id = e.author_id
    LEFT JOIN categories c ON c.id = e.category_id
    LEFT JOIN event_tags et ON et.event_id = e.id
    LEFT JOIN tags t ON t.id = et.tag_id
    WHERE e.id <> :id
      AND EXISTS (
        SELECT 1
        FROM event_tags et_other
        WHERE et_other.event_id = e.id
          AND et_other.tag_id IN (
            SELECT et_cur.tag_id FROM event_tags et_cur WHERE et_cur.event_id = :id
          )
      )
    GROUP BY
      e.id, e.title, e.description, e.created_at, e.occurs_at, e.location,
      e.views, e.likes, e.dislikes, e.max_capacity, e.author_id, e.category_id,
      u.first_name, u.last_name, c.name
    ORDER BY e.created_at DESC
    LIMIT :limit
  `;
  const params = { id: Number(eventId), limit: Math.max(1, Number(limit || 3)) };
  const [rows] = await pool.query(sql, params);
  return rows.map(mapEvent);
}

export async function mostReacted(limit = 10) {
  const safeLimit = Math.max(1, Math.min(100, Number(limit || 10)));
  const sql = `
    SELECT
      e.id, e.title, e.description, e.created_at, e.occurs_at, e.location,
      e.views, e.likes, e.dislikes, e.max_capacity, e.author_id, e.category_id,
      CONCAT(u.first_name, ' ', u.last_name) AS author_name,
      c.name AS category_name,
      GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ',') AS tags
    FROM events e
    LEFT JOIN users u ON u.id = e.author_id
    LEFT JOIN categories c ON c.id = e.category_id
    LEFT JOIN event_tags et ON et.event_id = e.id
    LEFT JOIN tags t ON t.id = et.tag_id
    GROUP BY
      e.id, e.title, e.description, e.created_at, e.occurs_at, e.location,
      e.views, e.likes, e.dislikes, e.max_capacity, e.author_id, e.category_id,
      u.first_name, u.last_name, c.name
    ORDER BY (e.likes + e.dislikes) DESC, e.created_at DESC
    LIMIT :limit
  `;
  const [rows] = await pool.query(sql, { limit: safeLimit });
  return rows.map(mapEvent);
}

export async function update(id, fields = {}) {
  const set = [];
  const params = { id: Number(id) };
  if (fields.title !== undefined) { set.push('title = :title'); params.title = String(fields.title || '').trim(); }
  if (fields.description !== undefined) { set.push('description = :description'); params.description = String(fields.description || '').trim(); }
  if (fields.occursAt !== undefined) { set.push('occurs_at = :occursAt'); params.occursAt = fields.occursAt; }
  if (fields.location !== undefined) { set.push('location = :location'); params.location = String(fields.location || '').trim(); }
  if (fields.categoryId !== undefined) { set.push('category_id = :categoryId'); params.categoryId = fields.categoryId == null ? null : Number(fields.categoryId); }
  if (fields.authorId !== undefined) { set.push('author_id = :authorId'); params.authorId = fields.authorId == null ? null : Number(fields.authorId); }
  if (fields.maxCapacity !== undefined) { set.push('max_capacity = :maxCapacity'); params.maxCapacity = fields.maxCapacity == null ? null : Number(fields.maxCapacity); }
  if (fields.likes !== undefined) { set.push('likes = :likes'); params.likes = Number(fields.likes); }
  if (fields.dislikes !== undefined) { set.push('dislikes = :dislikes'); params.dislikes = Number(fields.dislikes); }
  if (fields.views !== undefined) { set.push('views = :views'); params.views = Number(fields.views); }

  if (!set.length) {
    return await getById(id);
  }
  const sql = `
    UPDATE events
    SET ${set.join(', ')}
    WHERE id = :id
  `;
  await pool.query(sql, params);
  return await getById(id);
}

export async function remove(id) {
  const [res] = await pool.query(`DELETE FROM events WHERE id = :id`, { id: Number(id) });
  return res.affectedRows > 0;
}

const eventRepository = {
    mapEvent,
    getById,
    create,
    list,
    search,
    searchEventsPublic,
    related,
    mostReacted,
    update,
    remove,
    delete: remove,
};

export default eventRepository;