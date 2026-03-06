const paymentService = require('../services/paymentService');
const { success, error } = require('../lib/response');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validateIdempotencyKey(key) {
  if (!key || typeof key !== 'string') return false;
  return UUID_REGEX.test(key.trim());
}

async function send(req, res) {
  const idempotencyKey = req.headers['idempotency-key'];
  if (!validateIdempotencyKey(idempotencyKey)) {
    return error(res, 'VALIDATION_ERROR', 'Idempotency-Key header must be a valid UUID', 400);
  }
  const result = await paymentService.sendPayment(req.userId, idempotencyKey.trim(), req.body);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data, 201);
}

async function getPayment(req, res) {
  const { id: paymentId } = req.params;
  const result = await paymentService.getPaymentById(paymentId, req.userId);
  if (result.error) return error(res, result.error.code, result.error.message);
  return success(res, result.data);
}

async function getTransactions(req, res) {
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
  const offset = parseInt(req.query.offset, 10) || 0;
  const result = await paymentService.getTransactions(req.userId, limit, offset);
  return success(res, result.data);
}

module.exports = { send, getPayment, getTransactions };
