/**
 * Promote a user to ADMIN by email (for Postman / testing).
 * Usage: node scripts/make-admin.js <email>
 * Example: node scripts/make-admin.js alice@test.com
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(process.cwd(), '.env') });
const { pool } = require('../src/db/client');

const email = process.argv[2];
if (!email) {
  console.error('Usage: node scripts/make-admin.js <email>');
  process.exit(1);
}

async function main() {
  const { rows } = await pool.query(
    "UPDATE users SET role = 'ADMIN', updated_at = NOW() WHERE email = $1 RETURNING id, email, role",
    [email]
  );
  await pool.end();
  if (rows.length === 0) {
    console.error('No user found with email:', email);
    process.exit(1);
  }
  console.log('Updated:', rows[0]);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
