const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { startPeriodicHealthCheck } = require('./downloaders/instagram/instagramHealth');
const fs = require('fs');
const path = require('path');

// Start periodic Instagram cookie health check (runs immediately + every 30 mins)
startPeriodicHealthCheck(30 * 60 * 1000);

// Cleanup expired temporary files periodically
setInterval(() => {
  const tempDir = config.storage.temp;
  if (fs.existsSync(tempDir)) {
    const now = Date.now();
    try {
      const files = fs.readdirSync(tempDir);
      files.forEach(file => {
        const filePath = path.join(tempDir, file);
        const stats = fs.statSync(filePath);
        if (now - stats.mtimeMs > config.cleanup.maxAgeMs) {
          fs.unlinkSync(filePath);
          logger.info(`Cleaned up expired temp file: ${file}`);
        }
      });
    } catch (err) {
      logger.error('Error during scheduled temp cleanup:', err.message);
    }
  }
}, config.cleanup.intervalMs);

const { logYtDlpVersion, logYoutubeCookiesStatus } = require('./downloaders/common/ytdlpHelper');

const server = app.listen(config.port, '0.0.0.0', () => {
  logger.info(`Backend API server running on port ${config.port} [${config.env}]`);
  logYtDlpVersion(logger);
  logYoutubeCookiesStatus(logger);
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});
