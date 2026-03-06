const { pool } = require('../db/client');

async function getLatestRate(baseCurrency, quoteCurrency) {
  if (baseCurrency === quoteCurrency) return { rate: 1 };
  let { rows } = await pool.query(
    `SELECT * FROM fx_rates
     WHERE base_currency = $1 AND quote_currency = $2
     ORDER BY effective_at DESC
     LIMIT 1`,
    [baseCurrency, quoteCurrency]
  );
  if (rows[0]) return rows[0];
  const { rows: reverse } = await pool.query(
    `SELECT * FROM fx_rates
     WHERE base_currency = $1 AND quote_currency = $2
     ORDER BY effective_at DESC
     LIMIT 1`,
    [quoteCurrency, baseCurrency]
  );
  if (reverse[0]) return { ...reverse[0], rate: 1 / Number(reverse[0].rate) };
  return null;
}

async function getAllRates() {
  const { rows } = await pool.query(
    `SELECT DISTINCT ON (base_currency, quote_currency) base_currency, quote_currency, rate, effective_at, source
     FROM fx_rates
     ORDER BY base_currency, quote_currency, effective_at DESC`
  );
  return rows;
}

async function insert(clientOrPool, data) {
  const q = clientOrPool || pool;
  const { base_currency, quote_currency, rate, effective_at, source = 'POC_STATIC' } = data;
  const { rows } = await q.query(
    `INSERT INTO fx_rates (base_currency, quote_currency, rate, effective_at, source)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [base_currency, quote_currency, String(rate), effective_at || new Date(), source]
  );
  return rows[0];
}

async function upsertLatest(clientOrPool, data) {
  const q = clientOrPool || pool;
  const { base_currency, quote_currency, rate, effective_at, source = 'EXTERNAL_API' } = data;
  const ts = effective_at || new Date();
  const { rows } = await q.query(
    `INSERT INTO fx_rates (base_currency, quote_currency, rate, effective_at, source)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [base_currency, quote_currency, String(rate), ts, source]
  );
  return rows[0];
}

module.exports = { getLatestRate, getAllRates, insert, upsertLatest };

