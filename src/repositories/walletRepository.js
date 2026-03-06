const { pool } = require('../db/client');

async function create(data) {
  const { user_id, currency, status = 'OPEN' } = data;
  const { rows } = await pool.query(
    `INSERT INTO wallet_accounts (user_id, currency, status)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, currency) DO NOTHING
     RETURNING *`,
    [user_id, currency, status]
  );
  return rows[0] || null;
}

async function findByUserAndCurrency(userId, currency, client = null) {
  const q = client || pool;
  const { rows } = await q.query(
    'SELECT * FROM wallet_accounts WHERE user_id = $1 AND currency = $2',
    [userId, currency]
  );
  return rows[0] || null;
}

async function findByUserAndCurrencyForUpdate(client, userId, currency) {
  const { rows } = await client.query(
    'SELECT * FROM wallet_accounts WHERE user_id = $1 AND currency = $2 FOR UPDATE',
    [userId, currency]
  );
  return rows[0] || null;
}

async function findByUserId(userId) {
  const { rows } = await pool.query(
    'SELECT * FROM wallet_accounts WHERE user_id = $1 ORDER BY currency',
    [userId]
  );
  return rows;
}

module.exports = {
  create,
  findByUserAndCurrency,
  findByUserAndCurrencyForUpdate,
  findByUserId,
};
