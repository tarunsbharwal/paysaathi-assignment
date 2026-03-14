const axios = require('axios');
const config = require('../config');

const client = axios.create({
  baseURL: config.externalApiBaseUrl,
  timeout: 15000,
  headers: { 'Accept': 'application/json' },
});

async function fetchCustomers() {
  const { data } = await client.get('/customers');
  return Array.isArray(data) ? data : [];
}

async function fetchInvoices() {
  const { data } = await client.get('/invoices');
  return Array.isArray(data) ? data : [];
}

async function fetchPayments() {
  const { data } = await client.get('/payments');
  return Array.isArray(data) ? data : [];
}

async function healthCheck() {
  try {
    await client.get('/customers');
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  fetchCustomers,
  fetchInvoices,
  fetchPayments,
  healthCheck,
};
