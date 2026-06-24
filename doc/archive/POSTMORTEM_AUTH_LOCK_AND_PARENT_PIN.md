# Post-Mortem: Authenticated-User Dashboard Hang & Parent-PIN 500

**Date:** 2026-06-22
**Area:** Auth runtime (web) + Parent-PIN API/schema
**Severity:** High — authenticated parents could not use the app (dashboard frozen)
**Status:** Fixed in code; database migration + prod redeploy required to fully close

---

## 1. Executive Summary

Two defects were found and fixed while validating the post-refactor auth flow for
**existing (already-signed-in) users**:

1. **Auth Web-Lock deadlock** — the parent dashboard hung indefinitely on
   "Loading …'s data" after login/reload. Root cause was a self-deadlock against
   supabase-js's cross-tab auth `navigator.locks` lock, triggered by making
   Supabase calls inside the `onAuthStateChange` callback.
2. **Parent-PIN 500 (discovered during investigation)** — `GET /api/parent-pin?route=status`
   returned an opaque `500 Internal Server Error`. Root cause was that the
   `parent_pins`, `pin_verify_attempts`, and `pin_recovery_sessions` tables were
   referenced by the API but **never created by any migration**
   (`PostgREST PGRST205: Could not find the table 'public.parent_pins'`). The error
   was masked as a generic 500 because the error normaliser dropped PostgREST error
   objects.

Both are fixed at the architectural level (no temporary patches). The second issue
was not truly "unrelated": the missing-table failure was hidden by the same kind of
opaque error handling that made the first issue hard to diagnose.

---

## 2. Impact

| Defect | User impact | Scope |
| --- | --- | --- |
| Auth lock deadlock | Authenticated parents saw a permanent "Loading…" screen; dashboard unusable on reload when another app tab (incl. prod) held the auth lock | All authenticated routes |
| Parent-PIN 500 | PIN status/set/verify/recovery calls failed; PIN gate could not be established | Parent PIN feature only |

---

## 3. Issue 1 — Auth Web-Lock Deadlock

### 3.1 Symptoms
- After login, hard-reloading an authed route (e.g. `/parent`) rendered blank, then
  later progressed only as far as a permanent "Loading Manoj.geet's data…".
- **No network request was ever issued** for `user_profiles` / `child_profiles`.
- `navigator.locks.query()` showed `lock:sb-<ref>-auth-token` held; `supabase.from()`
  and `supabase.auth.getUser()` never resolved.

### 3.2 Root Cause (two layers)

supabase-js v2 serialises all auth/token access through a **cross-tab Web Lock**
(`navigator.locks`, key `lock:sb-<ref>-auth-token`).

1. **`getUser()` under the lock** — `ApiClient.getAuthenticatedUser()` called
   `supabase.auth.getUser()`, a network round-trip taken **while holding the lock**.
   Under cross-tab contention (the user had the prod site open on the same Supabase
   project ref) this could stall.

2. **`onAuthStateChange` self-deadlock (the real freeze)** — supabase-js invokes the
   `onAuthStateChange` callback **while it holds the auth lock** (its internal
   `lockAcquired` flag is set). Our listener did
   `await processAuthenticatedUser(session)`, whose downstream chain (profile sync →
   `getSession`) called Supabase again. That nested call was queued behind the lock
   and could only run *after* the callback returned — but the callback was *awaiting*
   it. Classic self-deadlock: `from()` hangs, **no network request fires**, and the
   custom lock is never even re-entered.

### 3.3 The Fix (architecture, not patch)

| Concern | Solution | File |
| --- | --- | --- |
| Never call Supabase inside the auth-lock callback | Record the session synchronously, then **defer** all heavy work with `setTimeout(…, 0)` so the callback returns and the lock releases first | [apps/web/src/contexts/useAuthSessionLifecycle.ts](../apps/web/src/contexts/useAuthSessionLifecycle.ts) |
| Stop reading the user via a lock-bound network call | Derive the user from `session.user` via a bounded, lock-free accessor (no `getUser()`) | [apps/web/src/services/api/ApiClient.ts](../apps/web/src/services/api/ApiClient.ts) |
| A single lock-free way to read session/token anywhere | New `sessionAccess` module: bounded live read → in-memory cache → persisted `sb-<ref>-auth-token` (rejecting expired/no-user sessions) | [apps/web/src/contexts/auth/sessionAccess.ts](../apps/web/src/contexts/auth/sessionAccess.ts) |
| First paint never blocks on the lock | `resolveInitialSession` races `getSession()` against a timeout and always resolves | [apps/web/src/contexts/auth/sessionBootstrap.ts](../apps/web/src/contexts/auth/sessionBootstrap.ts) |
| Defence-in-depth at the client | Custom `lock: liveAuthLock` bounds `navigator.locks.request` via `AbortController`; on timeout it runs lock-free (liveness > strict cross-tab serialization) | [apps/web/src/lib/supabase.ts](../apps/web/src/lib/supabase.ts) |

**Liveness contract:** every auth read is bounded and has a lock-free fallback, so no
UI path can hang on the Web Lock. Strict cross-tab token-refresh serialization is
traded for guaranteed liveness — safe because Supabase refresh-token rotation
tolerates a rare concurrent refresh.

---

## 4. Issue 2 — Parent-PIN 500 (found during investigation)

### 4.1 Symptoms
- `GET /api/parent-pin?route=status` → `500 {"error":"Internal Server Error"}` **with a
  valid token**, while peer endpoints (`parent-consent`, `profiles-stats`, `ftue-sync`)
  returned correctly with the same token — proving auth/env were fine.

