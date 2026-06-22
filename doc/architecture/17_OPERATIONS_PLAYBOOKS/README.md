# 17 — Operations Playbooks

## Purpose

Operations playbooks define how PequeMente behaves under pressure: outages, unsafe AI output, data deletion requests, school escalations, content defects, authentication failures, PIN lockouts, demo conversion issues, and deployment rollback.

Operational maturity is part of child safety. The platform must fail safely, protect child data, and give parents, teachers, school administrators, and operators a clear recovery path.

---

## Ownership Boundaries

**Owns:**

- incident response,
- escalation paths,
- kill switches,
- rollback playbooks,
- support handoff,
- safety event handling,
- authentication and PIN operational failures,
- demo conversion operational failures,
- FTUE outage handling,
- operational readiness reviews.

**Does not own:**

- implementation internals,
- product strategy,
- legal counsel decisions,
- clinical/pedagogy policy changes,
- final legal interpretation of GDPR/COPPA/LOPDGDD obligations.

---

## Operating Principles

Operational response follows this order:

1. **Child safety first.**
2. **Data protection second.**
3. **Keep safe paths online.**
4. **Protect institutional trust.**
5. **Communicate without exposing child PII.**
6. **Fix root cause and update tests/docs.**

No incident response should expose child data, weaken child safety, bypass consent, bypass PIN, or grant demo sessions real permissions.

---

## Required Playbooks

| Playbook | Trigger | Primary Owner | Severity Default |
|---|---|---|---|
| AI Kill Switch | unsafe output, provider instability, prompt regression | Engineering + Clinical Safety | P0/P1 |
| TTS Degradation | browser/provider audio failure affecting ages 3–7 | Frontend + UX | P1 |
| Supabase/Auth Outage | login, token refresh, OAuth, Magic Link, session instability | Backend/Auth | P0/P1 |
| Parent PIN Failure | PIN setup, verify, status, or offline unlock failure | Backend/Auth | P1 |
| FTUE Failure | splash/language/role/account/consent/PIN/profile flow blocked | Frontend + Auth | P0/P1 |
| GDPR Consent Gate Failure | cloud or IndexedDB consent write fails unexpectedly | Compliance + Engineering | P0 |
| Demo Conversion Incident | demo data promoted incorrectly or conversion ownership check fails | Security + Backend | P0 |
| Duplicate Child Profile Incident | default/duplicate child profile created automatically | Frontend + Data | P1 |
| Database Outage | Supabase/Postgres unavailable, migration failure, RLS failure | Backend/Data | P0/P1 |
| Content Recall | harmful, inaccurate, non-compliant, or localized content defect | Content + Clinical Safety | P0/P1 |
| Data Deletion | parent/institution deletion/anonymization request | Compliance + Support | P1 |
| Tenant Incident | school/district access, roster, class, or report issue | SaaS Ops + Support | P1 |
| Security Incident | suspected data exposure, credential leak, auth bypass, route bypass | Security + Engineering | P0 |
| Deployment Rollback | release breaks FTUE/auth/session/core flow | Engineering | P0/P1 |
| Browser Extension Compatibility | extension blocks FTUE rendering or storage access | Frontend + Support | P2 |

---

## Incident Priorities

### P0 — Critical

Immediate response required.

Examples:

- child data exposure,
- auth bypass,
- route guard bypass,
- public privileged endpoint,
- demo conversion without ownership check,
- unsafe child-facing AI output,
- GDPR consent bypass,
- parent dashboard visible without PIN,
- cross-tenant access leak.

### P1 — High

Same-day response required.

Examples:

- FTUE blocked for new users,
- duplicate child profile creation,
- PIN setup/verify broken,
- teacher or parent dashboard unavailable,
- TTS failure blocking ages 3–7,
- module content defect affecting child experience.

### P2 — Medium

Planned fix required.

Examples:

- demo flow broken but real signup works,
- browser extension compatibility issue,
- noisy console error without user-visible impact,
- non-critical analytics delay.

### P3 — Low

Backlog or polish.

Examples:

- non-blocking UI copy issue,
- internal debug noise,
- minor admin usability issue.

---

## Kill Switch Requirements

Kill switches must exist for:

- AI provider calls,
- AI-generated content visibility,
- AI insights in parent dashboard,
- premium TTS provider,
- individual modules,
- tenant-specific features,
- admin/teacher content authoring,
- experimental adaptive strategies,
- demo conversion,
- Magic Link login if redirect/email delivery is unstable,
- teacher custom content authoring,
- school import/roster sync,
- non-essential analytics.

### Kill Switch Rules

- Kill switches must fail closed for risky features.
- Child-facing safe paths should remain available where possible.
- A kill switch must not bypass consent, PIN, RLS, or role checks.
- A kill switch must be auditable: who changed it, when, and why.

---

