# Testing GlobePay POC in Postman

## 1. Prerequisites

- Backend running: `npm run dev` (API at http://localhost:3000)
- Postgres up: `docker compose up -d`
- Migrations + seed done: `npm run migrate` and `npm run seed`

## 2. Import the collection

- Open Postman → **Import** → choose `postman/GlobePay-POC.postman_collection.json`
- Collection **GlobePay POC API** will appear with variables: `baseUrl`, `token`, `adminToken`, `receiverUserId`, `paymentId`

## 3. Test order (recommended)

### No auth
- **FX → Get FX Rates** — No headers. Should return seeded rates.

### First user (e.g. Alice)
1. **Auth → Signup** — Use `country_code`: **2 letters** (e.g. `US`, `BR`), `primary_currency`: **3 letters** (e.g. `USD`, `BRL`). Copy `data.accessToken` → set collection variable **token**.
2. **Auth → Login** — Same credentials. Refresh **token** from response if needed.
3. **Auth → Get Me**, **Get My Wallets**, **Get My Balance**

### Second user (for payments)
1. **Auth → Signup** — e.g. email `bob@test.com`, `primary_currency` `BRL`, `country_code` `BR`. Copy **`data.user.id`** (a UUID like `98503dee-2c97-4a16-ac02-31f3006ef4ad`) → set collection variable **receiverUserId**. Do NOT put your token here.

### Payments (as first user)
1. Set **token** to first user, **receiverUserId** to second user’s id.
2. **Payments → Send Payment** — Uses `Idempotency-Key: {{$guid}}`. Copy `data.paymentId` → **paymentId**.
3. **Get Payment by ID**, **Get Transactions**

### Admin
- Promote a user: `node scripts/make-admin.js alice@test.com`
- **Auth → Login** as that user → copy token → **adminToken**
- **Admin** folder: Freeze User, Unfreeze User, Reverse Payment, Get All Transactions, Get Fraud Flags

## 4. Collection variables

| Variable         | When to set |
|------------------|-------------|
| **baseUrl**      | `http://localhost:3000/api/v1` (default) |
| **token**        | After Signup or Login (current user) |
| **adminToken**   | After making a user ADMIN and logging in |
| **receiverUserId** | Second user’s `data.user.id` (UUID from recipient's Signup — not your token) |
| **paymentId**    | From Send Payment response (for Get Payment / Reverse) |
