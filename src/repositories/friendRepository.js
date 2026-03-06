const { pool } = require('../db/client');

async function createRequest(requesterUserId, addresseeUserId) {
  const { rows } = await pool.query(
    `INSERT INTO friend_requests (requester_user_id, addressee_user_id, status)
     VALUES ($1, $2, 'PENDING')
     RETURNING id, requester_user_id, addressee_user_id, status, created_at`,
    [requesterUserId, addresseeUserId]
  );
  return rows[0];
}

async function findPendingRequestBetween(requesterUserId, addresseeUserId) {
  const { rows } = await pool.query(
    `SELECT * FROM friend_requests
     WHERE status = 'PENDING'
       AND ((requester_user_id = $1 AND addressee_user_id = $2)
            OR (requester_user_id = $2 AND addressee_user_id = $1))
     LIMIT 1`,
    [requesterUserId, addresseeUserId]
  );
  return rows[0] || null;
}

async function findRequestById(id) {
  const { rows } = await pool.query('SELECT * FROM friend_requests WHERE id = $1', [id]);
  return rows[0] || null;
}

async function updateRequestStatus(id, status) {
  const { rows } = await pool.query(
    `UPDATE friend_requests SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return rows[0] || null;
}

async function listPendingRequestsForAddressee(addresseeUserId) {
  const { rows } = await pool.query(
    `SELECT fr.id, fr.requester_user_id, fr.addressee_user_id, fr.status, fr.created_at,
            u.id AS requester_id, u.display_name AS requester_display_name, u.handle AS requester_handle
     FROM friend_requests fr
     JOIN users u ON u.id = fr.requester_user_id
     WHERE fr.addressee_user_id = $1 AND fr.status = 'PENDING'
     ORDER BY fr.created_at DESC`,
    [addresseeUserId]
  );
  return rows.map((r) => ({
    id: r.id,
    requester_user_id: r.requester_user_id,
    addressee_user_id: r.addressee_user_id,
    status: r.status,
    created_at: r.created_at,
    requester: {
      id: r.requester_id,
      display_name: r.requester_display_name,
      handle: r.requester_handle,
    },
  }));
}

async function areFriends(userId, friendUserId) {
  const { rows } = await pool.query(
    `SELECT 1 FROM friends WHERE (user_id = $1 AND friend_user_id = $2) OR (user_id = $2 AND friend_user_id = $1) LIMIT 1`,
    [userId, friendUserId]
  );
  return rows.length > 0;
}

async function addFriendship(userId, friendUserId) {
  await pool.query(
    `INSERT INTO friends (user_id, friend_user_id) VALUES ($1, $2), ($2, $1)
     ON CONFLICT (user_id, friend_user_id) DO NOTHING`,
    [userId, friendUserId]
  );
}

async function listFriends(userId) {
  const { rows } = await pool.query(
    `SELECT u.id, u.display_name, u.handle
     FROM friends f
     JOIN users u ON u.id = f.friend_user_id
     WHERE f.user_id = $1 AND u.status = 'ACTIVE'
     ORDER BY LOWER(u.handle)`,
    [userId]
  );
  return rows;
}

async function removeFriendship(userId, friendUserId) {
  const result = await pool.query(
    `DELETE FROM friends WHERE (user_id = $1 AND friend_user_id = $2) OR (user_id = $2 AND friend_user_id = $1)`,
    [userId, friendUserId]
  );
  return result.rowCount || 0;
}

module.exports = {
  createRequest,
  findPendingRequestBetween,
  findRequestById,
  updateRequestStatus,
  listPendingRequestsForAddressee,
  areFriends,
  addFriendship,
  listFriends,
  removeFriendship,
};
