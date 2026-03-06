const path = require('path');
require('dotenv').config({ path: path.resolve(process.cwd(), '.env') });

function trimUrl(url) {
  return typeof url === 'string' ? url.trim().replace(/\r$/, '') : url;
}

module.exports = {
  port: parseInt(process.env.PORT || '3000', 10),
  databaseUrl: trimUrl(process.env.DATABASE_URL) || 'postgresql://postgres:postgres@localhost:5434/globepay',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  nodeEnv: process.env.NODE_ENV || 'development',
};
