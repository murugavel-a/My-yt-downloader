const { exec } = require('child_process');
const fs = require('fs');
const logger = require('./logger');

function getFFmpegBinary() {
  if (process.env.FFMPEG_PATH) {
    return process.env.FFMPEG_PATH;
  }
  if (fs.existsSync('/usr/bin/ffmpeg')) {
    return '/usr/bin/ffmpeg';
  }
  return 'ffmpeg';
}

function checkFFmpegInstalled() {
  return new Promise((resolve) => {
    const ffmpegCmd = getFFmpegBinary();
    exec(`"${ffmpegCmd}" -version`, (error) => {
      if (error) {
        logger.warn(`FFmpeg is not installed or not available at: ${ffmpegCmd}`);
        resolve(false);
      } else {
        logger.info(`FFmpeg is available: ${ffmpegCmd}`);
        resolve(true);
      }
    });
  });
}

module.exports = {
  getFFmpegBinary,
  checkFFmpegInstalled,
};
