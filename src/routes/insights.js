const express = require('express');
const insightsService = require('../services/insightsService');

const router = express.Router();

router.get('/outstanding-balances', (req, res) => {
  try {
    const data = insightsService.getOutstandingBalances();
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to compute outstanding balances' });
  }
});

router.get('/overdue-invoices', (req, res) => {
  try {
    const data = insightsService.getOverdueInvoices();
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch overdue invoices' });
  }
});

router.get('/customers/:customerId/credit-summary', (req, res) => {
  try {
    const summary = insightsService.getCustomerCreditSummary(req.params.customerId);
    if (!summary) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(summary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get customer credit summary' });
  }
});

module.exports = router;
