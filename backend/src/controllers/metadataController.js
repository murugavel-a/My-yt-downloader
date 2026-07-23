const metadataService = require('../services/metadataService');
const logger = require('../utils/logger');

async function handleMetadata(req, res, next) {
  const { url } = req.body;
  try {
    const data = await metadataService.fetchMetadata(url);
    res.json(data);
  } catch (err) {
    const code = err.code || 'UNKNOWN_ERROR';
    const statusCode = err.statusCode || (code === 'RATE_LIMITED' ? 429 : (code === 'PRIVATE_POST' || code === 'AUTH_FAILURE' ? 403 : 500));
    res.status(statusCode).json({ code, error: err.message });
  }
}

module.exports = {
  handleMetadata,
};
