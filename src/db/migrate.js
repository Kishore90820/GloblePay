const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const config = require('../config');

function trim(s) {
  return typeof s === 'string' ? s.trim().replace(/\r$/, '') : s;
}

function getPoolConfig() {
  const url = trim(config.databaseUrl);
  const defaults = { host: 'localhost', port: 5434, user: 'postgres', password: 'postgres', database: 'globepay' };
  if (!url) return defaults;
  try {
    const u = new URL(url);
    return {
      host: trim(u.hostname) || 'localhost',
      port: parseInt(trim(u.port) || '5434', 10),
      user: trim(u.username) || 'postgres',
      password: trim(u.password) ? String(trim(u.password)) : 'postgres',
      database: trim(u.pathname?.slice(1)) || 'globepay',
    };
  } catch {
    return defaults;
  }
}

const pool = new Pool(getPoolConfig());

async function waitForDb(maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const client = await pool.connect();
      await client.query('SELECT 1');
      client.release();
      return;
    } catch (err) {
      if (i === maxAttempts - 1) throw err;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

async function migrate() {
  await waitForDb();
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        applied_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    for (const file of files) {
      const name = path.basename(file, '.sql');
      const { rows } = await client.query('SELECT 1 FROM _migrations WHERE name = $1', [name]);
      if (rows.length) continue;
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      await client.query(sql);
      await client.query('INSERT INTO _migrations (name) VALUES ($1)', [name]);
      console.log('Applied:', name);
    }
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
