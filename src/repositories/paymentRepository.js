const { prepare } = require('../db');

function upsert(payment) {
  const stmt = prepare(`
    INSERT INTO payments (id, invoice_id, amount_cents, currency, paid_at, created_at, updated_at)
    VALUES (@id, @invoice_id, @amount_cents, @currency, @paid_at, @created_at, @updated_at)
    ON CONFLICT(id) DO UPDATE SET
      invoice_id = excluded.invoice_id,
      amount_cents = excluded.amount_cents,
      currency = excluded.currency,
      paid_at = excluded.paid_at,
      updated_at = excluded.updated_at
  `);
  stmt.run(payment);
}

function findByInvoiceId(invoiceId) {
  return prepare('SELECT * FROM payments WHERE invoice_id = ? ORDER BY paid_at').all(invoiceId);
}

function findAll() {
  return prepare('SELECT * FROM payments').all();
}

module.exports = { upsert, findByInvoiceId, findAll };
