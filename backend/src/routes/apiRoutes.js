const express = require('express');
const { getStatus } = require('../controllers/statusController');
const { handleProxyImage } = require('../controllers/proxyController');
const { handleMetadata } = require('../controllers/metadataController');
const { 
  handleStartDownload, 
  handlePauseJob, 
  handleResumeJob, 
  handleCancelJob, 
  handleProgressStream, 
  handleFileDownload 
} = require('../controllers/downloadController');
const { downloadLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.get('/status', getStatus);
router.get('/proxy-image', handleProxyImage);
router.post('/metadata', handleMetadata);
router.post('/download', downloadLimiter, handleStartDownload);

router.post('/jobs/:jobId/pause', handlePauseJob);
router.post('/jobs/:jobId/resume', handleResumeJob);
router.post('/jobs/:jobId/cancel', handleCancelJob);

router.get('/progress/:jobId', handleProgressStream);
router.get('/file/:jobId', handleFileDownload);

module.exports = router;
