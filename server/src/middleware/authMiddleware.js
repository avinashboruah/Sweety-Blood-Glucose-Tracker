const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

/**
 * Verifies the Bearer JWT and attaches `req.userId` to the request.
 */
const authMiddleware = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError(401, 'Authentication required.');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError(401, 'Authentication required.');
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload?.userId) {
      throw new AppError(401, 'Invalid or expired token.');
    }
    req.userId = payload.userId;
    next();
  } catch {
    throw new AppError(401, 'Invalid or expired token.');
  }
};

module.exports = authMiddleware;
