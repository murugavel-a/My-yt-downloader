const path = require('path');
const fs = require('fs');
require('dotenv').config();

const ROOT_DIR = path.resolve(__dirname, '../../..');
const BACKEND_DIR = path.resolve(__dirname, '../..');
const STORAGE_DIR = path.join(BACKEND_DIR, 'storage');

const storageDirs = {
  base: STORAGE_DIR,
  downloads: path.join(STORAGE_DIR, 'downloads'),
  thumbnails: path.join(STORAGE_DIR, 'thumbnails'),
  temp: path.join(STORAGE_DIR, 'temp'),
  logs: path.join(STORAGE_DIR, 'logs'),
};

// Automatically create missing storage directories on initialization
Object.values(storageDirs).forEach((dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
});

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 4000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  allowedOrigins: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  redis: {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
  },
  storage: storageDirs,
  cleanup: {
    intervalMs: 5 * 60 * 1000, // 5 minutes
    maxAgeMs: 15 * 60 * 1000,   // 15 minutes
  },
  rateLimit: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: process.env.NODE_ENV === 'development' ? 100 : 10,
  }
};
