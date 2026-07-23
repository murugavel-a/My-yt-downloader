const express = require('express');
const youtubeExtractor = require('../extractors/youtube');
const instagramExtractor = require('../extractors/instagram');
const pinterestExtractor = require('../extractors/pinterest');
const instagramHealth = require('../health/instagramHealth');

const { downloadQueue, connection, progressEmitter, pauseJob, resumeJob, cancelJob } = require('../queue/queue');
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis').default;
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const isDev = process.env.NODE_ENV === 'development';

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: isDev ? 100 : 10, // 100 downloads/hr in development, 10 downloads/hr in production
  standardHeaders: true, 
  legacyHeaders: false, 
  store: new RedisStore({
    sendCommand: (...args) => connection.call(...args),
  }),
  message: { code: 'RATE_LIMITED', error: 'Too many download requests from this IP. Please try again later.' }
});

function detectPlatform(url) {
  if (/youtube\.com|youtu\.be/i.test(url)) return 'youtube';
  if (/instagram\.com/i.test(url)) return 'instagram';
  if (/pinterest\.com|pin\.it/i.test(url)) return 'pinterest';
  return 'unknown';
}

router.get('/status', (req, res) => {
  const igStatus = instagramHealth.getStatus();
  res.json({
    status: 'ok',
    platforms: {
      youtube: { available: true, message: 'Operational' },
      pinterest: { available: true, message: 'Operational' },
      instagram: igStatus
    }
  });
});

router.get('/proxy-image', async (req, res) => {
  const imageUrl = req.query.url;
  if (!imageUrl) {
    return res.status(400).json({ error: 'Image URL query parameter is required' });
  }

  try {
    const decodedUrl = decodeURIComponent(imageUrl);
    const parsed = new URL(decodedUrl);

    let referer = 'https://www.google.com/';
    if (parsed.hostname.includes('pinterest') || parsed.hostname.includes('pinimg')) {
      referer = 'https://www.pinterest.com/';
    } else if (parsed.hostname.includes('instagram') || parsed.hostname.includes('cdninstagram')) {
      referer = 'https://www.instagram.com/';
    } else if (parsed.hostname.includes('youtube') || parsed.hostname.includes('ytimg')) {
      referer = 'https://www.youtube.com/';
    }

    console.log(`[Proxy Image Request] URL: ${decodedUrl} | Referer: ${referer}`);

    const imageRes = await fetch(decodedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': referer,
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
      }
    });

    if (!imageRes.ok) {
      const responseHeaders = Object.fromEntries(imageRes.headers.entries());
      console.warn(`[Proxy Image Failed] HTTP Status: ${imageRes.status} ${imageRes.statusText}`);
      console.warn(`[Proxy Image Failed Headers]`, responseHeaders);
      return res.status(imageRes.status).send(`Failed to fetch image: HTTP ${imageRes.status}`);
    }

    const contentType = imageRes.headers.get('content-type') || 'image/jpeg';
    console.log(`[Proxy Image Success] Content-Type: ${contentType} | Size: ${imageRes.headers.get('content-length') || 'unknown'} bytes`);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');

    const arrayBuffer = await imageRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    res.send(buffer);
  } catch (err) {
    console.error('[Proxy Image Error Trace]:', err.stack || err.message);
    res.status(500).send(`Error proxying image: ${err.message}`);
  }
});

