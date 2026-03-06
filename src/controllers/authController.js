const authService = require('../services/authService');
const { success, error } = require('../lib/response');

async function signup(req, res) {
  const result = await authService.signup(req.body);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data, 201);
}

async function login(req, res) {
  const result = await authService.login(req.body);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data);
}

function me(req, res) {
  const result = authService.me(req.user);
  return success(res, result.data);
}

async function getWallets(req, res) {
  const result = await authService.getWallets(req.userId);
  return success(res, result.data);
}

async function getBalance(req, res) {
  const currency = req.query.currency || req.user.primary_currency || 'USD';
  const result = await authService.getBalance(req.userId, currency);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data);
}

async function searchUsers(req, res) {
  const q = req.query.q;
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 20);
  const result = await authService.searchUsers(req.userId, q, limit);
  return success(res, result.data);
}

module.exports = { signup, login, me, getWallets, getBalance, searchUsers };
