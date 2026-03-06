const fxService = require('../services/fxService');
const { success, error } = require('../lib/response');

async function getRates(req, res) {
  const result = await fxService.getRates();
  return success(res, result.data);
}

async function convert(req, res) {
  const from = req.query.from;
  const to = req.query.to;
  if (!from || !to) {
    return error(res, 'VALIDATION_ERROR', 'from and to query parameters are required');
  }
  const result = await fxService.getRate(from, to);
  if (result.error) {
    return error(res, result.error.code, result.error.message);
  }
  return success(res, result.data);
}

module.exports = { getRates, convert };

