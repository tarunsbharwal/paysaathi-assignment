const express = require('express');
const syncService = require('../services/syncService');
const externalApi = require('../services/externalApiClient');

const router = express.Router();

router.post('/sync', async (req, res) => {
  try {
    const ok = await externalApi.healthCheck();
    if (!ok) {
      return res.status(503).json({
        error: 'External accounting API is unavailable',
        hint: 'Ensure the external API is running (e.g. npm run mock-api)',
      });
    }
    const result = await syncService.syncAll();
    res.json({ success: true, synced: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Sync failed', message: err.message });
  }
});

module.exports = router;
