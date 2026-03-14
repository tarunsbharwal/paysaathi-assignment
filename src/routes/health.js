const express = require('express');
const externalApi = require('../services/externalApiClient');

const router = express.Router();

router.get('/health', async (req, res) => {
  const externalOk = await externalApi.healthCheck();
  res.json({
    status: 'ok',
    external_api: externalOk ? 'reachable' : 'unreachable',
  });
});

module.exports = router;
