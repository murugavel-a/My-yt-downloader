const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { EventEmitter } = require('events');
const config = require('../config');
const logger = require('../utils/logger');
const { getYtDlpBinary, getCookiesPath } = require('../downloaders/common/ytdlpHelper');

const progressEmitter = new EventEmitter();

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

connection.on('error', (err) => {
  logger.error(`[Redis] Connection error: ${err.message}`);
});

const downloadQueue = new Queue('downloads', { connection });

// Global concurrency cap for yt-dlp processes
const WORKER_CONCURRENCY = 3;

function parseProgressLine(line) {
  const parts = line.trim().split('|');
  if (parts.length === 5) {
    const downloadedBytes = parseInt(parts[0], 10);
    const totalBytes = parseInt(parts[1], 10);
    let percent = parseFloat(parts[2].replace('%', '').trim());
    
    if (isNaN(percent) && !isNaN(downloadedBytes) && !isNaN(totalBytes) && totalBytes > 0) {
      percent = Math.round((downloadedBytes / totalBytes) * 1000) / 10;
    }
    
    const formatBytes = (bytes) => {
      if (!bytes || isNaN(bytes)) return '';
      const mb = bytes / (1024 * 1024);
      return `${mb.toFixed(1)} MB`;
    };

    let downloadedStr = '';
    if (!isNaN(downloadedBytes) && !isNaN(totalBytes) && totalBytes > 0) {
      downloadedStr = `${formatBytes(downloadedBytes)} / ${formatBytes(totalBytes)}`;
    } else if (!isNaN(downloadedBytes)) {
      downloadedStr = formatBytes(downloadedBytes);
    }

    return {
      percent: isNaN(percent) ? 0 : percent,
      speed: parts[3].trim() !== 'NA' ? parts[3].trim() : '',
      downloaded: downloadedStr,
      eta: parts[4].trim() !== 'NA' ? parts[4].trim() : ''
    };
  }

  const match = line.match(/\[download\]\s+([\d\.]+)%\s+of\s+([~~\d\.\w\s]+)\s+at\s+([\d\.\w/]+)\s+ETA\s+([\d:]+)/);
  if (match) {
    return {
      percent: parseFloat(match[1]),
      downloaded: match[2].trim(),
      speed: match[3].trim(),
      eta: match[4].trim()
    };
  }
  return null;
}

const activeProcesses = new Map();