### 4.2 Root Cause
- Probing `parent_pins` directly returned
  **`PGRST205: Could not find the table 'public.parent_pins' in the schema cache`**.
- The PIN feature shipped API code (`api/parent-pin.ts`) against three tables that
  **no migration ever created**: `parent_pins`, `pin_verify_attempts`,
  `pin_recovery_sessions`.
- The real cause was **masked**: `jsonError` only handled `Error` instances and
  collapsed PostgREST error *objects* (`{ message, code }`) into a generic
  `"Internal Server Error"`.

### 4.3 The Fix

| Concern | Solution | File |
| --- | --- | --- |
| Missing tables | New migration creating all three tables with FKs, indexes, RLS-on/deny-by-default (service-role-only access), and column comments | [supabase/migrations/2026062202_parent_pin_security.sql](../supabase/migrations/2026062202_parent_pin_security.sql) |
| Opaque errors hiding the real cause | `jsonError` now decodes PostgREST/Supabase error objects into `code: message` with a proper status — benefits **every** API endpoint | [api/_lib/auth.ts](../api/_lib/auth.ts) |
| Status probe must not block the dashboard | `route=status` now degrades to `isPinSet:false` (logging the real cause) instead of hard-500 | [api/parent-pin.ts](../api/parent-pin.ts) |

**Security posture of the new tables:** RLS is enabled with **no policies**, and
`anon`/`authenticated` are explicitly `REVOKE`d. Only the serverless functions
(service-role key) can touch them, so PIN/answer hashes are never client-readable —
consistent with the project's "RLS on every table" rule and server-only-secrets rule.

---

## 5. Was This a Proper Fix? (Architectural Review)

- **No temporary patches.** The lock fix follows the official supabase-js guidance
  ("don't call Supabase inside `onAuthStateChange`") and adds layered, independent
  liveness guarantees (deferred callback, bounded accessor, persisted fallback,
  client-level lock). Each layer is individually testable.
- **Single source of truth.** All session/token reads now funnel through
  `sessionAccess`, removing scattered, lock-prone `getSession()/getUser()` calls.
- **The "unrelated" bug was systemic.** The PIN 500 shared a root pattern with the
  auth hang — **opaque error handling hiding the true failure**. Fixing `jsonError`
  improves diagnosability platform-wide, not just for PIN.
- **Least privilege.** New tables are deny-by-default; secrets stay server-side.

---

## 6. Files Changed

**Auth (fix(auth)):**
- `apps/web/src/contexts/useAuthSessionLifecycle.ts` — defer `onAuthStateChange` work; `rememberSession`
- `apps/web/src/contexts/auth/sessionAccess.ts` — new lock-free session/token accessor
- `apps/web/src/contexts/auth/sessionBootstrap.ts` — bounded initial read (prior)
- `apps/web/src/lib/supabase.ts` — `liveAuthLock` + `lockAcquireTimeout: 2500`
- `apps/web/src/services/api/ApiClient.ts` — user from `session.user`; token via safe accessor
- `apps/web/src/contexts/auth/SupabaseAuthService.ts` — route `getIdToken`/`getSession` through safe accessors
- `apps/web/src/contexts/auth/__tests__/sessionAccess.test.ts` — new (7 cases)

**Parent-PIN (fix(api) / fix(db)):**
- `supabase/migrations/2026062202_parent_pin_security.sql` — new tables + RLS
- `api/_lib/auth.ts` — `jsonError` decodes PostgREST errors
- `api/parent-pin.ts` — `status` route degrades gracefully

> Per repo hygiene, commit auth and parent-pin work as **separate** commits.

---

## 7. Validation

- `tsc -b --noEmit` (web) — clean.
- Auth context tests — 14 pass; new `sessionAccess.test.ts` — 7 pass.
- API edits — no type errors.
- Live (Playwright, existing user): dashboard loads; `user_profiles` + `child_profiles`
  reads return 200/204; flow advances to the PIN gate (no infinite "Loading").
- Live: confirmed peer authed endpoints succeed with the same token, isolating the PIN
  failure to the missing table.

---

## 8. Deployment Steps (to fully close Issue 2)

1. **Apply the migration** to each environment (shared infra — apply deliberately):
   `supabase db push` (or run `2026062202_parent_pin_security.sql` via the SQL editor).
2. Ensure `PARENT_PIN_PEPPER` is set in serverless env for every environment.
3. **Redeploy** the Vercel functions so the hardened `jsonError` / `status` route ship.
4. Verify: `GET /api/parent-pin?route=status` with a valid token returns
   `200 {"isPinSet": …}`.

---

## 9. Prevention & Follow-ups

- **Schema/API contract test:** add a CI check that every `from('<table>')` referenced
  in `api/**` exists in `supabase/migrations/**`, to catch missing-table drift before runtime.
- **No raw throws of PostgREST objects:** prefer `jsonError`-style normalisation
  everywhere; never surface bare `{ }` as 500s.
- **Multiple GoTrueClient instances** warning was observed — audit for a single shared
  Supabase client instance to avoid undefined cross-instance behaviour.
- **strictNullChecks is OFF in `apps/web`:** `tsc` will not catch `null` dereferences;
  null-safety must be enforced with runtime guards and verified by running the app.

---

## 10. Lessons Learned

1. **Never call Supabase inside `onAuthStateChange`** — it runs while the auth lock is
   held; defer the work.
2. **Bound every auth read and provide a lock-free fallback** — liveness must not depend
   on a cross-tab lock.
3. **Don't swallow error detail.** An opaque `500 Internal Server Error` turned a simple
   missing-table bug into a multi-step investigation. Decode and log the real cause.
4. **Ship code and schema together.** API referencing tables that no migration creates is
   a latent production outage.
