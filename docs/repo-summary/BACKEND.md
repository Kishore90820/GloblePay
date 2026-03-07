# Backend summary (Node / Express)

## Entry and app

- **Entry:** `src/index.js` — starts Express server on `config.port` (default 3000).
- **App:** `src/app.js` — Express app: `express.json()`, mounts all API under `/api/v1`, 404/500 handlers.

## Config

- **`src/config.js`** — Reads `.env`: `PORT`, `DATABASE_URL` (default `postgresql://postgres:postgres@localhost:5434/globepay`), `JWT_SECRET`, `JWT_EXPIRES_IN`, `NODE_ENV`.

## API base and routes

All API routes are under **`/api/v1`**. Prefix below is relative to that (e.g. full path = `/api/v1/auth/login`).

| Prefix | File | Auth |
|--------|------|------|
| `/auth/*`, `/me/*`, `/users/search` | `src/routes/authRoutes.js` | `/me`, `/users/search` require auth |
| `/payments/*`, `/transactions` | `src/routes/paymentRoutes.js` | Yes |
| `/friends/*` | `src/routes/friendRoutes.js` | Yes |
| `/admin/*`, `/fraud/flags` | `src/routes/adminRoutes.js` | Auth + admin only |
| `/fx/rates`, `/fx/convert` | `src/routes/fxRoutes.js` | No |

### Auth

- `POST /auth/signup` — sign up
- `POST /auth/login` — login
- `GET /me` — current user (auth)
- `GET /me/wallets` — user wallets (auth)
- `GET /me/balance` — balance, optional `?currency=` (auth)
- `GET /users/search?q=&limit=` — user search (auth)

### Payments

- `POST /payments/send` — send payment (auth, body + Idempotency-Key header)
- `GET /payments/:id` — get payment (auth)
- `GET /transactions?limit=&offset=` — list transactions (auth)

### Friends

- `POST /friends/requests` — send friend request (auth)
- `GET /friends/requests` — list pending requests (auth)
- `POST /friends/requests/:id/accept` — accept (auth)
- `POST /friends/requests/:id/reject` — reject (auth)
- `GET /friends` — list friends (auth)
- `DELETE /friends/:userId` — remove friend (auth)

### Admin (auth + admin role)

- `POST /admin/users/:id/freeze` — freeze user
- `POST /admin/users/:id/unfreeze` — unfreeze user
- `POST /admin/payments/:id/reverse` — reverse payment
- `GET /admin/transactions?limit=&offset=` — list all transactions
- `GET /fraud/flags?limit=&offset=` — list fraud flags

### FX (no auth)

- `GET /fx/rates` — list rates
- `GET /fx/convert?from=&to=` — convert

## Structure

- **`src/controllers/`** — authController, paymentController, friendController, adminController, fxController.
- **`src/services/`** — authService, paymentService, friendService, adminService, fxService.
- **`src/repositories/`** — userRepository, walletRepository, paymentRepository, ledgerRepository, friendRepository, fxRateRepository, fraudFlagRepository, adminAuditLogRepository.
- **`src/middleware/auth.js`** — JWT auth + optional `adminOnly`.
- **`src/lib/response.js`** — shared response helpers (e.g. success/error).
- **`src/db/`** — `client.js` (DB client), `migrate.js`, `seed.js`.
- **`src/db/migrations/`** — SQL migrations (001–009): enums/users, wallet_accounts, payments, ledger_entries, fx_rates, fraud_flags, admin_audit_log, add_handle_to_users, friends.
- **`src/fx/sync.js`** — FX rate sync (external API).
- **`src/config/fx.js`** — FX config.

## Run

- `npm run dev` — `node --watch src/index.js`
- `npm run start` — `node src/index.js`
- DB: `npm run migrate`, `npm run seed` (see package.json).
- Docker: `docker-compose.yml` for Postgres (port 5434).
