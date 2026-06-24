# Compliance — PequeMente Document Package

**This folder is the single home for data-protection (GDPR/COPPA) documentation.**

| File | Purpose |
| --- | --- |
| `README.md` (this file) | GDPR & COPPA compliance report — posture, consent model, erasure, COPPA, QA matrix |
| `TODO.md` | Open compliance action items (the single compliance backlog) |

**Related (kept in their own domains, linked here):**
[`packages/compliance`](../../packages/compliance) (code) ·
[`doc/architecture/07_SECURITY_PRIVACY_COMPLIANCE`](../architecture/07_SECURITY_PRIVACY_COMPLIANCE/README.md) (security architecture) ·
[`docs/STORAGE_POLICY.md`](../../docs/STORAGE_POLICY.md) (client storage standard) ·
[`doc/ftue`](../ftue/README.md) (onboarding/identity compliance gates).

---

## GDPR & COPPA Compliance Report

**Status:** Living document
**Scope:** Data protection posture for the PequeMente learning platform (children ages 3–17, parent/teacher/admin personas).
**Owners:** Engineering + Legal.
**Last reviewed:** 2026-06-24.

> This report is written from a combined **QA + Legal** perspective. It documents (a) what
> personal data we process, (b) the lawful basis and consent model, (c) how each GDPR data
> subject right is satisfied in code, (d) the automated erasure pipeline, (e) COPPA-specific
> safeguards, and (f) the QA scenario matrix used to verify all of the above.

---

## 1. Executive summary

| Area | Status | Where it lives |
| --- | --- | --- |
| Lawful basis & consent (Art. 6, 7) | Implemented | `@pequemente/compliance` + dual-gate save |
| Consent withdrawal as easy as giving (Art. 7(3)) | Implemented | Parent dashboard toggles + `withdrawAllOptionalConsent` |
| Right of access (Art. 15) | Implemented | ParentDataRights "View All Data" |
| Right to data portability (Art. 20) | Implemented | ParentDataRights "Download Data" (JSON) |
| Right to erasure (Art. 17) | Implemented | Soft-delete + `purge_expired_deletions()` cron |
| Right to rectification (Art. 16) | Partial | Profile edit + privacy contact channel |
| Records of processing / audit (Art. 30, 5(2)) | Implemented | `consent_audit_log`, `audit_logs`, `deletion_requests` |
| Data residency (Art. 44–49) | Implemented | Supabase EU (Frankfurt) only |
| COPPA parental consent | Implemented | Parent-mediated accounts, no child email < 13 |
| Data minimisation (Art. 5(1)(c)) | Implemented | No third-party child PII; minimal API responses |

**Net position:** The platform now closes the previously open gaps — consent withdrawal reaches
the cloud audit trail, and erasure is automated end-to-end with a 72-hour cancellation window.

---

## 2. Architecture: the `@pequemente/compliance` package

To keep compliance logic auditable and reusable, the data-protection domain rules are isolated in
a dedicated workspace package, [packages/compliance](packages/compliance) (`@pequemente/compliance`).
It contains **pure functions only** — no React, no network, no storage — so the rules can be unit
tested in isolation and shared across the web app, edge functions, and tests.

```
packages/compliance/
  src/
    consent/
      types.ts        # ConsentType union, essential vs optional sets, decision/result types
      validation.ts   # validateGdprConsent, canSendAnalytics, canShowAiInsights
      coppa.ts        # validateCoppaCompliance (age + child-email rules)
      mapping.ts      # flags -> consent decisions, withdrawal decisions
    erasure/
      types.ts        # DataSubjectRight enum, DeletionRequest, DeletionRequestStatus
      retention.ts    # ERASURE_GRACE_PERIOD_HOURS, purge-cutoff helpers
```

Single source of truth: the web app's `UATComplianceService` re-exports the validators from this
package rather than re-implementing them, eliminating drift between UAT checks and production logic.

---

## 3. Personal data inventory

| Category | Examples | Subject | Storage | Lawful basis |
| --- | --- | --- | --- | --- |
| Parent identity | email, hashed PIN | Parent | Supabase `user_profiles` (EU) | Contract / consent |
| Child profile | display name, avatar, age/age band | Child (parent-owned) | Supabase `child_profiles` (EU) | Parental consent |
| Learning records | session answers, mastery, age-band history | Child | Supabase (EU) | Consent (analytics) |
| Consent records | per-type acceptance + immutable audit | Parent | Supabase `consent_records` + `consent_audit_log` | Legal obligation (Art. 7(1)) |
| Operational audit | account actions, erasure events | Parent | Supabase `audit_logs`, `deletion_requests` | Legitimate interest / legal obligation |
| Device preferences | view context, UI flags | Device | localStorage (cache only) | Not personal / functional |

**No child PII leaves the EU and no child PII is shared with third parties.** Analytics are written
only to Supabase `audit_logs` in the EU region (no external analytics vendor).

