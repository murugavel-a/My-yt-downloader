const downloadService = require('../services/downloadService');
const { downloadQueue, progressEmitter } = require('../queue/queue');
const { sanitizeFilename } = require('../utils/sanitizeFilename');
const config = require('../config');
const logger = require('../utils/logger');
const path = require('path');
const fs = require('fs');

async function handleStartDownload(req, res, next) {
  try {
    const result = await downloadService.createDownloadJob(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

function handlePauseJob(req, res) {
  const { jobId } = req.params;
  const success = downloadService.pauseDownload(jobId);
  res.json({ success });
}

function handleResumeJob(req, res) {
  const { jobId } = req.params;
  const success = downloadService.resumeDownload(jobId);
  res.json({ success });
}

async function handleCancelJob(req, res) {
  const { jobId } = req.params;
  const success = await downloadService.cancelDownload(jobId);
  res.json({ success });
}

async function handleProgressStream(req, res) {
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
}

async function handleFileDownload(req, res) {
  const { jobId } = req.params;
  const { title } = req.query;
  const tempDir = config.storage.temp;
  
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

  res.setHeader('Content-Disposition', `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`);

  res.download(filePath, downloadName, (err) => {
    if (err) {
      logger.error(`Error delivering file ${filePath}:`, err);
    } else {
      logger.info(`File successfully sent to client. Deleting temp file: ${filePath}`);
      try {
        fs.unlinkSync(filePath);
      } catch (unlinkErr) {
        logger.error(`Error unlinking temp file ${filePath}:`, unlinkErr);
      }
    }
  });
}

module.exports = {
  handleStartDownload,
  handlePauseJob,
  handleResumeJob,
  handleCancelJob,
  handleProgressStream,
  handleFileDownload,
};
