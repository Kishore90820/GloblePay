# Frontend Handoff Bundle — GlobePay POC

This folder contains everything a frontend developer (or an LLM like Claude) needs to build a frontend that integrates with the **existing** GlobePay POC backend without changing it.

## Contents

| File | Purpose |
|------|--------|
| **API_CONTRACT.md** | Full API contract: base URL, auth, CORS, every route with method, headers, body, response schema, status codes, pagination, and noted inconsistencies. |
| **openapi.json** | OpenAPI 3.0 spec for the same API (for codegen, Swagger UI, or Redoc). |
| **FRONTEND_INTEGRATION_GUIDE.md** | How to call the API: base URL, credentials, auth flow, fetch snippet, error handling, 401/403, CORS/CSRF, common pitfalls. |
| **FILE_MAP.md** | Backend file map: entrypoint, routes, controllers, validation location, auth middleware, services, repositories, DB/config, error handler. |
| **types.ts** | TypeScript interfaces for API request/response payloads and errors (aligned with actual backend responses). |
| **.env.example** | Safe env placeholders for the frontend (e.g. `VITE_API_URL`). No secrets. |
| **CLAUDE_PROMPT.md** | Single prompt to hand to Claude (or another LLM) with project goal, base URL, auth rules, endpoints, key types, and “do not change backend” constraints. |

## How to view the API docs locally

The backend does **not** expose a `/docs` route. To view the OpenAPI spec:

1. **Swagger Editor (online):** Open [https://editor.swagger.io](https://editor.swagger.io) and paste the contents of `openapi.json`, or use “File → Import file”.
2. **Local Redoc/Swagger UI:** Use the spec with any OpenAPI viewer, e.g.:
   - `npx @redocly/cli preview-docs openapi.json`
   - Or host `openapi.json` and point [Swagger UI](https://swagger.io/tools/swagger-ui/) or [Redoc](https://redocly.com/docs/redoc/) at it.

No backend code was added for `/docs`; the spec is static and consumed by external tools.

## Regenerating the OpenAPI spec

The spec was written by hand from the backend routes and response shapes. To regenerate or update it:

1. Use **FILE_MAP.md** to find route and controller files.
2. Align with **API_CONTRACT.md** and **types.ts** so the spec matches actual request/response shapes.
3. There is no code-based OpenAPI generator in this repo; any updates are manual edits to `openapi.json`.