router.post('/metadata', async (req, res) => {
  const { url } = req.body;
  console.log(`[API] Fetching metadata for URL: ${url}`);
  if (!url) {
    console.warn('[API] Request failed: URL is required');
    return res.status(400).json({ code: 'INVALID_URL', error: 'URL is required' });
  }

  const platform = detectPlatform(url);
  console.log(`[API] Detected platform: ${platform}`);

  if (platform === 'instagram') {
    const igStatus = instagramHealth.getStatus();
    if (!igStatus.available) {
      return res.status(503).json({
        code: 'INSTAGRAM_UNAVAILABLE',
        error: igStatus.message
      });
    }
  }

  try {
    let metadata;
    if (platform === 'youtube') {
      metadata = await youtubeExtractor.getMetadata(url);
    } else if (platform === 'instagram') {
      metadata = await instagramExtractor.getMetadata(url);
    } else if (platform === 'pinterest') {
      metadata = await pinterestExtractor.getMetadata(url);
    } else {
      return res.status(400).json({ code: 'INVALID_URL', error: 'Unsupported URL. Only YouTube, Instagram, and Pinterest links are supported.' });
    }

    metadata.platform = platform;
    console.log(`[API] Successfully fetched ${platform} metadata for: "${metadata.title}"`);
    res.json(metadata);
  } catch (err) {
    console.error(`[API] Error fetching ${platform} metadata:`, err);
    const code = err.code || (err.message === 'RATE_LIMITED' ? 'RATE_LIMITED' : 'UNKNOWN_ERROR');
    const statusCode = code === 'RATE_LIMITED' ? 429 : (code === 'PRIVATE_POST' || code === 'AUTH_FAILURE' ? 403 : 500);
    res.status(statusCode).json({ code, error: err.message });
  }
});

