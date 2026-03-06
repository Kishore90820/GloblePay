const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/client');

async function create(clientOrPool, data) {
  const q = clientOrPool || pool;
  const { payment_id, flag_type, severity, status = 'OPEN', reason } = data;
  const id = data.id || uuidv4();
  const { rows } = await q.query(
    `INSERT INTO fraud_flags (id, payment_id, flag_type, severity, status, reason)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [id, payment_id, flag_type, severity, status, reason ?? null]
  );
  return rows[0];
}

async function listAll(limit = 100, offset = 0) {
  const { rows } = await pool.query(
    `SELECT f.*, p.sender_user_id, p.receiver_user_id, p.sender_amount_minor, p.receiver_amount_minor
     FROM fraud_flags f
     JOIN payments p ON p.id = f.payment_id
     ORDER BY f.created_at DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  return rows;
}

module.exports = { create, listAll };