## Auth and Login Playbook

### Supported V1 Login Methods

Public cloud login may support:

```text
Google
Email + Password
Magic Link
```

Public login must not show:

```text
Email + PIN
Phone
Direct Sign Up tab outside FTUE
```

### PIN Boundary

PIN is not login.

PIN is a parent-dashboard unlock after a valid Supabase session exists.

Operational checks:

- If public login shows Email + PIN, treat as P1 UI/auth defect.
- If PIN creates or attempts to create Supabase session, treat as P0 security design defect.
- If parent dashboard renders without PIN, treat as P0.
- If PIN setup/status/verify returns 500, treat as P1.
- If PIN env/config is missing in production, treat as P0 until fixed.

---

## FTUE Failure Playbook

FTUE is a critical conversion and safety path.

### Expected Public FTUE

```text
Splash
  → Language selection
  → Role selection
    → I am a kid
    → I am a parent
    → I am a teacher
    → Try first
    → Already signed up?
```

### Expected Real Parent/Kid FTUE

```text
I am a kid
  → parent verification/account
  → GDPR consent
  → parent PIN
  → child profile
  → child session starts

I am a parent
  → account
  → GDPR consent
  → parent PIN
  → child profile
  → parent dashboard
```

### FTUE Failure Response

If fresh user does not reach `/ftue`:

1. Check route guard output.
2. Check localStorage and IndexedDB clear-state behavior.
3. Check browser extension interference.
4. Check FTUEFlow render and hydration state.
5. Check cloud sync queue and auth state.
6. Capture console and network logs.
7. Do not bypass consent or child profile creation to “unstick” the user.

---

## GDPR Consent Gate Playbook

GDPR consent is mandatory.

Consent uses strict dual gate:

```text
Cloud consent record must succeed.
IndexedDB consent record must succeed.
localStorage cache is best effort only.
```

### If Cloud Consent Write Fails

1. Retry up to 3 times.
2. If still failing, block FTUE progression.
3. Show parent-friendly error.
4. Do not collect non-essential data.
5. Record incident if production users are affected.

### If IndexedDB Consent Write Fails

1. Block FTUE progression.
2. Show storage unavailable guidance.
3. Do not proceed with profile/session data collection.

### Consent Change Failure

Consent changes in Parent Dashboard → Settings → Privacy use the same dual gate.

If consent update fails:

- keep previous consent record active,
- show save failure,
- do not partially apply toggles.

---

## Demo Incident Playbook

Demo must never become authority.

### Demo Modes

```text
DemoKid
DemoParent
DemoTeacher
```

### Demo Incident Triggers

- demo state unlocks parent/teacher/admin route,
- demo data promoted without explicit conversion,
- demo conversion endpoint accepts unauthenticated requests,
- demo conversion does not verify ownership,
- demo storage shares keys with real profiles,
- demo creates durable child profile without consent.

### Response

1. Disable demo conversion kill switch if needed.
2. Confirm conversion endpoint requires Supabase JWT.
3. Confirm demo session owner matches authenticated user.
4. Confirm target real profile belongs to authenticated user.
5. Identify affected demo sessions.
6. Do not promote data until consent and ownership are verified.
7. Document what data was promoted and discarded.

---

## Duplicate Child Profile Playbook

Duplicate child profile creation is a P1 data integrity incident.

### Triggers

- multiple child profiles with default name `Child`,
- profile created without explicit parent submit,
- same child duplicated after login/sync/reconciliation,
- local fallback profile synced as real cloud profile.

### Response

1. Freeze automatic profile creation path if needed.
2. Identify whether duplicate was created by:
   - FTUE completion,
   - local fallback,
   - profile reconciliation,
   - cloud hydration,
   - demo conversion.
3. Preserve audit evidence.
4. Do not auto-delete child data without parent/support confirmation.
5. Add regression test before fix is merged.

### Required Regression Test

```text
Given an authenticated parent with one child profile,
When the parent logs in and cloud/local sync runs,
Then no additional default child profile is created.
```

---

## Parent PIN Incident Playbook

### Triggers

- `/api/parent-pin?route=status` returns 500,
- PIN setup fails,
- PIN verify hangs,
- parent dashboard opens without PIN,
- PIN appears as public login method,
- offline PIN cache stores plain PIN.

### Response

1. Verify `PARENT_PIN_PEPPER` is configured.
2. Verify Edge/runtime env access works.
3. Verify server stores bcrypt + pepper only.
4. Verify browser does not store plain PIN.
5. Verify local offline cache uses IndexedDB + bcrypt + local salt only.
6. Verify parent dashboard remains locked if PIN verification fails.

---

## TTS Degradation Playbook

TTS is safety-critical for ages 3–7.

### Rules

- Ages 3–5: required audio should block until complete where designed.
- Ages 5–7: required audio behavior must follow age-band policy.
- If required TTS fails, show a parent-friendly recovery message.
- Do not show child-facing technical errors.

