# GlobePay POC — API Contract

## Base URL(s)

- **Development:** `http://localhost:3000/api/v1` (port from `process.env.PORT` or default `3000`)
- **Production:** Set via env; same path prefix `/api/v1`

All endpoints below are relative to the base URL (e.g. `POST /auth/signup` → `POST {baseUrl}/auth/signup`).

---

## Auth

- **Method:** JWT Bearer (access token only; no refresh flow).
- **Where token is sent:** Header `Authorization: Bearer <accessToken>`.
- **Where token is stored:** Client responsibility (e.g. memory, localStorage). Backend does not set cookies.
- **Refresh:** None. When the token expires, the client must log in again.

---

## CORS / Cookies

- **CORS:** Backend does not set CORS headers. Same-origin requests work. For a frontend on a different origin, the backend would need CORS configured (not present today).
- **Cookies:** Not used for auth. No `credentials` or cookie-based session.

---

## Response envelope (all endpoints)

- **Success:** `{ "ok": true, "data": <payload> }`
- **Error:** `{ "ok": false, "error": { "code": "<CODE>", "message": "<human-readable>" } }`

HTTP status codes follow the error code (see Error codes below).

---

## Error codes and HTTP status

| Code                 | HTTP | Meaning |
|----------------------|------|--------|
| VALIDATION_ERROR     | 400  | Invalid or missing body/params |
| UNAUTHORIZED         | 401  | Missing/invalid/expired token or bad login |
| INSUFFICIENT_FUNDS   | 402  | Sender balance too low |
| FORBIDDEN            | 403  | Not allowed (e.g. not admin, or not party to payment) |
| USER_FROZEN          | 403  | User account is frozen |
| NOT_FOUND            | 404  | Resource or user not found |
| IDEMPOTENCY_REPLAY   | 409  | Same idempotency key with different payload |
| CONFLICT             | 409  | Business conflict (e.g. already frozen) |
| INTERNAL_ERROR       | 500  | Server error |

---

## Pagination

- **Convention:** `limit` + `offset` query parameters.
- **List endpoints:** `GET /transactions`, `GET /admin/transactions`, `GET /fraud/flags` accept:
  - `limit`: max items (defaults and caps: 50/100 for transactions, 100/500 for admin).
  - `offset`: skip N items.
- **No cursor-based pagination.** No standard `page`/`total` in response; client uses `limit`/`offset` and array length.

---

## File uploads

None. All request bodies are JSON.

---

## Rate limits

None documented or implemented in the codebase.

---

# Endpoints

## Auth

### POST /auth/signup

Create a user and get an access token. On success, a wallet for `primary_currency` is created and seeded with initial balance (backend detail).

**Headers:** `Content-Type: application/json`

**Body:**

```json
{
  "email": "string (required)",
  "password": "string (required)",
  "handle": "string (required, 3–32 chars, [a-z0-9_] only, stored lowercase)",
  "phone": "string (optional)",
  "display_name": "string (optional)",
  "country_code": "string (optional, exactly 2 chars, e.g. US, BR)",
  "primary_currency": "string (optional, default USD, exactly 3 chars, e.g. USD, BRL)"
}
```

**Success (201):**

```json
{
  "ok": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "string",
      "display_name": "string | null",
      "handle": "string",
      "primary_currency": "string",
      "role": "USER"
    },
    "accessToken": "string (JWT)"
  }
}
```

**Errors:** VALIDATION_ERROR (400) if handle format invalid or missing; CONFLICT (409) if email exists or handle is already taken (message e.g. "That username is already taken").

**Example request:**

```json
{"email":"alice@test.com","password":"secret123","handle":"alice","display_name":"Alice","primary_currency":"USD","country_code":"US"}
```

**Example response:**

```json
{"ok":true,"data":{"user":{"id":"98503dee-2c97-4a16-ac02-31f3006ef4ad","email":"alice@test.com","display_name":"Alice","handle":"alice","primary_currency":"USD","role":"USER"},"accessToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}}
```

---

### POST /auth/login

**Headers:** `Content-Type: application/json`

**Body:**

