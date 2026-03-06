# GlobePay POC — Frontend integration guide

## How the frontend should call the API

### Base URL

- Set **base URL** via environment (e.g. `VITE_API_URL`, `NEXT_PUBLIC_API_URL`, or `REACT_APP_API_URL`).
- **Dev:** `http://localhost:3000/api/v1` (or whatever port the backend uses; default 3000).
- **Prod:** Same path prefix on your deployed backend host (e.g. `https://api.example.com/api/v1`).

All endpoints are under this base; no version in path beyond `/api/v1`.

### Credentials and headers

- **Auth:** Send JWT in the header: `Authorization: Bearer <accessToken>`.
- **Content type:** Send JSON: `Content-Type: application/json`.
- **No cookies** for auth; no need to send `credentials: 'include'` for session cookies. If you add CORS and use same-origin or explicit origins, you can use `credentials: 'include'` only if the backend starts setting cookies later (currently it does not).

### Standard fetch snippet

```ts
const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1';

function getToken(): string | null {
  return localStorage.getItem('token'); // or your store
}

async function api<T>(
  path: string,
  options: RequestInit & { headers?: Record<string, string> } = {}
): Promise<{ ok: true; data: T } | { ok: false; error: { code: string; message: string } }> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const json = await res.json();

  if (!res.ok) {
    return { ok: false, error: json.error ?? { code: 'UNKNOWN', message: res.statusText } };
  }
  return json as { ok: true; data: T };
}
```

### Sending payment (Idempotency-Key)

For `POST /payments/send`, add a UUID header every time the user submits a new payment (one UUID per “logical” send):

```ts
import { v4 as uuidv4 } from 'uuid';

const result = await api('/payments/send', {
  method: 'POST',
  headers: { 'Idempotency-Key': uuidv4() },
  body: JSON.stringify({
    receiverUserId: recipientId,
    amountMinor: 2500,
    currency: 'USD',
  }),
});
```

Reusing the same Idempotency-Key with the **same** payload returns the existing payment; reusing with a **different** payload returns 409 IDEMPOTENCY_REPLAY.

---

## Auth flow (step-by-step)

1. **Sign up:** `POST /auth/signup` with email, password, and optional display_name, country_code (2 chars), primary_currency (3 chars). On success, store `data.accessToken` (and optionally `data.user`).
2. **Log in:** `POST /auth/login` with email and password. On success, store `data.accessToken` (and optionally `data.user`).
3. **Store token:** e.g. in memory, localStorage, or a cookie (if you set it from the frontend). Backend does not set or read cookies.
4. **Attach token:** On every protected request, set `Authorization: Bearer <accessToken>`.
5. **Logout:** Clear the stored token and optionally redirect to login. No backend call required.
6. **Expiry:** There is no refresh token. When the backend returns 401 (e.g. “Invalid or expired token”), clear the token and send the user to login.

---

## Error handling

### Parsing errors

All error responses have the shape:

```json
{ "ok": false, "error": { "code": "CODE", "message": "Human-readable message" } }
```

Always read `res.ok === false` and `res.error.code` / `res.error.message`. Do not rely only on HTTP status for user-facing text; use `error.message` for display.

### Validation errors

- **VALIDATION_ERROR (400):** Invalid or missing body/params. Show `error.message` to the user (e.g. “email and password are required”, “receiverUserId must be the recipient’s user ID (UUID)…”).
- **UNAUTHORIZED (401):** Token missing, invalid, or expired. Clear token and redirect to login.
- **FORBIDDEN (403):** User not allowed (e.g. not admin, or not sender/receiver of the payment). Show message; do not retry with same token.
- **USER_FROZEN (403):** Account frozen. Show message and do not allow sensitive actions.
- **NOT_FOUND (404):** Resource or user not found. Show message.
- **INSUFFICIENT_FUNDS (402):** Sender balance too low. Show message.
- **IDEMPOTENCY_REPLAY (409):** Same idempotency key, different payload. Ask user to retry with a new request (new key).
- **CONFLICT (409):** Business rule (e.g. already frozen). Show `error.message`.

### 401/403 handling expectations

- On **401:** Treat as “not logged in” or “session expired”: clear token, redirect to login, optionally show “Session expired”.
- On **403:** User is authenticated but not allowed. Show the backend message; do not clear token unless your product decision is to treat 403 as “log out”.

---

## CORS

- Backend does **not** set CORS headers. Same-origin (e.g. frontend and API on same host/port) works.
- If the frontend runs on a different origin (e.g. `localhost:5173` vs `localhost:3000`), the backend would need CORS configured (e.g. `Access-Control-Allow-Origin`, `Access-Control-Allow-Headers` for `Authorization` and `Content-Type`). That would be a backend change; document the expected origins for the backend team.

---

## CSRF

- Auth is JWT in a header, not cookies. No CSRF token is required for the current API. If the backend later adds cookie-based auth, CSRF protection would need to be agreed and implemented.

---

## Common pitfalls

1. **Sending the JWT as `receiverUserId`:** `receiverUserId` must be the **recipient user’s UUID** (from Signup/Login `data.user.id`), not the access token.
2. **Forgetting Idempotency-Key:** `POST /payments/send` requires header `Idempotency-Key: <UUID>`. Without it you get 400.
3. **Wrong balance type:** `balanceMinor` is a **string** (to avoid big-int issues). Parse with `Number(...)` or a big-int parser if needed.
4. **GET /payments/:id vs POST /payments/send response:** The first returns a full DB row (snake_case); the second returns a different shape (camelCase). Use the types in `types.ts` and normalize in the frontend if you want a single shape.
5. **Admin routes:** Admin endpoints require a user with `role: "ADMIN"`. Normal users get 403 FORBIDDEN. Use a separate token (e.g. from an admin user) for admin-only UI.