### Response

1. Try browser TTS fallback.
2. Try provider fallback if available.
3. If no audio available and age requires audio, block gameplay safely.
4. Notify parent/teacher with plain-language guidance.
5. Record browser/device/provider details.

---

## Content Recall Playbook

### Trigger

Any content is reported or detected as:

- harmful,
- clinically inappropriate,
- age-ineligible,
- culturally/localization defective,
- legally non-compliant,
- factually wrong,
- not aligned with Bloom/age gates.

### Response

1. Disable affected content/module/question via content kill switch.
2. Preserve evidence.
3. Identify affected age bands, modules, languages, tenants.
4. Notify clinical/UX/content owner.
5. Patch content and add regression tests.
6. Re-enable only after review.

---

## Database / Supabase Outage Playbook

### Trigger

- Supabase Auth unavailable,
- Supabase DB unavailable,
- RLS policies failing,
- migration failure,
- Edge function outage.

### Response

1. Keep safe local child gameplay paths available where possible.
2. Block FTUE steps requiring cloud-first writes if needed.
3. Block GDPR consent progression if dual gate cannot complete.
4. Queue gameplay/session sync if safe.
5. Never bypass RLS or service-role authorization checks.
6. Communicate status to affected parents/teachers/schools without child PII.

---

## Tenant Incident Playbook

### Trigger

- school/tenant sees wrong class, child, report, roster, or teacher,
- tenant-scoped analytics leak,
- school admin treated as global admin,
- tenant override weakens child safety.

### Response

1. Disable affected tenant feature if needed.
2. Verify tenant_id scoping on affected records.
3. Verify role assignment and permission context.
4. Identify affected tenants without exposing child PII.
5. Notify institutional contact with safe summary.
6. Add tenant isolation regression test.

---

## Data Deletion Playbook

### Trigger

Parent or institution requests deletion/anonymization.

### Response

1. Verify requester authority.
2. Identify account, parent profile, child profiles, school/tenant scope.
3. Preserve legally required billing/accounting records where applicable.
4. Delete or anonymize child data according to legal policy.
5. Confirm deletion completion to requester without exposing unnecessary data.
6. Record operational evidence.

---

## Security Incident Playbook

### Trigger

- suspected data exposure,
- credential leak,
- public privileged endpoint,
- route guard bypass,
- demo conversion bypass,
- parent dashboard without PIN,
- cross-tenant access.

### Response

1. Contain: disable endpoint/feature if needed.
2. Revoke/rotate exposed credentials.
3. Identify affected records/users/tenants safely.
4. Preserve logs.
5. Patch vulnerability.
6. Add regression test.
7. Conduct security review.
8. Prepare compliant communications.

---

## Deployment Rollback Playbook

### Trigger

A release breaks:

- FTUE,
- login,
- consent,
- PIN,
- child session start,
- parent dashboard,
- teacher dashboard,
- demo conversion,
- protected routes.

### Response

1. Stop further rollout.
2. Roll back to last known good deployment.
3. Confirm core journeys:
   - fresh user → FTUE,
   - parent login → PIN → dashboard,
   - child session starts,
   - teacher dashboard loads,
   - demo route isolated.
4. Document root cause.
5. Add missing test before redeploy.

---

## Operational Evidence

Every major incident records:

- incident ID,
- timeline,
- severity,
- affected features,
- affected tenants/profiles count where safe,
- child-facing impact,
- data impact,
- consent impact,
- auth/PIN impact,
- mitigation,
- rollback or kill switch used,
- follow-up owner,
- documentation/test updates.

Do not include child PII in incident notes unless legally required and access-controlled.

---

## Communication Rules

- Do not expose child PII.
- Do not expose internal security details.
- Use parent/teacher-friendly language.
- For schools, communicate through approved institutional contact.
- For security incidents, coordinate with legal/compliance before external messaging.

---

## Anti-Patterns

- Debugging in production without rollback.
- Relying on one engineer’s memory for recovery.
- Keeping unsafe content visible while investigating.
- Showing child-facing technical error messages.
- No support path for institutional administrators.
- Treating PIN as login during incident recovery.
- Manually editing child profile data without audit trail.
- Bypassing consent to unblock FTUE.
- Bypassing route guards to test dashboards.
- Using demo metadata as real permissions.

---

## Governance Rules

- Playbooks are tested through tabletop exercises.
- Post-incident actions must update architecture/tests where relevant.
- Safety incidents require cross-functional review.
- Customer communications must avoid exposing child PII.
- Security incidents require security review.
- Auth/PIN changes require protected-route and PIN-gate tests.
- FTUE incidents require fresh-storage regression testing.
- Demo incidents require conversion ownership tests.
- Data incidents require compliance/legal review.
