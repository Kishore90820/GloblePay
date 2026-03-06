const adminService = require('../services/adminService');
const { success, error } = require('../lib/response');

async function freezeUser(req, res) {
  const result = await adminService.freezeUser(req.userId, req.params.id);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data);
}

async function unfreezeUser(req, res) {
  const result = await adminService.unfreezeUser(req.userId, req.params.id);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data);
}

async function reversePayment(req, res) {
  const result = await adminService.reversePayment(req.userId, req.params.id);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data);
}

async function getTransactions(req, res) {
  const limit = Math.min(parseInt(req.query.limit, 10) || 100, 500);
  const offset = parseInt(req.query.offset, 10) || 0;
  const result = await adminService.listAdminTransactions(limit, offset);
  return success(res, result.data);
}

async function getFraudFlags(req, res) {
  const limit = Math.min(parseInt(req.query.limit, 10) || 100, 500);
  const offset = parseInt(req.query.offset, 10) || 0;
  const result = await adminService.listFraudFlags(limit, offset);
  return success(res, result.data);
}

module.exports = {
  freezeUser,
  unfreezeUser,
  reversePayment,
  getTransactions,
  getFraudFlags,
};
