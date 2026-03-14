# Accounting Integration Service

A Node.js service that integrates with an external accounting API, stores customers, invoices, and payments locally, and exposes APIs for **receivables** and **overdue payment** insights.

## Tech Stack

- **Runtime:** Node.js (v18+)
- **Framework:** Express
- **Database:** SQLite (via `sql.js` — pure JavaScript, no native build)
- **HTTP client:** Axios

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. (Optional) Configure environment

```bash
cp .env.example .env
```

Defaults work with the included mock API: main service on port `3000`, mock API on `3001`, SQLite at `./data/accounting.db`.

### 3. Start the mock external accounting API

In a separate terminal:

```bash
npm run mock-api
```

This serves sample customers, invoices, and payments at `http://localhost:3001`.

### 4. Start the integration service

```bash
npm start
```

### 5. Sync data from the external API

```bash
curl -X POST http://localhost:3000/api/sync
```

### 6. Query insights

- **Outstanding balances (by customer):**  
  `GET http://localhost:3000/api/insights/outstanding-balances`

- **Overdue invoices:**  
  `GET http://localhost:3000/api/insights/overdue-invoices`

- **Customer credit summary:**  
  `GET http://localhost:3000/api/insights/customers/:customerId/credit-summary`  
  Example: `GET http://localhost:3000/api/insights/customers/cust_001/credit-summary`

- **Health (including external API reachability):**  
  `GET http://localhost:3000/health`

---

## Design Decisions

### Architecture and separation of responsibilities

- **`/src/config`** – Environment and configuration (port, API base URL, DB path).
- **`/src/db`** – Database connection and schema (SQLite). Schema is applied on first load.
- **`/src/repositories`** – Data access only: upsert and read for customers, invoices, payments. No business logic.
- **`/src/services`** – Business logic:
  - **externalApiClient** – Calls to the external accounting API (customers, invoices, payments) and a simple health check.
  - **syncService** – Fetches from the external API, normalizes payloads, and upserts into the local DB. Handles malformed rows without failing the whole sync.
  - **insightsService** – Computes outstanding balances, overdue invoices, and per-customer credit summary from local data.
- **`/src/routes`** – HTTP layer: maps requests to services and returns JSON. Handles 404/503 where relevant.
- **`/src/app.js`** – Express app and route mounting; **`/src/server.js`** – Starts the HTTP server.

This keeps integration, persistence, and insight logic clearly separated and testable.

### Data modelling (database schema)

- **customers** – `id` (PK), `name`, `email`, `created_at`, `updated_at`. Matches a minimal external customer model.
- **invoices** – `id` (PK), `customer_id` (FK), `amount_cents`, `currency`, `due_date`, `status`, `issued_at`, timestamps. Amounts in cents avoid float issues; `due_date` and `status` support overdue and receivable logic.
- **payments** – `id` (PK), `invoice_id` (FK), `amount_cents`, `currency`, `paid_at`, timestamps. Multiple payments per invoice are supported.

Indexes on `customer_id`, `due_date`, `status`, and `invoice_id` keep insight queries (outstanding, overdue) fast.

Sync uses **upsert** (INSERT with ON CONFLICT UPDATE) so repeated syncs update existing rows and add new ones without duplicates.

### Integration and edge cases

- **External API client:** Uses a single base URL and timeout. Returns arrays for list endpoints; non-array responses are normalized to `[]` to avoid downstream crashes.
- **Sync:** Runs customers, then invoices, then payments (order respects FKs). Per-row try/catch logs failures and continues, so one bad record does not abort the full sync. Normalization coerces types (e.g. `amount_cents` to integer, dates to strings) and supplies defaults where needed.
- **Availability:** Sync endpoint checks external API reachability before running and returns **503** with a clear message if the external API is down. Health endpoint reports whether the external API is reachable.

### Insights behaviour

- **Outstanding balances** – Sum of invoice amounts (excluding cancelled/draft) minus sum of payments per customer; only customers with outstanding > 0 are returned. Sorted by outstanding amount descending.
- **Overdue invoices** – Invoices with `due_date < today`, status not in cancelled/draft/paid, and remaining balance > 0 after payments. Sorted by due date.
- **Customer credit summary** – For a given customer: total invoiced, total paid, outstanding, and list of overdue invoices with remaining amounts. Returns 404 if the customer does not exist.

All monetary values are exposed in cents and, where useful, as a formatted string (e.g. `"$1,200.00"` via `outstanding_formatted`).

### Mock external API

Because the assignment does not ship a real external system, a **mock API** is included under `/mock-api`: it serves static JSON for `GET /customers`, `GET /invoices`, and `GET /payments`. The integration service is configured to use `EXTERNAL_API_BASE_URL` (default `http://localhost:3001`) so it can point at this mock or at a real accounting API.

---

## Scripts

| Script       | Description                                      |
|-------------|---------------------------------------------------|
| `npm start` | Run the integration service (port 3000).         |
| `npm run dev` | Same with `--watch` for development.           |
| `npm run mock-api` | Run the mock accounting API (port 3001).   |
| `npm run sync` | One-off sync from external API (requires API and DB). |

---

## Optional: Demo flow

1. Start mock API: `npm run mock-api`
2. Start service: `npm start`
3. Sync: `curl -X POST http://localhost:3000/api/sync`
4. Open in browser or curl:
   - `http://localhost:3000/` – list of endpoints
   - `http://localhost:3000/api/insights/outstanding-balances`
   - `http://localhost:3000/api/insights/overdue-invoices`
   - `http://localhost:3000/api/insights/customers/cust_002/credit-summary`

You can add screenshots or a short demo video here if you want to include them in the deliverables.
# paysaathi-assignment
# paysaathi-assignment
