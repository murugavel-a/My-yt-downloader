const { PLATFORMS } = require('../constants/platforms');

function detectPlatform(url) {
  if (!url || typeof url !== 'string') return PLATFORMS.UNKNOWN;
  if (/youtube\.com|youtu\.be/i.test(url)) return PLATFORMS.YOUTUBE;
  if (/instagram\.com/i.test(url)) return PLATFORMS.INSTAGRAM;
  if (/pinterest\.com|pin\.it/i.test(url)) return PLATFORMS.PINTEREST;
  return PLATFORMS.UNKNOWN;
}

module.exports = {
  detectPlatform,
};
