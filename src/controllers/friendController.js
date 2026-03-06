const friendService = require('../services/friendService');
const { success, error } = require('../lib/response');

async function sendRequest(req, res) {
  const result = await friendService.sendRequest(req.userId, req.body);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data, 201);
}

async function listPendingRequests(req, res) {
  const result = await friendService.listPendingRequests(req.userId);
  return success(res, result.data);
}

async function acceptRequest(req, res) {
  const result = await friendService.acceptRequest(req.userId, req.params.id);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data);
}

async function rejectRequest(req, res) {
  const result = await friendService.rejectRequest(req.userId, req.params.id);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data);
}

async function listFriends(req, res) {
  const result = await friendService.listFriends(req.userId);
  return success(res, result.data);
}

async function removeFriend(req, res) {
  const result = await friendService.removeFriend(req.userId, req.params.userId);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data);
}

module.exports = {
  sendRequest,
  listPendingRequests,
  acceptRequest,
  rejectRequest,
  listFriends,
  removeFriend,
};
