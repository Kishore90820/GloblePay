const userRepository = require('../repositories/userRepository');
const friendRepository = require('../repositories/friendRepository');

async function resolveAddressee(addresseeUserId, addresseeHandle) {
  if (addresseeUserId) {
    const u = await userRepository.findById(addresseeUserId);
    return u || null;
  }
  if (addresseeHandle && String(addresseeHandle).trim()) {
    return userRepository.findByHandle(addresseeHandle.trim());
  }
  return null;
}

async function sendRequest(requesterUserId, body) {
  const { addresseeUserId, addresseeHandle } = body || {};
  if (!addresseeUserId && !addresseeHandle) {
    return { error: { code: 'VALIDATION_ERROR', message: 'Provide addresseeUserId or addresseeHandle' } };
  }
  const addressee = await resolveAddressee(addresseeUserId, addresseeHandle);
  if (!addressee) {
    return { error: { code: 'NOT_FOUND', message: 'User not found' } };
  }
  const addresseeId = addressee.id;
  if (addresseeId === requesterUserId) {
    return { error: { code: 'VALIDATION_ERROR', message: 'You cannot send a friend request to yourself' } };
  }
  if (addressee.status !== 'ACTIVE') {
    return { error: { code: 'VALIDATION_ERROR', message: 'That user cannot receive friend requests' } };
  }
  const alreadyFriends = await friendRepository.areFriends(requesterUserId, addresseeId);
  if (alreadyFriends) {
    return { error: { code: 'CONFLICT', message: 'You are already friends' } };
  }
  const existing = await friendRepository.findPendingRequestBetween(requesterUserId, addresseeId);
  if (existing) {
    return { error: { code: 'CONFLICT', message: 'A friend request already exists between you' } };
  }
  const request = await friendRepository.createRequest(requesterUserId, addresseeId);
  return {
    data: {
      id: request.id,
      requester_user_id: request.requester_user_id,
      addressee_user_id: request.addressee_user_id,
      status: request.status,
      created_at: request.created_at,
    },
  };
}

async function listPendingRequests(userId) {
  const list = await friendRepository.listPendingRequestsForAddressee(userId);
  return {
    data: list.map((r) => ({
      id: r.id,
      requester_user_id: r.requester_user_id,
      addressee_user_id: r.addressee_user_id,
      status: r.status,
      created_at: r.created_at,
      requester: r.requester,
    })),
  };
}

async function acceptRequest(userId, requestId) {
  const req = await friendRepository.findRequestById(requestId);
  if (!req) {
    return { error: { code: 'NOT_FOUND', message: 'Friend request not found' } };
  }
  if (req.addressee_user_id !== userId) {
    return { error: { code: 'FORBIDDEN', message: 'You can only accept requests sent to you' } };
  }
  if (req.status !== 'PENDING') {
    return { error: { code: 'CONFLICT', message: 'Request is no longer pending' } };
  }
  await friendRepository.updateRequestStatus(requestId, 'ACCEPTED');
  await friendRepository.addFriendship(req.requester_user_id, req.addressee_user_id);
  return { data: { id: req.id, status: 'ACCEPTED' } };
}

async function rejectRequest(userId, requestId) {
  const req = await friendRepository.findRequestById(requestId);
  if (!req) {
    return { error: { code: 'NOT_FOUND', message: 'Friend request not found' } };
  }
  if (req.addressee_user_id !== userId) {
    return { error: { code: 'FORBIDDEN', message: 'You can only reject requests sent to you' } };
  }
  if (req.status !== 'PENDING') {
    return { error: { code: 'CONFLICT', message: 'Request is no longer pending' } };
  }
  await friendRepository.updateRequestStatus(requestId, 'REJECTED');
  return { data: { id: req.id, status: 'REJECTED' } };
}

async function listFriends(userId) {
  const list = await friendRepository.listFriends(userId);
  return { data: list };
}

async function removeFriend(userId, friendUserId) {
  const areFriends = await friendRepository.areFriends(userId, friendUserId);
  if (!areFriends) {
    return { error: { code: 'NOT_FOUND', message: 'Friendship not found' } };
  }
  await friendRepository.removeFriendship(userId, friendUserId);
  return { data: { removed: true } };
}

module.exports = {
  sendRequest,
  listPendingRequests,
  acceptRequest,
  rejectRequest,
  listFriends,
  removeFriend,
};
