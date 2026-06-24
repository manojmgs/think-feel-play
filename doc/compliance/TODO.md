# Compliance — TODO (single compliance backlog)

> The one place for open data-protection (GDPR/COPPA) action items.
> Source: consolidated from the GDPR compliance report (§9.4), the former FTUE
> governing plan (compliance follow-ups C1–C4 + legal-risk closure status), and the
> 2026-06-24 legal review. Companion: [`README.md`](README.md).

**Legend:** `[ ]` open · `[~]` partial / in progress · `[x]` done (kept for audit trail).

---

## 1. Done (2026-06-24) — kept for audit trail

- [x] **`@pequemente/compliance` package** — pure consent/COPPA/erasure domain rules,
  single source of truth; `UATComplianceService` re-exports it (no drift).
- [x] **Consent withdrawal reaches the cloud** — parent dashboard toggles persist to
  `consent_records` + immutable `consent_audit_log` via `POST /api/consent-accept`
  (`given_in_ftue: false`), mirrored locally (`applyOptionalConsent`,
  `withdrawAllOptionalConsent`). Closes legacy local-only "sync with Firebase" gap.
- [x] **One-click "withdraw all optional consent"** in the parent dashboard (Art. 7(3)).
- [x] **Automated erasure (Art. 17)** — `deletion_requests` table + `purge_expired_deletions()`
  + guarded daily `pg_cron` job; account-delete edge function records the request with a
  72h scheduled purge. 72h grace = shared `ERASURE_GRACE_PERIOD_HOURS`.
- [x] **AnalyticsService hygiene** — removed misleading "Firestore" comment + dead external
  fetch; analytics write only to Supabase `audit_logs` (EU).

## 2. Closed by design / evidence (no work needed — maintain)

- [x] **G2 jurisdiction × age** — every child parent-mediated; parental consent always
  obtained; no teen self-consent in V1. Revisit only for V2 teen self-consent.
- [x] **G3 / K1 / C3 third-party child data + VPC** — no Firebase/Firestore dependency;
  analytics → Supabase EU; no external AI carries child PII. Email+PIN = valid email-plus VPC.
- [x] **G4 parent-name minimization** — `resolveParentName` falls back (auth display → 'Parent');
  child stored as nickname only.
- [x] **K2 parent erasure of child data** — cloud soft-delete wired from PIN-gated dashboard.

## 3. Open — residual follow-ups

- [~] **C1 residual — make `consentStore.withdraw()` cloud-aware everywhere.** The dashboard
  path now writes cloud + local, but any other caller of the local-only `withdraw()` should
  route through `withdrawAllOptionalConsent` so it can never desync from the cloud record.
- [ ] **Stale-consent re-consent surface.** Already-onboarded users with an outdated
  `consent_version` need a consent-only re-consent modal — NOT a full FTUE replay.
  (Also tracked in the FTUE backlog; compliance owns the copy + dual-gate behaviour.)
- [ ] **Consent history viewer (Settings).** Read-only timeline rendered from
  `consent_audit_log`. Excluded from V1 per product; track for V1.x.
- [ ] **Erasure confirmation + restore link.** Send a confirmation email on erasure request
  and offer a restore link valid within the 72h grace window.
- [ ] **Stale Firebase/Firestore naming hygiene.** No real dependency remains; vestigial
  names/comments elsewhere should be renamed in a separate hygiene pass.

## 4. Open — QA / verification

- [ ] **Integration test for `purge_expired_deletions()`** against a seeded DB (pgTAP or a
  Supabase test harness): grace-window boundary, cascade integrity, RLS tamper-prevention,
  no-op when `pg_cron` is absent.
- [ ] **Manual QA pass** of the erasure flow: request → 72h cancellation window → purge;
  multi-device consent change; offline/cloud-failure revert on the dashboard toggle.

## 5. Open — governance / records

- [ ] **DPA register / processor list** — document Supabase (and any future processor) as a
  data processor, with the data categories and EU residency commitments (Art. 30).
- [ ] **Re-check VPC method** if a third-party processor that touches child PII is ever added
  (would change the COPPA verifiable-parental-consent analysis).
- [ ] **Account-level erasure UI** (distinct from per-child deletion) — decide whether the
  parent should be able to trigger full-account erasure (`ApiClient.users.deleteAccount()`)
  from Settings, with the same 72h grace + confirmation.

---

_Last updated: 2026-06-24._
