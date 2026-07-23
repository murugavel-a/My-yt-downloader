const { detectPlatform } = require('../helpers/platformDetector');
const { PLATFORMS } = require('../constants/platforms');

function validateUrl(url) {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return { valid: false, error: 'URL is required', code: 'INVALID_URL' };
  }

  try {
    new URL(url.trim());
  } catch (err) {
    return { valid: false, error: 'Invalid URL format', code: 'INVALID_URL' };
  }

  const platform = detectPlatform(url);
  if (platform === PLATFORMS.UNKNOWN) {
    return { 
      valid: false, 
      error: 'Unsupported URL. Only YouTube, Instagram, and Pinterest links are supported.',
      code: 'UNSUPPORTED_PLATFORM'
    };
  }

  return { valid: true, platform };
}

module.exports = {
  validateUrl,
};
