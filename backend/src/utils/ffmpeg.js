const { exec } = require('child_process');
const logger = require('./logger');

function checkFFmpegInstalled() {
  return new Promise((resolve) => {
    exec('ffmpeg -version', (error) => {
      if (error) {
        logger.warn('FFmpeg is not installed or not in system PATH');
        resolve(false);
      } else {
        logger.info('FFmpeg is available in system PATH');
        resolve(true);
      }
    });
  });
}

module.exports = {
  checkFFmpegInstalled,
};
