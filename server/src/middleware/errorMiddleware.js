const AppError = require('../utils/AppError');

/**
// Central Express error handler returning a consistent JSON error payload.
 */
const errorMiddleware = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  if (err?.code === '23505') {
    return res.status(409).json({ error: 'Resource already exists.' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error.' });
};

module.exports = errorMiddleware;
