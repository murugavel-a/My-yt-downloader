const instagramHealth = require('../downloaders/instagram/instagramHealth');

function getStatus(req, res) {
  const igStatus = instagramHealth.getStatus();
  res.json({
    status: 'ok',
    platforms: {
      youtube: { available: true, message: 'Operational' },
      pinterest: { available: true, message: 'Operational' },
      instagram: igStatus
    }
  });
}

module.exports = {
  getStatus,
};
