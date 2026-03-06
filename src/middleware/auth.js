const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const { error } = require('../lib/response');

async function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 'UNAUTHORIZED', 'Missing or invalid Authorization header', 401);
  }
  const token = authHeader.slice(7);
  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret);
  } catch (err) {
    return error(res, 'UNAUTHORIZED', 'Invalid or expired token', 401);
  }
  const user = await userRepository.findById(decoded.userId);
  if (!user) {
    return error(res, 'UNAUTHORIZED', 'User not found', 401);
  }
  if (user.status !== 'ACTIVE') {
    return error(res, 'USER_FROZEN', 'Account is frozen or closed', 403);
  }
  req.user = user;
  req.userId = user.id;
  next();
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'ADMIN') {
    return error(res, 'FORBIDDEN', 'Admin access required', 403);
  }
  next();
}

module.exports = { auth, adminOnly };
