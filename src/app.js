const express = require('express');
const insightsRouter = require('./routes/insights');
const syncRouter = require('./routes/sync');
const healthRouter = require('./routes/health');

const app = express();
app.use(express.json());

app.use('/api/insights', insightsRouter);
app.use('/api', syncRouter);
app.use('/', healthRouter);

app.get('/', (req, res) => {
  res.json({
    name: 'Accounting Integration Service',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      sync: 'POST /api/sync',
      outstanding_balances: 'GET /api/insights/outstanding-balances',
      overdue_invoices: 'GET /api/insights/overdue-invoices',
      customer_credit_summary: 'GET /api/insights/customers/:customerId/credit-summary',
    },
  });
});

module.exports = app;
