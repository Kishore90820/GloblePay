const { Pool } = require('pg');
const config = require('../config');

function getPoolConfig() {
  const url = (typeof config.databaseUrl === 'string' && config.databaseUrl.trim()) || null;
  if (!url) {
    return { host: 'localhost', port: 5434, user: 'postgres', password: 'postgres', database: 'globepay' };
  }
  try {
    const u = new URL(url.trim().replace(/\r$/, ''));
    const trim = (s) => (typeof s === 'string' ? s.trim().replace(/\r$/, '') : s);
    return {
      host: trim(u.hostname) || 'localhost',
      port: parseInt(trim(u.port) || '5434', 10),
      user: trim(u.username) || 'postgres',
      password: trim(u.password) != null ? String(trim(u.password)) : 'postgres',
      database: trim(u.pathname?.slice(1)) || 'globepay',
    };
  } catch {
    return { host: 'localhost', port: 5434, user: 'postgres', password: 'postgres', database: 'globepay' };
  }
}

const pool = new Pool({
  ...getPoolConfig(),
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

module.exports = { pool };
