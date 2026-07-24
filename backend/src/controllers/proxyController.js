const logger = require('../utils/logger');

async function handleProxyImage(req, res) {
  const imageUrl = req.query.url;
  if (!imageUrl) {
    return res.status(400).json({ error: 'Image URL query parameter is required' });
  }

  try {
    const decodedUrl = decodeURIComponent(imageUrl);
    const parsed = new URL(decodedUrl);

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return res.status(400).json({ error: 'Only HTTP and HTTPS protocols are supported for image proxying' });
    }

    let referer = 'https://www.google.com/';
    if (parsed.hostname.includes('pinterest') || parsed.hostname.includes('pinimg')) {
      referer = 'https://www.pinterest.com/';
    } else if (parsed.hostname.includes('instagram') || parsed.hostname.includes('cdninstagram')) {
      referer = 'https://www.instagram.com/';
    } else if (parsed.hostname.includes('youtube') || parsed.hostname.includes('ytimg')) {
      referer = 'https://www.youtube.com/';
    }

    const imageRes = await fetch(decodedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': referer,
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
      }
    });

    if (!imageRes.ok) {
      logger.warn(`[Proxy Image Failed] Status: ${imageRes.status}`);
      return res.status(imageRes.status).send(`Failed to fetch image: HTTP ${imageRes.status}`);
    }

    const contentType = imageRes.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');

    const arrayBuffer = await imageRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    res.send(buffer);
  } catch (err) {
    logger.error('[Proxy Image Error]:', err.message);
    res.status(500).send(`Error proxying image: ${err.message}`);
  }
}

module.exports = {
  handleProxyImage,
};