---

## 4. Consent model

### 4.1 Essential vs optional

- **Essential** (`privacy_policy`, `terms_of_service`): always ON; required for the service to
  function. For non-EU users these are non-blocking.
- **Optional** (`analytics`, `marketing_emails`, `data_sharing`, `cookies`): default **OFF**;
  granted/withdrawn freely by the parent.

Encoded in `@pequemente/compliance` as `ESSENTIAL_CONSENT_TYPES` / `OPTIONAL_CONSENT_TYPES` with
`isOptionalConsentType()` guarding any state change so essential consent can never be withdrawn in
a way that silently breaks the account.

### 4.2 Dual-gate persistence (Art. 7(1) — demonstrable consent)

Consent is only considered saved when **both** writes succeed:

1. **Cloud (canonical):** `POST /api/consent-accept` → upsert `consent_records` + append immutable
   `consent_audit_log`.
2. **Local audit (resumability):** IndexedDB consent record via `consentStore`.

If either fails, progression is blocked and pending markers are retained — local storage is **never**
treated as the source of truth for consent.

### 4.3 Withdrawal as easy as giving (Art. 7(3))

Previously the parent dashboard privacy toggles were local-only (never reaching the cloud audit
trail). This is now fixed:

- [apps/web/src/services/consent/consentManagement.ts](apps/web/src/services/consent/consentManagement.ts)
  posts each consent decision to the cloud (`given_in_ftue: false`, with the JWT) and mirrors the
  result locally.
- `applyOptionalConsent(flags, locale)` persists a toggle change.
- `withdrawAllOptionalConsent(locale)` performs a one-click withdrawal of every optional consent and
  marks the local record withdrawn.
- The dashboard panel
  [apps/web/src/components/privacy/ParentDataRights.tsx](apps/web/src/components/privacy/ParentDataRights.tsx)
  hydrates from the stored consent on mount, persists every toggle to the cloud (optimistic with
  revert-on-failure), and exposes a **"Withdraw all optional consent"** action.

---

## 5. Data subject rights — implementation map

| Right | Article | How it is satisfied |
| --- | --- | --- |
| Access | 15 | "View All Data" lists every stored category for the child. |
| Portability | 20 | "Download Data" exports a structured JSON bundle. |
| Rectification | 16 | Profile editing in the dashboard + `privacy@pequemente.com` contact channel. |
| Erasure | 17 | Soft-delete now → automated hard purge after 72h (see §6). |
| Restriction | 18 | Withdrawing optional consent halts the corresponding processing. |
| Objection | 21 | Optional-consent withdrawal (analytics, marketing, sharing, AI). |
| Withdraw consent | 7(3) | Per-toggle + withdraw-all, both reaching the cloud audit trail. |

---

## 6. Automated erasure pipeline (Art. 17)

Erasure is a two-phase, auditable pipeline with a cancellation window.

```mermaid
flowchart TD
    A[Parent requests deletion] --> B[Soft-delete: deleted_at set + data redacted]
    B --> C[deletion_requests row: status pending, scheduled_purge_at = now + 72h]
    C --> D{72h grace window}
    D -- cancelled in time --> E[Account restored / request cancelled]
    D -- window elapses --> F[pg_cron daily job]
    F --> G[purge_expired_deletions: HARD delete children + users]
    G --> H[deletion_requests -> status purged, completed_at set]
```

### 6.1 Request + record

- The account-erasure edge function
  [supabase/functions/ftue-account-delete/index.ts](supabase/functions/ftue-account-delete/index.ts)
  soft-deletes children, nulls session answers, removes mastery, redacts the user profile, writes an
  audit log, **inserts a `deletion_requests` row** (`status: pending`,
  `scheduled_purge_at = now + 72h`, `reason: user_requested_account_erasure`), then deletes the auth
  user so the subject can no longer authenticate.
- Per-child deletion via `ApiClient.profiles.delete` sets `deleted_at` and is hard-purged by the same
  job after the grace window.

### 6.2 Migration

[supabase/migrations/2026062401_gdpr_erasure_automation.sql](supabase/migrations/2026062401_gdpr_erasure_automation.sql)
adds:

1. **`deletion_requests`** — append-only erasure log. `auth_user_id` is **deliberately not a foreign
   key** to `auth.users`, because the auth user is deleted immediately but the record must outlive
   the subject. RLS lets a subject only **see/insert** their own requests; only the `service_role`
   (the job + server flows) may change `status` or delete rows, so the audit trail cannot be tampered
   with or hidden.
2. **`purge_expired_deletions()`** — `SECURITY DEFINER` function that hard-deletes children and user
   profiles whose `deleted_at` is older than 72h. `mastery_records` and `age_band_history` cascade via
   `ON DELETE CASCADE`; `session_answers` are detached (set NULL) and `class_memberships` removed,
   both guarded with `to_regclass` so the job is safe in environments missing a table. Execution is
   restricted to `service_role`.
