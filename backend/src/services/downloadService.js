const { v4: uuidv4 } = require('uuid');
const { downloadQueue, pauseJob, resumeJob, cancelJob } = require('../queue/queue');
const logger = require('../utils/logger');

async function createDownloadJob({ url, format_id, isAudioOnly, isCarousel, items, title }) {
  if (!url || !format_id) {
    const error = new Error('URL and format_id are required');
    error.statusCode = 400;
    throw error;
  }

  const jobId = uuidv4();

  await downloadQueue.add('download', {
    url,
    format_id,
    isAudioOnly: !!isAudioOnly,
    isCarousel: !!isCarousel,
    items: items || [],
    title: title || '',
    jobId
  }, {
    jobId,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    }
  });

  logger.info(`Created download job [${jobId}] for format: ${format_id}`);
  return { jobId };
}

function pauseDownload(jobId) {
  return pauseJob(jobId);
}

function resumeDownload(jobId) {
  return resumeJob(jobId);
}

async function cancelDownload(jobId) {
  return await cancelJob(jobId);
}

module.exports = {
  createDownloadJob,
  pauseDownload,
  resumeDownload,
  cancelDownload,
};
