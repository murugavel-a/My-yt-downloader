const youtubeExtractor = require('../downloaders/youtube/youtubeDownloader');
const instagramExtractor = require('../downloaders/instagram/instagramDownloader');
const pinterestExtractor = require('../downloaders/pinterest/pinterestDownloader');
const instagramHealth = require('../downloaders/instagram/instagramHealth');
const { validateUrl } = require('../validators/urlValidator');
const { PLATFORMS } = require('../constants/platforms');
const logger = require('../utils/logger');

async function fetchMetadata(url) {
  const validation = validateUrl(url);
  if (!validation.valid) {
    const error = new Error(validation.error);
    error.code = validation.code;
    throw error;
  }

  const { platform } = validation;
  logger.info(`Fetching metadata for platform [${platform}]: ${url}`);

  if (platform === PLATFORMS.INSTAGRAM) {
    const igStatus = instagramHealth.getStatus();
    if (!igStatus.available) {
      const error = new Error(igStatus.message);
      error.code = 'INSTAGRAM_UNAVAILABLE';
      error.statusCode = 503;
      throw error;
    }
  }

  let metadata;
  if (platform === PLATFORMS.YOUTUBE) {
    metadata = await youtubeExtractor.getMetadata(url);
  } else if (platform === PLATFORMS.INSTAGRAM) {
    metadata = await instagramExtractor.getMetadata(url);
  } else if (platform === PLATFORMS.PINTEREST) {
    metadata = await pinterestExtractor.getMetadata(url);
  } else {
    const error = new Error('Unsupported URL.');
    error.code = 'UNSUPPORTED_PLATFORM';
    throw error;
  }

  metadata.platform = platform;
  return metadata;
}

module.exports = {
  fetchMetadata,
};
