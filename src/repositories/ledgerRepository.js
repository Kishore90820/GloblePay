const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/client');

function getBalanceFromLedger(client, walletId) {
  const q = client || pool;
  return q
    .query(
      `SELECT COALESCE(SUM(CASE WHEN credit_wallet_id = $1 THEN amount_minor WHEN debit_wallet_id = $1 THEN -amount_minor ELSE 0 END), 0)::bigint AS balance
     FROM ledger_entries
     WHERE (debit_wallet_id = $1 OR credit_wallet_id = $1) AND status = 'POSTED'`,
      [walletId]
    )
    .then(({ rows }) => BigInt(rows[0].balance));
}

async function insert(client, entry) {
  const {
    payment_id,
    reference_id,
    debit_wallet_id,
    credit_wallet_id,
    amount_minor,
    currency,
    entry_type,
    status = 'POSTED',
  } = entry;
  const id = entry.id || uuidv4();
  const { rows } = await client.query(
    `INSERT INTO ledger_entries (id, payment_id, reference_id, debit_wallet_id, credit_wallet_id, amount_minor, currency, entry_type, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      id,
      payment_id ?? null,
      reference_id ?? null,
      debit_wallet_id ?? null,
      credit_wallet_id ?? null,
      Number(amount_minor),
      currency,
      entry_type,
      status,
    ]
  );
  return rows[0];
}

module.exports = { getBalanceFromLedger, insert };
