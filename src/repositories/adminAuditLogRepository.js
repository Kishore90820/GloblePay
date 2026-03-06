const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/client');

async function create(clientOrPool, data) {
  const q = clientOrPool || pool;
  const { admin_user_id, action_type, target_type, target_id, metadata = {} } = data;
  const id = data.id || uuidv4();
  const { rows } = await q.query(
    `INSERT INTO admin_audit_log (id, admin_user_id, action_type, target_type, target_id, metadata)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [id, admin_user_id, action_type, target_type, target_id, JSON.stringify(metadata)]
  );
  return rows[0];
}

module.exports = { create };