3. **A daily `pg_cron` schedule** (`30 3 * * *`) — guarded so it is a no-op where `pg_cron` is absent.

### 6.3 Grace period as a shared constant

`ERASURE_GRACE_PERIOD_HOURS = 72` in `@pequemente/compliance/erasure` mirrors the SQL interval, the
edge function window, and the response `gracePeriodHours`, so the cancellation promise is consistent
across UI, API, and database.

---

## 7. COPPA safeguards

- **No standalone child accounts (V1):** children never own an email/account; a parent owns the
  child profile, consent, and access. Enforced architecturally (FTUE has no child signup path).
- **No child email under 13:** `validateCoppaCompliance(childAge, childEmailProvided)` flags any
  attempt to collect a child email below `COPPA_EMAIL_AGE_LIMIT = 13`.
- **Supported age range:** 3–17 (`MIN_SUPPORTED_AGE` / `MAX_SUPPORTED_AGE`); out-of-range ages are
  rejected.
- **Parent-mediated consent:** all optional processing for a child is gated behind verified parent
  consent (parent PIN-protected dashboard).
- **No child-facing rewards/leaderboards/peer ranking** (separate pedagogy policy) reduces behavioural
  profiling of minors.

---

## 8. Security & data residency controls

- **EU-only residency:** all personal data in Supabase EU (Frankfurt). Analytics write to Supabase
  `audit_logs` (EU) only — no third-party analytics processor.
- **RLS everywhere:** every table enforces row-level security; the browser uses the anon key only.
- **Service role server-side only:** `service_role` keys never reach the browser; the purge function
  and erasure flow run server-side.
- **API security order:** authenticate → authorize/ownership → validate input → execute → minimal
  response.
- **Immutable audit trails:** `consent_audit_log` (consent history), `audit_logs` (account actions),
  `deletion_requests` (erasure lifecycle) — none user-deletable.

---

## 9. QA scenario matrix

Verified behaviours (✅ covered by automated tests; ⚠ covered by design/manual; ❒ recommended follow-up).

### 9.1 Consent

| Scenario | Expected | Status |
| --- | --- | --- |
| Grant one optional consent from dashboard | Cloud `consent_records` + audit row written; local mirrored | ✅ `consentManagement.test.ts` |
| Withdraw one optional consent | `accepted: false` posted; local updated | ✅ |
| Withdraw all optional consent | every optional type posted `false`; local withdrawn | ✅ |
| Toggle change while offline / cloud fails | optimistic UI reverts; user sees error | ✅ (failure path) + ⚠ UI |
| Unauthenticated consent change | throws, **no** network write | ✅ |
| Essential consent withdrawal | not offered; `isOptionalConsentType` guard | ✅ (package tests) |
| Consent reflects real stored state on open | dashboard hydrates from `consentStore` | ⚠ design |

### 9.2 Erasure

| Scenario | Expected | Status |
| --- | --- | --- |
| Account deletion requested | soft-delete + `deletion_requests` pending + auth user removed | ⚠ edge function |
| Accidental deletion cancelled within 72h | data still present; purge has not run | ⚠ by design (grace window) |
| Grace window elapses | `purge_expired_deletions` hard-deletes children + users | ✅ `retention.test.ts` (cutoff logic) |
| Cascade integrity | mastery/age-band cascade; answers detached; memberships removed | ⚠ SQL (guarded) |
| Subject deleted but record survives | `deletion_requests` has no FK to auth.users | ⚠ by design |
| Environment without `pg_cron` | migration is a no-op, no error | ⚠ by design (guarded) |
| User tampering with erasure log | blocked by RLS (insert/select own only) | ⚠ RLS |

### 9.3 COPPA / age

| Scenario | Expected | Status |
| --- | --- | --- |
| Child email below 13 | non-compliant flag raised | ✅ `coppa.test.ts` |
| Age outside 3–17 | rejected as unsupported | ✅ |
| Child standalone signup | impossible (no UI path) | ⚠ architecture |

### 9.4 Recommended follow-ups (❒)

- ❒ Consent **history viewer** in Settings (read-only timeline from `consent_audit_log`).
- ❒ Integration test that exercises `purge_expired_deletions()` against a seeded DB (pgTAP or a
  Supabase test harness).
- ❒ Email confirmation on erasure request + restoration link within the grace window.
- ❒ DPA register / processor list documentation (Supabase as processor).

---

## 10. Change log

| Date | Change |
| --- | --- |
| 2026-06-24 | Created `@pequemente/compliance`; wired cloud consent withdrawal from the parent dashboard; added automated 72h erasure (`deletion_requests` + `purge_expired_deletions` + `pg_cron`); recorded erasure requests in the account-delete edge function; authored this report. |
