const { prepare } = require('../db');

function upsert(invoice) {
  const stmt = prepare(`
    INSERT INTO invoices (id, customer_id, amount_cents, currency, due_date, status, issued_at, created_at, updated_at)
    VALUES (@id, @customer_id, @amount_cents, @currency, @due_date, @status, @issued_at, @created_at, @updated_at)
    ON CONFLICT(id) DO UPDATE SET
      customer_id = excluded.customer_id,
      amount_cents = excluded.amount_cents,
      currency = excluded.currency,
      due_date = excluded.due_date,
      status = excluded.status,
      issued_at = excluded.issued_at,
      updated_at = excluded.updated_at
  `);
  stmt.run(invoice);
}

function findByCustomerId(customerId) {
  return prepare('SELECT * FROM invoices WHERE customer_id = ? ORDER BY due_date').all(customerId);
}

function findAll() {
  return prepare('SELECT * FROM invoices ORDER BY due_date').all();
}

function findById(id) {
  return prepare('SELECT * FROM invoices WHERE id = ?').get(id);
}

module.exports = { upsert, findByCustomerId, findAll, findById };
