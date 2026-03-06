# GlobePay POC — Backend file map

Quick reference for where key pieces live. Paths are relative to the repo root.

---

## Entrypoint

| Path | Description |
|------|--------------|
| `src/index.js` | Server entrypoint. Loads `app`, binds to `config.port`. |
| `src/app.js` | Express app: middleware, mounts routes under `/api/v1`, serves static frontend, 404 and error handler. |

---

## Routes

| Path | Description |
|------|--------------|
| `src/routes/authRoutes.js` | Auth routes: POST /auth/signup, POST /auth/login, GET /me, GET /me/wallets, GET /me/balance. |
| `src/routes/paymentRoutes.js` | Payment routes: POST /payments/send, GET /payments/:id, GET /transactions. |
| `src/routes/adminRoutes.js` | Admin routes (all behind auth + adminOnly): freeze/unfreeze user, reverse payment, GET admin/transactions, GET fraud/flags. |
| `src/routes/fxRoutes.js` | GET /fx/rates (no auth). |

All routes are mounted in `src/app.js` under `/api/v1`.

---

## Controllers

| Path | Description |
|------|--------------|
| `src/controllers/authController.js` | Handles signup, login, me, getWallets, getBalance; calls authService, formats response via lib/response. |
| `src/controllers/paymentController.js` | Send payment (validates Idempotency-Key), getPayment, getTransactions; calls paymentService. |
| `src/controllers/adminController.js` | freezeUser, unfreezeUser, reversePayment, getTransactions (admin), getFraudFlags; calls adminService. |
| `src/controllers/fxController.js` | getRates; calls fxService. |

---

## Request/response and validation

- **No dedicated schema library.** Validation is inline in **services** (e.g. authService signup/login, paymentService sendPayment) and in **controllers** (e.g. paymentController Idempotency-Key UUID check).
- **Response format** is centralized in `src/lib/response.js`: `success(res, data, status)` and `error(res, code, message, status)`. Error codes and HTTP status mapping live there.

| Path | Description |
|------|-------------|
| `src/lib/response.js` | success() and error() helpers; CODE_TO_STATUS map for error codes. |

---

## Auth

| Path | Description |
|------|-------------|
| `src/middleware/auth.js` | `auth`: reads Bearer token, verifies JWT, loads user, sets req.user and req.userId; returns 401/403 on failure. `adminOnly`: checks req.user.role === 'ADMIN', returns 403 otherwise. |

---

## Business logic (services)

| Path | Description |
|------|-------------|
| `src/services/authService.js` | signup, login, me, getWallets, getBalance; uses userRepository, ledgerRepository, pool for signup seed. |
| `src/services/paymentService.js` | sendPayment (idempotency, balance, FX, ledger), getPaymentById, getTransactions; uses user, wallet, ledger, payment, fxRate, fraudFlag repositories. |
| `src/services/adminService.js` | freezeUser, unfreezeUser, reversePayment, listAdminTransactions, listFraudFlags; uses user, payment, wallet, ledger, adminAuditLog repositories. |
| `src/services/fxService.js` | getRates; uses fxRateRepository. |

---

## Data access (repositories)

| Path | Description |
|------|-------------|
| `src/repositories/userRepository.js` | create, findByEmail, findById, updateStatus. |
| `src/repositories/walletRepository.js` | create, findByUserAndCurrency, findByUserAndCurrencyForUpdate, findByUserId. |
| `src/repositories/ledgerRepository.js` | getBalanceFromLedger, insert. |
| `src/repositories/paymentRepository.js` | create, updateStatus, findByIdempotency, findById, listForUser, listAll. |
| `src/repositories/fxRateRepository.js` | getLatestRate, getAllRates, insert. |
| `src/repositories/fraudFlagRepository.js` | create, listAll (with payment join). |
| `src/repositories/adminAuditLogRepository.js` | create. |

---

## Database and config

| Path | Description |
|------|-------------|
| `src/db/client.js` | pg Pool; connection config from config.databaseUrl (parsed to host/port/user/password/database). |
| `src/config.js` | Loads .env from process.cwd(); exports port, databaseUrl, jwtSecret, jwtExpiresIn, nodeEnv. |
| `src/db/migrate.js` | Runs SQL migrations from `src/db/migrations/*.sql` and records in _migrations table. |
| `src/db/seed.js` | Seeds FX rates. |
| `src/db/migrations/*.sql` | SQL migrations: enums, users, wallet_accounts, payments, ledger_entries, fx_rates, fraud_flags, admin_audit_log. |

No ORM; models are the DB rows as returned by pg (snake_case). “Models” are effectively the table definitions in the migration files.

---

## Error handling

| Path | Description |
|------|-------------|
| `src/app.js` | Final middleware: catch-all 404 (error response), then global error handler (logs err, returns INTERNAL_ERROR 500). |

Errors from controllers/services are sent via `lib/response.error()` with a code and message; no centralized error class or schema.
