const logger = require('../utils/logger');

function errorHandler(err, req, res, next) {
  logger.error(`[Express Error Handler] Path: ${req.path} | Message: ${err.message}`);
  
  const statusCode = err.statusCode || (err.code === 'RATE_LIMITED' ? 429 : 500);
  const responseCode = err.code || 'INTERNAL_SERVER_ERROR';

  res.status(statusCode).json({
    code: responseCode,
    error: err.message || 'An unexpected error occurred.'
  });
}

module.exports = {
  errorHandler,
};
