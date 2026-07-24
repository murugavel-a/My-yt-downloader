const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { getYtDlpBinary } = require('../downloaders/common/ytdlpHelper');

let instagramAvailable = true;
let lastCheckTime = null;
let lastCheckStatus = 'NOT_RUN';
let lastCheckError = null;

const TEST_REEL_URL = process.env.INSTAGRAM_TEST_URL || 'https://www.instagram.com/reel/DD7h6wBymk6/';

function getInstagramCookiesPath() {
  const cookiesPath = process.env.INSTAGRAM_COOKIES_PATH;
  if (cookiesPath) {
    const resolvedPath = path.isAbsolute(cookiesPath) ? cookiesPath : path.resolve(process.cwd(), cookiesPath);
    if (fs.existsSync(resolvedPath)) {
      return resolvedPath;
    }
  }
  return null;
}

async function sendAdminNotification(errorMessage) {
  const webhookUrl = process.env.ADMIN_WEBHOOK_URL;
  const alertText = `[ADMIN ALERT] Instagram session/cookies expired or blocked!\nReason: ${errorMessage}\nAction Required: Manually refresh instagram_cookies.txt`;
  
  console.error('\n' + '='.repeat(80));
  console.error(alertText);
  console.error('='.repeat(80) + '\n');

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'INSTAGRAM_AUTH_FAILED',
          timestamp: new Date().toISOString(),
          message: errorMessage,
          action_required: 'Refresh instagram_cookies.txt'
        })
      });
      console.log('[Instagram Health Check] Admin webhook notification delivered successfully.');
    } catch (err) {
      console.error('[Instagram Health Check] Failed to send admin webhook notification:', err.message);
    }
  }
}

async function runTestExtraction() {
  return new Promise((resolve, reject) => {
    const ytDlpCmd = getYtDlpBinary();
    const cookiesPath = getInstagramCookiesPath();

    const args = ['-j', '--no-playlist'];
    if (cookiesPath) {
      args.push('--cookies', cookiesPath);
    }
    args.push(TEST_REEL_URL);

    const ytDlp = spawn(ytDlpCmd, args, { windowsHide: true });
    let stderr = '';

    ytDlp.on('error', (err) => {
      reject(new Error(`yt-dlp execution error: ${err.message}`));
    });

    ytDlp.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    ytDlp.on('close', (code) => {
      if (code !== 0) {
        const errText = stderr.toLowerCase();
        if (
          errText.includes('empty media response') ||
          errText.includes('use --cookies') ||
          errText.includes('login required') ||
          errText.includes('private account')
        ) {
          const err = new Error('Instagram session/cookies expired or blocked.');
          err.code = 'AUTH_FAILURE';
          return reject(err);
        }
        const err = new Error(stderr.trim() || `yt-dlp exited with code ${code}`);
        err.code = 'HEALTH_CHECK_FAILED';
        return reject(err);
      }
      resolve(true);
    });
  });
}

async function checkInstagramHealth() {
  lastCheckTime = new Date().toISOString();
  console.log(`[Instagram Health Check] Running periodic check against test URL: ${TEST_REEL_URL}`);

  try {
    await runTestExtraction();
    instagramAvailable = true;
    lastCheckStatus = 'PASSED';
    lastCheckError = null;
    console.log('[Instagram Health Check] PASSED - Instagram downloader is operational.');
  } catch (err) {
    instagramAvailable = false;
    lastCheckStatus = 'FAILED';
    lastCheckError = err.message;
    console.warn(`[Instagram Health Check] FAILED - Marking Instagram feature as unavailable. Error: ${err.message}`);
    await sendAdminNotification(err.message);
  }
}

function startPeriodicHealthCheck(intervalMs = 30 * 60 * 1000) {
  // Schedule periodic checks without running yt-dlp synchronously on server startup
  setInterval(() => {
    checkInstagramHealth();
  }, intervalMs);
}

function getStatus() {
  return {
    available: instagramAvailable,
    lastCheckTime,
    lastCheckStatus,
    lastCheckError,
    message: instagramAvailable 
      ? 'Operational' 
      : 'Instagram downloads are temporarily unavailable — please try again later.'
  };
}

module.exports = {
  checkInstagramHealth,
  startPeriodicHealthCheck,
  getStatus
};