function sanitizeFilename(title, ext = 'mp4') {
  if (!title || typeof title !== 'string' || !title.trim()) {
    return `download-${Date.now()}.${ext}`;
  }

  // Remove OS invalid characters: / \ : * ? " < > | and control characters
  let clean = title
    .replace(/[/\\?%*:|"<>]/g, '')
    .replace(/[\x00-\x1F\x7F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Remove trailing dots/spaces
  clean = clean.replace(/[. ]+$/, '');

  // Truncate to ~150 chars max
  if (clean.length > 150) {
    clean = clean.substring(0, 150).trim();
  }

  if (!clean) {
    return `download-${Date.now()}.${ext}`;
  }

  const cleanExt = ext.replace(/^\./, '');
  return `${clean}.${cleanExt}`;
}

router.post('/download', limiter, async (req, res) => {
  const { url, format_id, isAudioOnly, isCarousel, items, title } = req.body;
  console.log(`[API] Download request received for URL: ${url}, format: ${format_id}, isAudioOnly: ${isAudioOnly}, isCarousel: ${isCarousel}, title: "${title}"`);
  if (!url || !format_id) {
    console.warn('[API] Download request failed: URL and format_id are required');
    return res.status(400).json({ error: 'URL and format_id are required' });
  }

  try {
    const jobId = uuidv4();

    await downloadQueue.add('download', { url, format_id, isAudioOnly: !!isAudioOnly, isCarousel: !!isCarousel, items: items || [], title: title || '', jobId }, {
      jobId,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000, 
      }
    });

    console.log(`[API] Created download job: ${jobId}`);
    res.json({ jobId });
  } catch (err) {
    console.error('[API] Error adding download job to queue:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/jobs/:jobId/pause', (req, res) => {
  const { jobId } = req.params;
  console.log(`[API] Pause requested for job: ${jobId}`);
  const success = pauseJob(jobId);
  res.json({ success });
});

router.post('/jobs/:jobId/resume', (req, res) => {
  const { jobId } = req.params;
  console.log(`[API] Resume requested for job: ${jobId}`);
  const success = resumeJob(jobId);
  res.json({ success });
});

router.post('/jobs/:jobId/cancel', (req, res) => {
  const { jobId } = req.params;
  console.log(`[API] Cancel requested for job: ${jobId}`);
  const success = cancelJob(jobId);
  res.json({ success });
});

router.get('/progress/:jobId', async (req, res) => {
  const { jobId } = req.params;
  
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const job = await downloadQueue.getJob(jobId);
  if (job) {
    const state = await job.getState();
    if (state === 'completed') {
      res.write(`data: ${JSON.stringify({ state: 'completed', percent: 100, downloadUrl: `/api/file/${jobId}` })}\n\n`);
      return res.end();
    } else if (state === 'failed') {
      res.write(`data: ${JSON.stringify({ state: 'failed', error: job.failedReason || 'Download failed' })}\n\n`);
      return res.end();
    }
  }

  const onProgress = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
    if (data.state === 'completed' || data.state === 'failed' || data.state === 'cancelled') {
      progressEmitter.off(`progress:${jobId}`, onProgress);
      res.end();
    }
  };

  progressEmitter.on(`progress:${jobId}`, onProgress);

  req.on('close', () => {
    progressEmitter.off(`progress:${jobId}`, onProgress);
  });
});

router.get('/status/:jobId', async (req, res) => {
  const { jobId } = req.params;
  const job = await downloadQueue.getJob(jobId);
  
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const state = await job.getState();
  
  if (state === 'completed') {
    res.json({ state, downloadUrl: `/api/file/${jobId}` });
  } else if (state === 'failed') {
    res.json({ state, error: job.failedReason });
  } else {
    res.json({ state }); 
  }
});

router.get('/stream/:jobId', async (req, res) => {
  const { jobId } = req.params;
  const { title } = req.query;

  const tempDir = path.join(__dirname, '../../temp');
  if (!fs.existsSync(tempDir)) {
    return res.status(404).json({ error: 'Temp directory not found' });
  }

  const files = fs.readdirSync(tempDir);
  const targetFile = files.find(f => f.startsWith(jobId));

  if (!targetFile) {
    console.warn(`[API Stream] File for jobId ${jobId} not ready on disk yet.`);
    return res.status(404).json({ error: 'Download stream starting...' });
  }

  const filePath = path.join(tempDir, targetFile);
  const ext = path.extname(targetFile).replace('.', '') || 'mp4';

  let rawTitle = title ? decodeURIComponent(title) : null;
  if (!rawTitle) {
    const job = await downloadQueue.getJob(jobId);
    if (job && job.data && job.data.title) {
      rawTitle = job.data.title;
    }
  }

  const downloadName = sanitizeFilename(rawTitle, ext);
  const asciiName = downloadName.replace(/[^\x20-\x7E]/g, '_');
  const encodedName = encodeURIComponent(downloadName);

  const isAudio = targetFile.endsWith('.m4a') || targetFile.endsWith('.mp3');

  console.log(`[API Stream] Direct streaming file to browser: ${filePath} as "${downloadName}"`);

  res.setHeader('Content-Type', isAudio ? 'audio/mpeg' : 'video/mp4');
  res.setHeader('Content-Disposition', `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`);
  res.setHeader('Accept-Ranges', 'bytes');

  const stream = fs.createReadStream(filePath);
  stream.pipe(res);

  stream.on('error', (err) => {
    console.error(`[API Stream] Error streaming file ${filePath}:`, err);
  });
});

router.get('/file/:jobId', async (req, res) => {
  const { jobId } = req.params;
  const { title } = req.query;
  const tempDir = path.join(__dirname, '../../temp');
  
  console.log(`[API] File download request received for jobId: ${jobId}`);

  if (!fs.existsSync(tempDir)) {
    return res.status(404).json({ error: 'File not found' });
  }

  const files = fs.readdirSync(tempDir);
  const downloadedFile = files.find(f => f.startsWith(jobId));
  
  if (!downloadedFile) {
    return res.status(404).json({ error: 'File not found or expired' });
  }

  const filePath = path.join(tempDir, downloadedFile);
  const ext = path.extname(downloadedFile).replace('.', '') || 'mp4';

  let rawTitle = title ? decodeURIComponent(title) : null;
  if (!rawTitle) {
    const job = await downloadQueue.getJob(jobId);
    if (job && job.data && job.data.title) {
      rawTitle = job.data.title;
    }
  }

  const downloadName = sanitizeFilename(rawTitle, ext);
  const asciiName = downloadName.replace(/[^\x20-\x7E]/g, '_');
  const encodedName = encodeURIComponent(downloadName);

  console.log(`[API] Delivering file ${filePath} with sanitized filename: "${downloadName}"`);

  res.setHeader('Content-Disposition', `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`);

  res.download(filePath, downloadName, (err) => {
    if (err) {
      console.error(`[API] Error delivering file ${filePath}:`, err);
    } else {
      console.log(`[API] File successfully sent to client. Deleting temp file: ${filePath}`);
      try {
        fs.unlinkSync(filePath);
      } catch (unlinkErr) {
        console.error(`[API] Error unlinking temp file ${filePath}:`, unlinkErr);
      }
    }
  });
});

module.exports = router;
