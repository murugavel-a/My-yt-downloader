const { execFile, spawn } = require('child_process');
const util = require('util');
const path = require('path');
const fs = require('fs');
const execFileAsync = util.promisify(execFile);

function getYtDlpBinary() {
  if (process.env.YT_DLP_PATH && fs.existsSync(process.env.YT_DLP_PATH)) {
    return process.env.YT_DLP_PATH;
  }

  const candidates = [
    // Project local bin directory (downloaded via render-build.sh)
    path.resolve(process.cwd(), 'bin', 'yt-dlp'),
    path.resolve(process.cwd(), 'bin', 'yt-dlp.exe'),
    path.resolve(__dirname, '../../../../bin/yt-dlp'),
    path.resolve(__dirname, '../../../../bin/yt-dlp.exe'),
    path.resolve(__dirname, '../../../bin/yt-dlp'),
    path.resolve(__dirname, '../../../bin/yt-dlp.exe'),

    // Render user local bin
    path.join(process.env.HOME || '', '.local', 'bin', 'yt-dlp'),
    '/opt/render/.local/bin/yt-dlp',

    // System binary locations
    '/usr/local/bin/yt-dlp',
    '/usr/bin/yt-dlp'
  ];

  for (const binPath of candidates) {
    if (binPath && fs.existsSync(binPath)) {
      return binPath;
    }
  }

  // Fallback to searching system PATH
  return process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp';
}

async function logYtDlpVersion(logger) {
  const binaryPath = getYtDlpBinary();
  try {
    const { stdout } = await execFileAsync(binaryPath, ['--version']);
    const version = stdout.trim();
    if (logger && typeof logger.info === 'function') {
      logger.info(`[yt-dlp] Binary detected at "${binaryPath}" (version: ${version})`);
    } else {
      console.log(`[yt-dlp] Binary detected at "${binaryPath}" (version: ${version})`);
    }
    return { path: binaryPath, version, available: true };
  } catch (err) {
    const errMsg = `Failed to execute yt-dlp binary at "${binaryPath}": ${err.message}`;
    if (logger && typeof logger.error === 'function') {
      logger.error(`[yt-dlp] ${errMsg}`);
    } else {
      console.error(`[yt-dlp] ${errMsg}`);
    }
    return { path: binaryPath, version: null, available: false, error: err.message };
  }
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
  logYtDlpVersion,
  getCookiesPath,
  execFileAsync,
  spawn
};

