const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/client');

async function create(client, data) {
  const {
    reference_id,
    sender_user_id,
    receiver_user_id,
    sender_currency,
    receiver_currency,
    sender_amount_minor,
    receiver_amount_minor,
    fx_rate,
    fx_fee_minor = 0,
    status,
    idempotency_key,
    idempotency_scope,
  } = data;
  const id = data.id || uuidv4();
  const { rows } = await client.query(
    `INSERT INTO payments (id, reference_id, sender_user_id, receiver_user_id, sender_currency, receiver_currency,
      sender_amount_minor, receiver_amount_minor, fx_rate, fx_fee_minor, status, idempotency_key, idempotency_scope)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING *`,
    [
      id,
      reference_id ?? null,
      sender_user_id,
      receiver_user_id,
      sender_currency,
      receiver_currency,
      Number(sender_amount_minor),
      Number(receiver_amount_minor),
      fx_rate ? String(fx_rate) : null,
      Number(fx_fee_minor),
      status,
      idempotency_key,
      idempotency_scope,
    ]
  );
  return rows[0];
}

async function updateStatus(client, paymentId, status, failureCode = null, failureMessage = null) {
  const { rows } = await client.query(
    `UPDATE payments SET status = $1, failure_code = $2, failure_message = $3, updated_at = NOW() WHERE id = $4 RETURNING *`,
    [status, failureCode, failureMessage, paymentId]
  );
  return rows[0] || null;
}

async function findByIdempotency(client, idempotencyScope, idempotencyKey) {
  const q = client || pool;
  const { rows } = await q.query(
    'SELECT * FROM payments WHERE idempotency_scope = $1 AND idempotency_key = $2',
    [idempotencyScope, idempotencyKey]
  );
  return rows[0] || null;
}

async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM payments WHERE id = $1', [id]);
  return rows[0] || null;
}

async function listForUser(userId, limit = 50, offset = 0) {
  const { rows } = await pool.query(
    `SELECT * FROM payments WHERE sender_user_id = $1 OR receiver_user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );
  return rows;
}

async function listAll(limit = 100, offset = 0) {
  const { rows } = await pool.query(
    'SELECT * FROM payments ORDER BY created_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  return rows;
}

module.exports = {
  create,
  updateStatus,
  findByIdempotency,
  findById,
  listForUser,
  listAll,
};
