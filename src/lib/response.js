const CODE_TO_STATUS = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INSUFFICIENT_FUNDS: 402,
  USER_FROZEN: 403,
  IDEMPOTENCY_REPLAY: 409,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
};

function success(res, data, status = 200) {
  return res.status(status).json({ ok: true, data });
}

function error(res, code, message, status) {
  const statusCode = status || CODE_TO_STATUS[code] || 400;
  return res.status(statusCode).json({
    ok: false,
    error: { code, message },
  });
}

function statusFromCode(code) {
  return CODE_TO_STATUS[code] || 400;
}

module.exports = { success, error, statusFromCode };
