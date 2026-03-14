const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.MOCK_API_PORT || 3001;

function loadJson(filename) {
  const filePath = path.join(__dirname, 'data', filename);
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

app.get('/customers', (req, res) => {
  try {
    const data = loadJson('customers.json');
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load customers' });
  }
});

app.get('/invoices', (req, res) => {
  try {
    const data = loadJson('invoices.json');
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load invoices' });
  }
});

app.get('/payments', (req, res) => {
  try {
    const data = loadJson('payments.json');
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load payments' });
  }
});

app.listen(PORT, () => {
  console.log(`Mock accounting API running at http://localhost:${PORT}`);
});
