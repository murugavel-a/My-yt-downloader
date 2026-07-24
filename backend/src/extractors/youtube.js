const { execFile } = require('child_process');
const util = require('util');
const fs = require('fs');
const { getYtDlpBinary } = require('../downloaders/common/ytdlpHelper');
const execFileAsync = util.promisify(execFile);

class YouTubeError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'YouTubeError';
    this.code = code;
  }
}

async function getMetadata(url) {
  try {
    const ytDlpCmd = getYtDlpBinary();
    const args = ['-J', '--no-playlist', '--geo-bypass'];

    if (process.env.YOUTUBE_COOKIES_PATH && fs.existsSync(process.env.YOUTUBE_COOKIES_PATH)) {
      args.push('--cookies', process.env.YOUTUBE_COOKIES_PATH);
    }

    args.push(url);

    const { stdout } = await execFileAsync(ytDlpCmd, args, { maxBuffer: 20 * 1024 * 1024, windowsHide: true });
    const data = JSON.parse(stdout);
    
    // Process formats to return a simplified list categorized by type
    const formats = (data.formats || [])
      .filter(f => f.vcodec !== 'none' || f.acodec !== 'none')
      .map(f => {
        const isAudioOnly = f.vcodec === 'none' && f.acodec !== 'none';
        let resLabel = f.resolution;
        if (isAudioOnly) {
          resLabel = 'Audio Only';
        } else if (f.height) {
          resLabel = `${f.height}p`;
        } else if (!resLabel || resLabel === 'unknown') {
          resLabel = f.format_note || 'Video';
        }

        return {
          format_id: f.format_id,
          ext: f.ext,
          resolution: resLabel,
          filesize: f.filesize || f.filesize_approx || 0,
          vcodec: f.vcodec || 'none',
          acodec: f.acodec || 'none',
          format_note: f.format_note || '',
          fps: f.fps || 0,
          height: f.height || 0,
          width: f.width || 0,
          tbr: f.tbr || 0,
          isAudioOnly
        };
      })
      .sort((a, b) => (b.height || 0) - (a.height || 0) || (b.filesize || 0) - (a.filesize || 0));

    return {
      title: data.title || 'YouTube Video',
      thumbnail: data.thumbnail || (data.thumbnails && data.thumbnails[0]?.url) || '',
      duration: data.duration || 0,
      formats
    };
  } catch (error) {
    const stderr = (error.stderr || error.message || '').toLowerCase();
    
    if (stderr.includes('http error 429') || stderr.includes('too many requests')) {
      throw new YouTubeError('YouTube rate limited our servers. Please try again later.', 'RATE_LIMITED');
    }
    if (stderr.includes('private video') || stderr.includes('this video is private')) {
      throw new YouTubeError('This YouTube video is private.', 'PRIVATE_POST');
    }
    if (stderr.includes('video unavailable') || stderr.includes('this video has been removed') || stderr.includes('has been deleted')) {
      throw new YouTubeError('This YouTube video is unavailable or has been removed.', 'UNAVAILABLE');
    }
    if (stderr.includes('confirm your age') || stderr.includes('age-restricted')) {
      throw new YouTubeError('This video is age-restricted and cannot be downloaded.', 'AGE_RESTRICTED');
    }
    if (stderr.includes('not a valid url') || stderr.includes('is not a valid url')) {
      throw new YouTubeError('Invalid or unsupported YouTube URL.', 'INVALID_URL');
    }
    if (stderr.includes('sign in to confirm') || stderr.includes('bot')) {
      throw new YouTubeError('YouTube requested verification for this video. Please try again later or add cookies.', 'AUTH_FAILURE');
    }

    throw new YouTubeError(error.stderr ? error.stderr.trim() : error.message, 'UNKNOWN_ERROR');
  }
}

module.exports = {
  getMetadata,
  YouTubeError
};