const worker = new Worker('downloads', async (job) => {
  const { url, format_id, isAudioOnly, jobId, isCarousel, items } = job.data;
  
  // Use centralized temp storage directory
  const tempDir = config.storage.temp;
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  // Handle Multi-item Carousel ZIP download
  if (isCarousel && items && items.length > 0) {
    const archiverModule = await import('archiver');
    const archiverFn = archiverModule.default || archiverModule;
    const zipPath = path.join(tempDir, `${jobId}.zip`);
    const output = fs.createWriteStream(zipPath);
    const archive = archiverFn('zip', { zlib: { level: 9 } });

    return new Promise((resolve, reject) => {
      output.on('close', () => {
        progressEmitter.emit(`progress:${jobId}`, {
          state: 'completed',
          percent: 100,
          downloadUrl: `/api/file/${jobId}`
        });
        resolve({ fileName: `${jobId}.zip` });
      });

      archive.on('error', (err) => {
        progressEmitter.emit(`progress:${jobId}`, {
          state: 'failed',
          error: err.message
        });
        reject(err);
      });

      archive.pipe(output);

      (async () => {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          try {
            const fileRes = await fetch(item.url);
            if (!fileRes.ok) throw new Error(`HTTP ${fileRes.status}`);
            const arrayBuf = await fileRes.arrayBuffer();
            archive.append(Buffer.from(arrayBuf), { name: `item_${i + 1}.${item.ext || 'jpg'}` });

            progressEmitter.emit(`progress:${jobId}`, {
              state: 'downloading',
              percent: Math.round(((i + 1) / items.length) * 100),
              speed: 'Packaging ZIP...',
              downloaded: `${i + 1} / ${items.length} files`,
              eta: ''
            });
          } catch (e) {
            logger.error(`[Queue] Error downloading carousel item ${i + 1}:`, e);
          }
        }
        await archive.finalize();
      })();
    });
  }
  
  const outputPathTemplate = path.join(tempDir, `${jobId}.%(ext)s`);
  const isYouTube = /youtube\.com|youtu\.be/i.test(url);
  const isInstagram = /instagram\.com/i.test(url);
  const isPinterest = /pinterest\.com|pin\.it/i.test(url);

  let platform = 'unknown';
  if (isYouTube) platform = 'youtube';
  else if (isInstagram) platform = 'instagram';
  else if (isPinterest) platform = 'pinterest';

  const formatSpec = isAudioOnly 
    ? (format_id === 'best' ? 'ba/b' : format_id) 
    : (isPinterest 
        ? (format_id === 'best' || format_id === 'bv*+ba/b' ? 'bv*+ba/b' : format_id)
        : (format_id === 'best' ? 'best' : `${format_id}+bestaudio/best`));

  const ytDlpCmd = getYtDlpBinary();
  const cookiesPath = getCookiesPath(platform);
  const hasValidCookies = !!cookiesPath;

  const executeYtDlp = (useFormatArg = true) => {
    return new Promise((resolveRun, rejectRun) => {
      const args = [];
      if (useFormatArg) {
        args.push('-f', formatSpec);
      }
      args.push(
        '-o', outputPathTemplate,
        '--no-playlist',
        '--newline',
        '--progress-template', '%(progress.downloaded_bytes)s|%(progress.total_bytes)s|%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s'
      );

      if (hasValidCookies) {
        args.push('--cookies', cookiesPath);
      }

      if (isYouTube) {
        args.push('--extractor-args', 'youtube:player_client=android,web');
      }

      args.push(url);

      const ytDlp = spawn(ytDlpCmd, args, { windowsHide: true });
      activeProcesses.set(jobId, { process: ytDlp, state: 'downloading', data: job.data });

      let stderr = '';

      ytDlp.on('error', (err) => {
        activeProcesses.delete(jobId);
        rejectRun({ err, stderr: err.message, code: -1 });
      });

      ytDlp.stdout.on('data', (data) => {
        const active = activeProcesses.get(jobId);
        if (active && active.state === 'paused') return;

        const text = data.toString();
        const lines = text.split('\n');
        for (const line of lines) {
          const parsed = parseProgressLine(line);
          if (parsed) {
            progressEmitter.emit(`progress:${jobId}`, {
              state: 'downloading',
              ...parsed
            });
          }
        }
      });

      ytDlp.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      ytDlp.on('close', (code) => {
        activeProcesses.delete(jobId);
        if (code === 0) {
          resolveRun({ stderr, code });
        } else {
          rejectRun({ stderr, code });
        }
      });
    });
  };

  return (async () => {
    let resultErr = null;
    try {
      await executeYtDlp(true);
    } catch (err) {
      resultErr = err;
      if (isPinterest) {
        logger.warn(`[Queue] Pinterest download with format "${formatSpec}" failed. Retrying without -f argument...`);
        try {
          await executeYtDlp(false);
          resultErr = null;
        } catch (retryErr) {
          resultErr = retryErr;
        }
      }
    }

    if (!resultErr) {
      const files = fs.readdirSync(tempDir);
      const downloadedFile = files.find(f => f.startsWith(jobId));
      if (downloadedFile) {
        progressEmitter.emit(`progress:${jobId}`, {
          state: 'completed',
          percent: 100,
          downloadUrl: `/api/file/${jobId}`
        });
        return { fileName: downloadedFile };
      } else {
        const errMsg = isPinterest 
          ? 'Unable to download this Pinterest pin. The requested format is unavailable.' 
          : 'File not found after download';
        progressEmitter.emit(`progress:${jobId}`, {
          state: 'failed',
          error: errMsg
        });
        throw new Error(errMsg);
      }
    } else {
      let errMsg;
      if (isPinterest) {
        errMsg = 'Unable to download this Pinterest pin. The requested format is unavailable.';
      } else {
        errMsg = resultErr.stderr && resultErr.stderr.includes('HTTP Error 429') 
          ? 'RATE_LIMITED' 
          : `yt-dlp exited with code ${resultErr.code}: ${resultErr.stderr || resultErr.err?.message || ''}`;
      }

      progressEmitter.emit(`progress:${jobId}`, {
        state: 'failed',
        error: errMsg
      });
      throw new Error(errMsg);
    }
  })();
}, { 
  connection, 
  concurrency: WORKER_CONCURRENCY 
});

