const { prepare } = require('../db');

function upsert(customer) {
  const stmt = prepare(`
    INSERT INTO customers (id, name, email, created_at, updated_at)
    VALUES (@id, @name, @email, @created_at, @updated_at)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      email = excluded.email,
      updated_at = excluded.updated_at
  `);
  stmt.run(customer);
}

function findAll() {
  return prepare('SELECT * FROM customers ORDER BY name').all();
}

function findById(id) {
  return prepare('SELECT * FROM customers WHERE id = ?').get(id);
}

module.exports = { upsert, findAll, findById };
