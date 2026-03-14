const { prepare } = require('../db');

const today = () => new Date().toISOString().slice(0, 10);

function getOutstandingBalances() {
  const rows = prepare(`
    SELECT
      c.id AS customer_id,
      c.name AS customer_name,
      c.email AS customer_email,
      COALESCE(SUM(i.amount_cents), 0) AS total_invoiced_cents,
      COALESCE(SUM(p.paid_cents), 0) AS total_paid_cents,
      COALESCE(SUM(i.amount_cents), 0) - COALESCE(SUM(p.paid_cents), 0) AS outstanding_cents
    FROM customers c
    LEFT JOIN invoices i ON i.customer_id = c.id AND i.status NOT IN ('cancelled', 'draft')
    LEFT JOIN (
      SELECT invoice_id, SUM(amount_cents) AS paid_cents
      FROM payments
      GROUP BY invoice_id
    ) p ON p.invoice_id = i.id
    GROUP BY c.id, c.name, c.email
    HAVING outstanding_cents > 0
    ORDER BY outstanding_cents DESC
  `).all();

  return rows.map((r) => ({
    customer_id: r.customer_id,
    customer_name: r.customer_name,
    customer_email: r.customer_email,
    total_invoiced_cents: r.total_invoiced_cents,
    total_paid_cents: r.total_paid_cents,
    outstanding_cents: r.outstanding_cents,
    outstanding_formatted: `$${(r.outstanding_cents / 100).toFixed(2)}`,
  }));
}

function getOverdueInvoices() {
  const date = today();
  const rows = prepare(`
    SELECT
      i.id AS invoice_id,
      i.customer_id,
      c.name AS customer_name,
      i.amount_cents,
      i.currency,
      i.due_date,
      i.status,
      COALESCE(p.paid_cents, 0) AS paid_cents,
      i.amount_cents - COALESCE(p.paid_cents, 0) AS remaining_cents
    FROM invoices i
    JOIN customers c ON c.id = i.customer_id
    LEFT JOIN (
      SELECT invoice_id, SUM(amount_cents) AS paid_cents
      FROM payments
      GROUP BY invoice_id
    ) p ON p.invoice_id = i.id
    WHERE i.due_date < ?
      AND i.status NOT IN ('cancelled', 'draft', 'paid')
      AND (i.amount_cents - COALESCE(p.paid_cents, 0)) > 0
    ORDER BY i.due_date ASC
  `).all(date);

  return rows.map((r) => ({
    invoice_id: r.invoice_id,
    customer_id: r.customer_id,
    customer_name: r.customer_name,
    amount_cents: r.amount_cents,
    currency: r.currency,
    due_date: r.due_date,
    status: r.status,
    paid_cents: r.paid_cents,
    remaining_cents: r.remaining_cents,
    remaining_formatted: `$${(r.remaining_cents / 100).toFixed(2)}`,
  }));
}

function getCustomerCreditSummary(customerId) {
  const customer = prepare('SELECT * FROM customers WHERE id = ?').get(customerId);
  if (!customer) return null;

  const totals = prepare(`
    SELECT
      COALESCE(SUM(i.amount_cents), 0) AS total_invoiced_cents,
      COALESCE(SUM(p.amount_cents), 0) AS total_paid_cents
    FROM invoices i
    LEFT JOIN payments p ON p.invoice_id = i.id
    WHERE i.customer_id = ? AND i.status NOT IN ('cancelled', 'draft')
  `).get(customerId);

  const outstanding = (totals.total_invoiced_cents || 0) - (totals.total_paid_cents || 0);
  const overdueInvoices = prepare(`
    SELECT i.id, i.amount_cents, i.due_date, i.status,
           i.amount_cents - COALESCE(SUM(p.amount_cents), 0) AS remaining_cents
    FROM invoices i
    LEFT JOIN payments p ON p.invoice_id = i.id
    WHERE i.customer_id = ? AND i.due_date < ? AND i.status NOT IN ('cancelled', 'draft', 'paid')
    GROUP BY i.id
    HAVING remaining_cents > 0
  `).all(customerId, today());

  return {
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
    },
    total_invoiced_cents: totals.total_invoiced_cents || 0,
    total_paid_cents: totals.total_paid_cents || 0,
    outstanding_cents: outstanding,
    outstanding_formatted: `$${(outstanding / 100).toFixed(2)}`,
    overdue_invoices: overdueInvoices.map((inv) => ({
      invoice_id: inv.id,
      amount_cents: inv.amount_cents,
      due_date: inv.due_date,
      status: inv.status,
      remaining_cents: inv.remaining_cents,
    })),
  };
}

module.exports = {
  getOutstandingBalances,
  getOverdueInvoices,
  getCustomerCreditSummary,
};
