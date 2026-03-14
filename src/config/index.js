require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT || '3000', 10),
  externalApiBaseUrl: process.env.EXTERNAL_API_BASE_URL || 'http://localhost:3001',
  dbPath: process.env.DB_PATH || './data/accounting.db',
};
