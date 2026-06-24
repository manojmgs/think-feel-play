# 07 — Security, Privacy, and Compliance

> **Canonical compliance package:** [`doc/compliance/`](../../compliance/README.md) (GDPR/COPPA report + [`TODO.md`](../../compliance/TODO.md)). This domain README owns the architectural contract; the package owns the audit report and backlog.

## Purpose

Compliance is infrastructure. It is not a legal appendix, launch checklist, or after-the-fact review. PequeMente handles child data; therefore privacy, consent, deletion, auditability, and minimization must be built into identity, storage, analytics, AI, content, and operations.

## Regulatory Scope

| Framework | Architectural Impact |
|-----------|----------------------|
| COPPA | Parental consent, child data minimization, deletion rights, no behavioral ads |
| GDPR / GDPR-K | lawful basis, data subject rights, retention, minimization, regional controls |
| FERPA | school-controlled educational records, access controls, auditability |
| Institutional Policy | tenant-specific retention, exports, admin roles, procurement evidence |

## Ownership Boundaries

**Owns:** consent architecture, audit logs, retention, deletion, data minimization, child-safe analytics policy, secrets policy, security review gates.

**Does not own:** pedagogy rules, UI layouts, content writing, business pricing.

## Consent Architecture

Consent must be represented as structured policy, not a checkbox string:

- consent subject: child profile,
- consenting actor: verified parent/guardian/institutional authority,
- scope: analytics, AI insights, premium TTS, teacher access, exports,
- jurisdiction/tenant policy,
- grantedAt/revokedAt,
- evidence source,
- retention expiration.

## Data Minimization Rules

1. Do not collect data because it might be useful later.
2. Analytics events must describe learning interactions, not behavioral advertising traits.
3. AI prompts use summaries, not full raw child histories, unless explicitly approved.
4. Logs exclude child free-text, secrets, tokens, and unnecessary names.
5. Dashboard exports show educationally relevant evidence only.

## Audit Logs

Audit logs are required for:

- consent grant/revoke,
- profile creation/deletion,
- teacher/institution access,
- AI output displayed,
- data export,
- admin moderation decisions,
- tenant policy changes.

Audit logs must be tamper-evident, tenant-scoped, and retention-controlled.

## Retention Rules

| Data | Default Retention |
|------|-------------------|
| AI output logs | short-lived, default 30 days unless policy changes |
| Session events | minimized and aggregated for dashboards |
| Raw telemetry | shortest practical debugging window |
| Consent records | retained as required for evidence |
| Deleted child profile | purge or anonymize according to legal/tenant policy |

## Security Rules

- All authenticated API calls verify token server-side.
- Permission checks happen server-side even if frontend hides UI.
- Secrets never use `VITE_*` unless intentionally public.
- Rate limits apply by actor, tenant, IP risk, and endpoint sensitivity.
- AI/TTS providers are accessed through backend proxies only.

## Anti-Patterns

- Treating parent consent as a UI-only state.
- Using Google Analytics or ad trackers for child behavior.
- Logging raw prompts or child responses.
- Allowing teacher access without tenant/school boundary.
- Sharing child progress across profiles because identities were merged casually.

## Governance Rules

- New data fields require purpose, retention, access, and deletion policy.
- New analytics events require child-safety review.
- New third-party processors require vendor/security review.
- Compliance failures block release.

