const { pool } = require('../db/client');

function trimChar(val, len) {
  if (val == null || val === '') return null;
  const s = String(val).trim();
  return s.length > len ? s.slice(0, len) : s || null;
}

async function create(data) {
  const {
    id,
    email,
    phone,
    display_name,
    handle: rawHandle,
    password_hash,
    role = 'USER',
    status = 'ACTIVE',
    country_code,
    primary_currency,
  } = data;
  const handle = rawHandle ? String(rawHandle).trim().toLowerCase() : null;
  const cc = trimChar(country_code, 2);
  const pc = trimChar(primary_currency, 3) || 'USD';
  const { rows } = await pool.query(
    `INSERT INTO users (id, email, phone, display_name, handle, password_hash, role, status, country_code, primary_currency)
     VALUES (COALESCE($1, gen_random_uuid()), $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [id, email, phone ?? null, display_name ?? null, handle, password_hash, role, status, cc, pc]
  );
  return rows[0];
}

async function findByEmail(email) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0] || null;
}

async function findByHandle(handle) {
  if (!handle || typeof handle !== 'string') return null;
  const h = handle.trim().toLowerCase();
  const { rows } = await pool.query('SELECT * FROM users WHERE LOWER(handle) = $1', [h]);
  return rows[0] || null;
}

async function search(query, limit = 10, excludeUserId = null) {
  if (!query || String(query).trim().length === 0) return [];
  const q = `%${String(query).trim().toLowerCase().replace(/%/g, '\\%')}%`;
  const params = [q, limit];
  let sql = `
    SELECT id, display_name, handle FROM users
    WHERE status = 'ACTIVE'
      AND (LOWER(handle) LIKE $1 OR LOWER(display_name) LIKE $1)
  `;
  if (excludeUserId) {
    params.push(excludeUserId);
    sql += ` AND id != $${params.length}`;
  }
  sql += ` ORDER BY LOWER(handle) LIMIT $2`;
  const { rows } = await pool.query(sql, params);
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0] || null;
}

async function updateStatus(id, status) {
  const { rows } = await pool.query(
    'UPDATE users SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
    [status, id]
  );
  return rows[0] || null;
}

module.exports = { create, findByEmail, findByHandle, findById, updateStatus, search };
