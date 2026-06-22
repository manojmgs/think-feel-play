# FTUE / GDPR — Focused Revisit (deferred work)

> Created 2026-06-22 alongside the P0–P2 consent remediation. These items were
> intentionally **deferred** out of that push because they need either a prod DB
> migration window, a new UI surface, or E2E infrastructure work — none of which
> should be rushed into a production deploy.

## 1. Apply the consent audit-trail migration (REQUIRED, do first)

- **Migration:** `supabase/migrations/2026062201_consent_audit_log.sql`
- Creates append-only `consent_audit_log` (RLS select/insert own; **no** update/delete).
- `api/consent-accept.ts` → `appendConsentAudit()` already inserts an immutable
  row after every consent upsert.
- **Current safety shim:** the audit insert is **non-blocking** (logs on error,
  does not throw) so the deploy is safe before the table exists.
- **STATUS (2026-06-22): ✅ APPLIED to prod** (`ucdhebhcyvemdevgdtvb`, EU Frankfurt)
  via `npx supabase db push`. Migration list shows `2026062201` synced local+remote.
- **Action after migration is applied to prod (EU Frankfurt):**
  1. Confirm rows are being written.
  2. Optionally re-tighten `appendConsentAudit()` to surface failures via
     monitoring (keep it non-blocking for the live consent flow — audit must
     never take down onboarding).

## 2. Re-consent UI for already-onboarded users (NOT a full FTUE reset)

- Policy + plumbing already exist and are tested:
  - `buildFtueConsentRecord` / `buildFtueConsentAuditPayload` stamp
    `getCurrentConsentVersion()`.
  - `consentStore.needsReConsent()` detects a stale stored version.
  - `useFtueCompletionFlow.persistDurableConsent` re-issues + re-audits when stale.
- **Gap:** a returning, fully-onboarded user with a stale `consentVersion` is not
  re-prompted at app entry. `useBootstrapGate` only models full-FTUE-required.
- **Action:** add a **consent-only** route/modal that triggers when
  `needsReConsent()` is true but FTUE is otherwise complete. Do **not** route
  these users back through the entire FTUE flow (profiles/PIN).

## 3. consentStep copy rotation — regression already locked

- A production GDPR defect was found and fixed: `consentStep` copy in
  `ftueComplianceCopy.ts` was rotated by one language (en→fr, fr→de, de→ar,
  ar→en; es/hi were correct).
- A guard now exists in `ftueComplianceCopy.guard.test.tsx`
  (6-locale completeness + no-English-fallback + `ar` RTL script check).
- **Action:** consider extending the same all-locale guard to the other
  compliance-critical copy blocks (`parentSetup`, privacy policy) to catch any
  similar misalignment.

## 4. E2E dashboard auth + spec quarantine (deferred phase)

- `serve-e2e-spa.mjs` EMFILE/in-memory-cache fix is **uncommitted** — commit with
  the E2E phase.
- Dashboard specs (parent/teacher) fail on `RequireRoleRoute` redirect — the guard
  is correct; tests need auth seeding
  (`navigator.onLine=false` + `localStorage['userProfile']={id,role}`).
- Quarantine obsolete/utility/backend-dependent specs (hardcoded ports `:8080`,
  `:5173`; ~38 new UAT specs needing backend) behind an env flag.

## Done in the 2026-06-22 push (for reference)

- **P0:** consent cloud write now attaches `Authorization: Bearer <jwt>` (was
  401-ing every prod consent → blocking all onboarding).
- **P1:** append-only audit migration + `appendConsentAudit()`.
- **P1:** deleted dead duplicate consent systems (`GDPRConsentScreen.tsx`,
  `useConsentSync.ts`, `services/consent/`).
- **P2:** consent-version stamping guard test.
- **P2:** i18n no-fallback guard + fixed the rotated consentStep copy.
