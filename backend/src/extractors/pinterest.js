const { spawn } = require('child_process');
const { getYtDlpBinary } = require('../downloaders/common/ytdlpHelper');

class PinterestError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'PinterestError';
    this.code = code;
  }
}

async function checkOriginalsUrl(url) {
  try {
    const originalUrl = url.replace(/\/(236x|474x|564x|736x)\//, '/originals/');
    if (originalUrl === url) return url;

    const res = await fetch(originalUrl, { method: 'HEAD' });
    if (res.ok) {
      return originalUrl;
    }
  } catch (err) {
    console.warn('[Pinterest] Error checking originals URL:', err.message);
  }
  return url;
}

function classifyError(stderr, code) {
  const text = (stderr || '').toLowerCase();
  if (text.includes('not a valid url') || text.includes('invalid url')) {
    return new PinterestError('Invalid or unsupported Pinterest URL.', 'INVALID_URL');
  }
  if (text.includes('404') || text.includes('not found') || text.includes('deleted')) {
    return new PinterestError('This Pinterest pin was not found or has been deleted.', 'UNAVAILABLE');
  }
  return new PinterestError(stderr.trim() || `Pinterest extraction failed with exit code ${code}`, 'UNKNOWN_ERROR');
}

async function getMetadata(url) {
  return new Promise((resolve, reject) => {
    const ytDlpCmd = getYtDlpBinary();
    const ytDlp = spawn(ytDlpCmd, [
      '-j',
      '--no-playlist',
      url
    ], { windowsHide: true });

    let stdout = '';
    let stderr = '';

    ytDlp.on('error', (err) => {
      reject(new PinterestError(`yt-dlp execution error: ${err.message}`, 'UNKNOWN_ERROR'));
    });

    ytDlp.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    ytDlp.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    ytDlp.on('close', async (code) => {
      if (code !== 0) {
        return reject(classifyError(stderr, code));
      }

      try {
        const data = JSON.parse(stdout.trim());
        const isVideo = data.vcodec && data.vcodec !== 'none';
        
        let imageUrl = data.thumbnail || (data.thumbnails && data.thumbnails[data.thumbnails.length - 1]?.url);
        if (!imageUrl && !isVideo) {
          imageUrl = data.url;
        }
        
        if (!isVideo && imageUrl) {
          imageUrl = await checkOriginalsUrl(imageUrl);
        }

        const finalThumbnail = imageUrl || data.thumbnail || (data.thumbnails && data.thumbnails[0]?.url) || '';
        
        console.log('[Pinterest Extractor Raw Data]', {
          title: data.title || data.description || 'Pinterest Pin',
          isVideo,
          url: data.url,
          thumbnail: data.thumbnail,
          thumbnailsCount: data.thumbnails ? data.thumbnails.length : 0,
          finalThumbnail
        });

        return resolve({
          platform: 'pinterest',
          title: data.title || data.description || 'Pinterest Pin',
          thumbnail: finalThumbnail,
          duration: data.duration || 0,
          formats: [
            {
              format_id: 'best',
              ext: isVideo ? (data.ext || 'mp4') : (data.ext || 'jpg'),
              resolution: isVideo ? (data.resolution || `${data.height || 1080}p`) : 'Original HD Resolution',
              filesize: data.filesize || data.filesize_approx || 0,
              vcodec: data.vcodec || 'none',
              acodec: data.acodec || 'none',
              format_note: isVideo ? 'Highest Quality Video' : 'Original HD Image'
            }
          ]
        });
      } catch (err) {
        reject(new PinterestError(`Failed to parse Pinterest metadata: ${err.message}`, 'UNKNOWN_ERROR'));
      }
    });
  });
}

module.exports = { getMetadata, PinterestError };
