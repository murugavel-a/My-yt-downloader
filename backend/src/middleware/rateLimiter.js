const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis').default;
const { connection } = require('../queue/queue');
const config = require('../config');

const downloadLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => connection.call(...args),
  }),
  message: {
    code: 'RATE_LIMITED',
    error: 'Too many download requests from this IP. Please try again later.'
  }
});

module.exports = {
  downloadLimiter,
};
