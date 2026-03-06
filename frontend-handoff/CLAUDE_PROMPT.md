# Claude prompt: GlobePay POC frontend

Use this prompt when asking Claude (or another LLM) to build the frontend so it integrates cleanly with the existing backend.

---

## Project goal

Build a **frontend** for the GlobePay POC that:

- Lets users sign up, log in, view profile and balances, send payments, and view transactions.
- Optionally supports an admin area (freeze/unfreeze users, reverse payments, view all transactions and fraud flags).
- Uses the **existing backend API as-is**: do not change backend endpoints, request/response shapes, or auth behavior.

---

## API base URL

- **Development:** `http://localhost:3000/api/v1`
- **Production:** Set via env (e.g. `VITE_API_URL` or `NEXT_PUBLIC_API_URL`). All requests use this base; no trailing slash.

---

## Auth rules

- **Method:** JWT Bearer. No cookies, no refresh token.
- **Obtain token:** `POST /auth/signup` or `POST /auth/login`; response `data.accessToken` is the JWT.
- **Send token:** Header `Authorization: Bearer <accessToken>` on every protected request.
- **Storage:** Client stores the token (e.g. localStorage or memory). Backend does not set cookies.
- **Expiry:** When the API returns 401 (e.g. “Invalid or expired token”), clear the token and redirect to login.

---

## Endpoints (all under base URL)

| Method | Path | Auth | Notes |
|--------|------|------|--------|
| POST | /auth/signup | No | Body: email, password, optional display_name, country_code (2 chars), primary_currency (3 chars). Returns user + accessToken. |
| POST | /auth/login | No | Body: email, password. Returns user + accessToken. |
| GET | /me | Bearer | Current user profile. |
| GET | /me/wallets | Bearer | List of wallets (id, currency, status). |
| GET | /me/balance | Bearer | Query: currency (optional). Returns currency + balanceMinor (string). |
| POST | /payments/send | Bearer | **Header:** Idempotency-Key: &lt;UUID&gt;. Body: receiverUserId (UUID), amountMinor (int), currency (3). |
| GET | /payments/:id | Bearer | Single payment (full row, snake_case). Allowed only if requester is sender or receiver. |
| GET | /transactions | Bearer | Query: limit, offset. List of payments for current user. |
| POST | /admin/users/:id/freeze | Bearer (admin) | Freeze user. |
| POST | /admin/users/:id/unfreeze | Bearer (admin) | Unfreeze user. |
| POST | /admin/payments/:id/reverse | Bearer (admin) | Reverse a COMPLETED payment. |
| GET | /admin/transactions | Bearer (admin) | All payments; query: limit, offset. |
| GET | /fraud/flags | Bearer (admin) | Fraud flags; query: limit, offset. |
| GET | /fx/rates | No | List of FX rates (base_currency, quote_currency, rate, etc.). |

---

## Key data types

- **Success:** `{ ok: true, data: T }`
- **Error:** `{ ok: false, error: { code: string, message: string } }`
- **balanceMinor** is a **string** (to avoid big-int precision issues).
- **receiverUserId** must be the **recipient’s user UUID** (from Signup/Login `data.user.id`), **not** the JWT.
- **POST /payments/send** response uses camelCase (paymentId, senderAmountMinor, …). **GET /payments/:id** and **GET /transactions** return full DB rows in **snake_case** (sender_user_id, sender_amount_minor, …). Types are in `frontend-handoff/types.ts`.

---

## Integration constraints

1. **Do not change the backend.** Do not ask for new endpoints, renamed fields, or different auth. Use the API as documented in `API_CONTRACT.md` and `openapi.json`.
2. Use the **OpenAPI spec** (`openapi.json`) and **TypeScript types** (`types.ts`) in this folder for request/response shapes.
3. Follow **FRONTEND_INTEGRATION_GUIDE.md** for base URL, headers, error handling, and pitfalls (e.g. Idempotency-Key, receiverUserId).
4. **CORS:** Backend does not set CORS. For same-origin (e.g. SPA and API on same host), no change needed. For a separate frontend origin, the backend would need CORS configuration; document the frontend’s origin for the backend team.

---

## Files in this handoff

- **API_CONTRACT.md** — Full API contract: base URL, auth, every route with method, headers, body, response, status codes, pagination.
- **openapi.json** — OpenAPI 3.0 spec for the same API.
- **FRONTEND_INTEGRATION_GUIDE.md** — How to call the API, auth flow, fetch snippet, error handling, CORS/CSRF, pitfalls.
- **FILE_MAP.md** — Backend file map: entrypoint, routes, controllers, validation, auth middleware, services, repositories, DB/config.
- **types.ts** — TypeScript interfaces for API payloads and responses.
- **.env.example** — Safe env placeholders (e.g. VITE_API_URL) for the frontend.

Use these as the single source of truth for building the frontend against the existing GlobePay POC backend.
