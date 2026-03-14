const externalApi = require('./externalApiClient');
const customerRepo = require('../repositories/customerRepository');
const invoiceRepo = require('../repositories/invoiceRepository');
const paymentRepo = require('../repositories/paymentRepository');
const { saveDb } = require('../db');

function normalizeCustomer(row) {
  return {
    id: String(row.id),
    name: String(row.name ?? ''),
    email: row.email != null ? String(row.email) : null,
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function normalizeInvoice(row) {
  return {
    id: String(row.id),
    customer_id: String(row.customer_id),
    amount_cents: parseInt(row.amount_cents, 10) || 0,
    currency: String(row.currency ?? 'USD'),
    due_date: String(row.due_date),
    status: String(row.status ?? 'draft'),
    issued_at: row.issued_at != null ? String(row.issued_at) : null,
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

function normalizePayment(row) {
  return {
    id: String(row.id),
    invoice_id: String(row.invoice_id),
    amount_cents: parseInt(row.amount_cents, 10) || 0,
    currency: String(row.currency ?? 'USD'),
    paid_at: String(row.paid_at),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

async function syncAll() {
  const [customers, invoices, payments] = await Promise.all([
    externalApi.fetchCustomers(),
    externalApi.fetchInvoices(),
    externalApi.fetchPayments(),
  ]);

  for (const row of customers) {
    try {
      customerRepo.upsert(normalizeCustomer(row));
    } catch (err) {
      console.error('Sync customer failed:', row?.id, err.message);
    }
  }

  for (const row of invoices) {
    try {
      invoiceRepo.upsert(normalizeInvoice(row));
    } catch (err) {
      console.error('Sync invoice failed:', row?.id, err.message);
    }
  }

  for (const row of payments) {
    try {
      paymentRepo.upsert(normalizePayment(row));
    } catch (err) {
      console.error('Sync payment failed:', row?.id, err.message);
    }
  }

  saveDb();

  return {
    customers: customers.length,
    invoices: invoices.length,
    payments: payments.length,
  };
}

module.exports = { syncAll, normalizeCustomer, normalizeInvoice, normalizePayment };
