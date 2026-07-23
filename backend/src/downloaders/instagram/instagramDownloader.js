const { getYtDlpBinary, getCookiesPath, spawn } = require('../common/ytdlpHelper');
const logger = require('../../utils/logger');

class InstagramError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'InstagramError';
    this.code = code;
  }
}

function classifyError(stderr, code) {
  const text = (stderr || '').toLowerCase();
  
  if (text.includes('private account') || text.includes('private post')) {
    return new InstagramError('This Instagram post is from a private account.', 'PRIVATE_POST');
  }

  if (
    text.includes('empty media response') ||
    text.includes('use --cookies') ||
    text.includes('login required') ||
    text.includes('login') ||
    text.includes('authentication')
  ) {
    return new InstagramError('Instagram downloads are temporarily unavailable due to server authentication updates.', 'AUTH_FAILURE');
  }

  if (text.includes('not a valid url') || text.includes('invalid url') || text.includes('unable to download web page')) {
    return new InstagramError('Invalid or unsupported Instagram URL.', 'INVALID_URL');
  }

  if (text.includes('rate limit') || text.includes('429') || text.includes('too many requests')) {
    return new InstagramError('Instagram rate limit reached. Please try again later.', 'RATE_LIMITED');
  }

  return new InstagramError(`Instagram extraction error: ${stderr.trim() || `Process exited with code ${code}`}`, 'TRANSIENT_ERROR');
}

function executeYtDlp(url) {
  return new Promise((resolve, reject) => {
    const ytDlpCmd = getYtDlpBinary();
    const cookiesPath = getCookiesPath('instagram');

    const args = ['-j', '--no-playlist'];
    if (cookiesPath) {
      args.push('--cookies', cookiesPath);
    }
    args.push(url);

    const ytDlp = spawn(ytDlpCmd, args, { windowsHide: true });

    let stdout = '';
    let stderr = '';

    ytDlp.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    ytDlp.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    ytDlp.on('close', (code) => {
      if (code !== 0) {
        return reject(classifyError(stderr, code));
      }

      try {
        const lines = stdout.trim().split('\n').filter(Boolean);
        const jsonObjects = lines.map(line => JSON.parse(line));

        if (jsonObjects.length === 1) {
          const data = jsonObjects[0];
          
          if (data.entries && data.entries.length > 0) {
            const items = data.entries.map((item, idx) => ({
              id: item.id || `item_${idx + 1}`,
              title: item.title || `Item ${idx + 1}`,
              thumbnail: item.thumbnail || item.url,
              url: item.url,
              ext: item.ext || (item.vcodec !== 'none' ? 'mp4' : 'jpg'),
              isVideo: item.vcodec !== 'none' && item.vcodec !== undefined
            }));

            return resolve({
              platform: 'instagram',
              isCarousel: true,
              title: data.title || data.description || 'Instagram Post',
              thumbnail: items[0]?.thumbnail || data.thumbnail || '',
              duration: data.duration || 0,
              items,
              formats: [
                {
                  format_id: 'best',
                  ext: 'zip',
                  resolution: `${items.length} items`,
                  filesize: 0,
                  vcodec: 'none',
                  acodec: 'none',
                  format_note: 'ZIP Archive (All Items)'
                }
              ]
            });
          }

          const bestThumbnail = data.thumbnail || (data.thumbnails && data.thumbnails[0]?.url) || '';
          return resolve({
            platform: 'instagram',
            isCarousel: false,
            title: data.title || data.description || 'Instagram Post',
            thumbnail: bestThumbnail,
            duration: data.duration || 0,
            formats: [
              {
                format_id: 'best',
                ext: data.ext || (data.vcodec !== 'none' ? 'mp4' : 'jpg'),
                resolution: data.resolution || (data.height ? `${data.height}p` : 'Highest Quality'),
                filesize: data.filesize || data.filesize_approx || 0,
                vcodec: data.vcodec || 'unknown',
                acodec: data.acodec || 'unknown',
                format_note: 'Highest Quality'
              }
            ]
          });
        } else if (jsonObjects.length > 1) {
          const items = jsonObjects.map((data, idx) => ({
            id: data.id || `item_${idx + 1}`,
            title: data.title || `Item ${idx + 1}`,
            thumbnail: data.thumbnail || data.url,
            url: data.url,
            ext: data.ext || (data.vcodec !== 'none' ? 'mp4' : 'jpg'),
            isVideo: data.vcodec !== 'none' && data.vcodec !== undefined
          }));

          return resolve({
            platform: 'instagram',
            isCarousel: true,
            title: jsonObjects[0].title || 'Instagram Post',
            thumbnail: items[0]?.thumbnail || '',
            duration: jsonObjects[0].duration || 0,
            items,
            formats: [
              {
                format_id: 'best',
                ext: 'zip',
                resolution: `${items.length} items`,
                filesize: 0,
                vcodec: 'none',
                acodec: 'none',
                format_note: 'ZIP Archive (All Items)'
              }
            ]
          });
        }
      } catch (err) {
        reject(new InstagramError(`Failed to parse Instagram metadata: ${err.message}`, 'TRANSIENT_ERROR'));
      }
    });
  });
}

async function getMetadata(url) {
  try {
    return await executeYtDlp(url);
  } catch (err) {
    if (err.code === 'TRANSIENT_ERROR') {
      logger.warn(`[Instagram Extractor] Transient failure detected for ${url}. Retrying once in 2 seconds...`);
      await new Promise((r) => setTimeout(r, 2000));
      return await executeYtDlp(url);
    }
    throw err;
  }
}

module.exports = { getMetadata, InstagramError };
