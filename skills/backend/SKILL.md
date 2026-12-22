---
name: backend
description: Backend review checklist and conventions — API design, validation, errors, auth, data access, migrations, integrations, webhooks and jobs. Use when reviewing or building server-side code.
---

# Backend baseline

## Review checklist (rank each finding high / medium / low)

**Input and output**
- Every route validates its input at the boundary (zod / pydantic / similar)
  and rejects unknown shapes; types are derived from the schema.
- One error format for the whole API (status code + `{ error: { code, message } }`
  or the project's existing format); no stack traces or SQL errors to clients.
- Correct status codes (400 validation, 401 unauthenticated, 403 forbidden,
  404, 409 conflict, 422 if the project uses it, 5xx only for real faults).

**Auth**
- Every non-public route checks the session/token **and** ownership of the
  resource (no IDOR: `/orders/:id` must check the order belongs to the user).
- Admin routes check the role on the server, not only in the UI.
- Passwords hashed with a slow hash; tokens compared in constant time.

**Data access**
- Queries parameterized / through the ORM; no string-built SQL.
- No N+1 queries in list endpoints (include/join or batch).
- Indexes on columns used in `WHERE`, `JOIN`, `ORDER BY` of hot queries and on
  foreign keys.
- Multi-step writes that must succeed together run in a transaction.
- Money as integer minor units or decimal, never float.
- Migrations: forward-only, one per change, never edited after being applied;
  destructive changes split (add → backfill → switch → drop).

**Integrations**
- Payment/webhook handlers verify the signature, are idempotent (store the event
  id), and return 2xx fast; heavy work goes to a job.
- Outbound calls have timeouts and limited retries with backoff; failures are
  logged with context, not swallowed.
- Secrets come from the validated config module, never hard-coded.

**Structure**
- Route handlers are thin: parse → call domain/service → map to response.
- Domain logic has no framework or I/O imports, so it is unit-testable.
- Server-only code cannot be imported by the client (e.g. `import "server-only"`
  in Next.js).

**Operations**
- A health endpoint (`/api/health`) that checks the database.
- Structured logs with a request id; no personal data or secrets logged.
- Rate limiting on auth, search and write endpoints that are public.

## Framework notes
- **Next.js App Router:** route handlers in `app/api/**/route.ts`; server
  actions validate input like routes do; `revalidatePath`/`revalidateTag` after
  writes; never trust `searchParams` types.
- **Express:** central error middleware; `helmet`; async handlers wrapped so
  rejections reach the error middleware; validate with zod/celebrate.
- **FastAPI:** pydantic models in/out, dependencies for auth and db session.

## Review file format
`docs/bootstrap/review-backend.md`: backend map, then a table
| severity | file:line | problem | fix | status (fixed / open) |,
then `FOR OTHER AGENTS`, then `BREAKING`.