function pauseJob(jobId) {
  const active = activeProcesses.get(jobId);
  if (active && active.process) {
    try {
      process.kill(active.process.pid, 'SIGSTOP');
    } catch (e) {
      logger.warn(`[Queue] SIGSTOP not supported or process already stopped for PID ${active.process.pid}:`, e.message);
    }
    active.state = 'paused';
    progressEmitter.emit(`progress:${jobId}`, { state: 'paused' });
    logger.info(`[Queue] Job ${jobId} paused.`);
    return true;
  }
  return false;
}

function resumeJob(jobId) {
  const active = activeProcesses.get(jobId);
  if (active && active.process) {
    try {
      process.kill(active.process.pid, 'SIGCONT');
    } catch (e) {
      logger.warn(`[Queue] SIGCONT failed for PID ${active.process.pid}:`, e.message);
    }
    active.state = 'downloading';
    progressEmitter.emit(`progress:${jobId}`, { state: 'downloading' });
    logger.info(`[Queue] Job ${jobId} resumed.`);
    return true;
  }
  return false;
}

async function cancelJob(jobId) {
  logger.info(`[Queue] Cancelling job ${jobId}...`);
  const active = activeProcesses.get(jobId);
  if (active && active.process) {
    try {
      if (process.platform === 'win32') {
        const { execSync } = require('child_process');
        execSync(`taskkill /F /T /PID ${active.process.pid}`, { stdio: 'ignore' });
      } else {
        active.process.kill('SIGKILL');
      }
    } catch (e) {
      // Ignore if process exited
    }
    activeProcesses.delete(jobId);
  }

  try {
    const job = await downloadQueue.getJob(jobId);
    if (job) {
      await job.remove();
    }
  } catch (e) {
    logger.warn(`[Queue] Error removing job ${jobId} from queue:`, e.message);
  }

  const tempDir = config.storage.temp;
  if (fs.existsSync(tempDir)) {
    const files = fs.readdirSync(tempDir);
    files.filter(f => f.startsWith(jobId)).forEach(file => {
      try {
        fs.unlinkSync(path.join(tempDir, file));
        logger.info(`[Queue] Deleted partial file: ${file}`);
      } catch (err) {
        logger.error(`[Queue] Error deleting file ${file}:`, err);
      }
    });
  }

  progressEmitter.emit(`progress:${jobId}`, { state: 'cancelled' });
  return true;
}

worker.on('active', (job) => {
  logger.info(`[Queue] Job ${job.id} started downloading format_id "${job.data.format_id}" for ${job.data.url}`);
});

worker.on('completed', (job, result) => {
  logger.info(`[Queue] Job ${job.id} completed successfully. Saved output file: ${result.fileName}`);
});

worker.on('failed', (job, err) => {
  if (err.message === 'RATE_LIMITED' && job.attemptsMade < job.opts.attempts) {
    logger.warn(`[Queue] Job ${job.id} rate limited, retrying with exponential backoff...`);
  } else {
    logger.error(`[Queue] Job ${job.id} failed: ${err.message}`);
  }
});

worker.on('error', (err) => {
  logger.error(`[Queue Worker] Error: ${err.message}`);
});

module.exports = {
  downloadQueue,
  connection,
  worker,
  progressEmitter,
  pauseJob,
  resumeJob,
  cancelJob
};
