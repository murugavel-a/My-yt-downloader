const { execFile, spawn } = require('child_process');
const util = require('util');
const path = require('path');
const fs = require('fs');
const execFileAsync = util.promisify(execFile);

function getYtDlpBinary() {
  if (process.env.YT_DLP_PATH) {
    return process.env.YT_DLP_PATH;
  }
  if (fs.existsSync('/usr/local/bin/yt-dlp')) {
    return '/usr/local/bin/yt-dlp';
  }
  return 'yt-dlp';
}

function getCookiesPath(platform) {
  if (platform === 'instagram' && process.env.INSTAGRAM_COOKIES_PATH) {
    const cookiesPath = process.env.INSTAGRAM_COOKIES_PATH;
    const resolvedPath = path.isAbsolute(cookiesPath) ? cookiesPath : path.resolve(process.cwd(), cookiesPath);
    if (fs.existsSync(resolvedPath)) {
      return resolvedPath;
    }
  }
  if (platform === 'youtube' && process.env.YOUTUBE_COOKIES_PATH) {
    const cookiesPath = process.env.YOUTUBE_COOKIES_PATH;
    const resolvedPath = path.isAbsolute(cookiesPath) ? cookiesPath : path.resolve(process.cwd(), cookiesPath);
    if (fs.existsSync(resolvedPath)) {
      return resolvedPath;
    }
  }
  return null;
}

module.exports = {
  getYtDlpBinary,
  getCookiesPath,
  execFileAsync,
  spawn
};
