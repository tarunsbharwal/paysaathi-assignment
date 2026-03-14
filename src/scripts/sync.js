require('dotenv').config();
const { initDb } = require('../db');
const syncService = require('../services/syncService');
const externalApi = require('../services/externalApiClient');

async function main() {
  await initDb();
  const ok = await externalApi.healthCheck();
  if (!ok) {
    console.error('External API is not reachable. Start it with: npm run mock-api');
    process.exit(1);
  }
  const result = await syncService.syncAll();
  console.log('Sync complete:', result);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