```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Success (200):** Same shape as signup `data` (user + accessToken).

**Errors:** VALIDATION_ERROR (400), UNAUTHORIZED (401), USER_FROZEN (403).

---

### GET /me

**Headers:** `Authorization: Bearer <accessToken>`

**Success (200):**

```json
{
  "ok": true,
  "data": {
    "id": "uuid",
    "email": "string",
    "phone": "string | null",
    "display_name": "string | null",
    "handle": "string",
    "role": "USER | ADMIN",
    "status": "ACTIVE | FROZEN | CLOSED",
    "country_code": "string | null",
    "primary_currency": "string | null",
    "created_at": "ISO8601 string"
  }
}
```

**Errors:** UNAUTHORIZED (401), USER_FROZEN (403).

---

### GET /users/search

**Headers:** `Authorization: Bearer <accessToken>`

**Query:**

- `q` (required): search string (handle prefix or display_name substring).
- `limit` (optional): max results (default 10, max 20).

**Success (200):**

```json
{
  "ok": true,
  "data": [
    { "id": "uuid", "display_name": "string | null", "handle": "string" }
  ]
}
```

Only ACTIVE users are returned; the current user is excluded. No sensitive fields (e.g. email) are exposed.

**Errors:** UNAUTHORIZED (401).

---

## Friends

All friend endpoints require `Authorization: Bearer <accessToken>`.

### POST /friends/requests

Send a friend request.

**Body:** Provide one of:

- `addresseeUserId`: UUID of the user to request.
- `addresseeHandle`: @handle of the user (e.g. `"alice"`).

```json
{ "addresseeUserId": "uuid" }
```
or
```json
{ "addresseeHandle": "alice" }
```

**Success (201):**

```json
{
  "ok": true,
  "data": {
    "id": "uuid",
    "requester_user_id": "uuid",
    "addressee_user_id": "uuid",
    "status": "PENDING",
    "created_at": "ISO8601"
  }
}
```

**Errors:** VALIDATION_ERROR (400) if neither addresseeUserId nor addresseeHandle provided; NOT_FOUND (404) if user not found; CONFLICT (409) if already friends or a pending request exists either direction.

---

### GET /friends/requests

List pending friend requests where the current user is the addressee.

**Success (200):**

```json
{
  "ok": true,
  "data": [
    {
      "id": "uuid",
      "requester_user_id": "uuid",
      "addressee_user_id": "uuid",
      "status": "PENDING",
      "created_at": "ISO8601",
      "requester": { "id": "uuid", "display_name": "string | null", "handle": "string" }
    }
  ]
}
```

---

### POST /friends/requests/:id/accept

Accept a pending request. Current user must be the addressee.

**Success (200):**

```json
{ "ok": true, "data": { "id": "uuid", "status": "ACCEPTED" } }
```

**Errors:** NOT_FOUND (404), FORBIDDEN (403) if not addressee, CONFLICT (409) if no longer pending.

---

### POST /friends/requests/:id/reject

Reject a pending request. Current user must be the addressee.

**Success (200):**

```json
{ "ok": true, "data": { "id": "uuid", "status": "REJECTED" } }
```

**Errors:** NOT_FOUND (404), FORBIDDEN (403), CONFLICT (409).

---

### GET /friends

List the current user's friends.

**Success (200):**

```json
{
  "ok": true,
  "data": [
    { "id": "uuid", "display_name": "string | null", "handle": "string" }
  ]
}
```

Same shape as user search hits.

---

### DELETE /friends/:userId

Remove a friendship. Current user must be one of the pair. `:userId` is the friend's user ID.

**Success (200):**

```json
{ "ok": true, "data": { "removed": true } }
```

**Errors:** NOT_FOUND (404) if not friends.

---

### GET /me/wallets

**Headers:** `Authorization: Bearer <accessToken>`

**Success (200):**

```json
{
  "ok": true,
  "data": [
    { "id": "uuid", "currency": "string (3)", "status": "OPEN | FROZEN | CLOSED" }
  ]
}
```

---

### GET /me/balance

**Headers:** `Authorization: Bearer <accessToken>`

**Query:** `currency` (optional) — 3-letter code; defaults to user’s primary_currency.

**Success (200):**

```json
{
  "ok": true,
  "data": {
    "currency": "string",
    "balanceMinor": "string (numeric string, minor units)"
  }
}
```

**Errors:** NOT_FOUND (404) if no wallet for currency.

---

## Payments

### POST /payments/send

**Headers:**

- `Authorization: Bearer <accessToken>`
- `Content-Type: application/json`
- `Idempotency-Key: <UUID>` (required; one UUID per logical send, scope is per sender)

**Body:**

```json
{
  "receiverUserId": "uuid (required)",
  "amountMinor": "integer (required, > 0)",
  "currency": "string (required, 3-letter sender currency)"
}
```

**Success (201):**

```json
{
  "ok": true,
  "data": {
    "paymentId": "uuid",
    "status": "COMPLETED",
    "senderAmountMinor": 2500,
    "receiverAmountMinor": 12375,
    "senderCurrency": "USD",
    "receiverCurrency": "BRL",
    "fxRate": "4.95"
  }
}
```

**Errors:** VALIDATION_ERROR (400), NOT_FOUND (404), USER_FROZEN (403), INSUFFICIENT_FUNDS (402), IDEMPOTENCY_REPLAY (409).

---

### GET /payments/:id

**Headers:** `Authorization: Bearer <accessToken>`

**Success (200):** `data` is the full payment row (snake_case): id, reference_id, sender_user_id, receiver_user_id, sender_currency, receiver_currency, sender_amount_minor, receiver_amount_minor, fx_rate, fx_fee_minor, status, failure_code, failure_message, idempotency_key, idempotency_scope, created_at, updated_at.

**Errors:** NOT_FOUND (404), FORBIDDEN (403) if requester is not sender or receiver.

---

### GET /transactions

**Headers:** `Authorization: Bearer <accessToken>`

**Query:** `limit` (optional, default 50, max 100), `offset` (optional, default 0).

**Success (200):** `data` is an array of payment rows (same shape as GET /payments/:id) where the user is sender or receiver, newest first.

---

## Admin (all require admin role)

All admin routes require `Authorization: Bearer <accessToken>` for a user with `role: "ADMIN"`. Otherwise FORBIDDEN (403).

### POST /admin/users/:id/freeze

**Body:** none required.

**Success (200):** `{ "ok": true, "data": { "id": "uuid", "status": "FROZEN" } }`

**Errors:** NOT_FOUND (404), CONFLICT (409) if already frozen.

---

### POST /admin/users/:id/unfreeze

**Success (200):** `{ "ok": true, "data": { "id": "uuid", "status": "ACTIVE" } }`

**Errors:** NOT_FOUND (404), CONFLICT (409) if not frozen.

---

### POST /admin/payments/:id/reverse

Reverses a COMPLETED payment. **:id** is the original payment ID.

**Success (200):**

```json
{
  "ok": true,
  "data": {
    "reversalPaymentId": "uuid",
    "originalPaymentId": "uuid",
    "status": "COMPLETED"
  }
}
```

**Errors:** NOT_FOUND (404), CONFLICT (409) if payment not COMPLETED.

---

### GET /admin/transactions

**Query:** `limit` (optional, default 100, max 500), `offset` (optional).

**Success (200):** `data` is an array of payment rows (all payments, newest first).

---

### GET /fraud/flags

**Query:** `limit` (optional, default 100, max 500), `offset` (optional).

**Success (200):** `data` is an array of fraud-flag objects with joined payment fields: id, payment_id, flag_type, severity, status, reason, created_at, resolved_at, resolved_by, sender_user_id, receiver_user_id, sender_amount_minor, receiver_amount_minor.

---

## FX

### GET /fx/rates

**Auth:** None.

**Success (200):**

```json
{
  "ok": true,
  "data": [
    {
      "base_currency": "USD",
      "quote_currency": "BRL",
      "rate": "4.95",
      "effective_at": "ISO8601",
      "source": "POC_STATIC"
    }
  ]
}
```

---

### GET /fx/convert

Look up the current rate between two currencies.

**Auth:** None.

**Query:**

- `from` (required): 3-letter currency code (one of the supported currencies, base).
- `to` (required): 3-letter currency code (one of the supported currencies).

**Success (200):**

```json
{
  "ok": true,
  "data": {
    "from": "USD",
    "to": "EUR",
    "rate": "0.9200",
    "effective_at": "ISO8601",
    "source": "EXTERNAL_API"
  }
}
```

If `from === to`, `rate` is `"1"`. If no FX rate is available for the pair, you get a `VALIDATION_ERROR` or `NOT_FOUND` error with a clear message.

---

## Inconsistencies / notes

- **GET /payments/:id** returns the raw DB row (snake_case); **POST /payments/send** returns a different shape (camelCase and a subset). Frontend should type both or normalize.
- Paginated list responses do not include a `total` or `page` metadata; only the `data` array and the client’s `limit`/`offset` are used.
- `balanceMinor` is returned as a string to avoid number precision issues with large integers.
