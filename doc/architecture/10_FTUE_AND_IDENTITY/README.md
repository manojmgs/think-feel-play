# 10 — FTUE and Identity

> **Canonical FTUE package:** [`doc/ftue/`](../../ftue/README.md) (merged FTUE reference + [`TODO.md`](../../ftue/TODO.md) + auth/session companions). This domain README owns the architectural contract; the package owns the runtime reference and backlog.

## Purpose

This domain defines onboarding, authentication, identity boundaries, view context, session context, permission boundaries, demo isolation, and FTUE routing.

Its highest priority is preventing:

- privilege confusion,
- role mutation,
- child identity leakage,
- demo-state leakage into real accounts,
- parent-dashboard exposure without PIN,
- and accidental conversion of demo users into real authority.

---

## Auth Provider — Supabase

Authentication is fully driven by **Supabase Auth** using `@supabase/supabase-js`.

| Contract | Location | Binding since |
|---|---|---|
| `AuthContextType` | `apps/web/src/contexts/AuthCore.ts` | May 2026 |
| `supabaseUser: User \| null` | Supabase `User` type | May 2026 |
| `session: Session \| null` | Supabase `Session` type | May 2026 |
| Auth lifecycle | `useAuthSessionLifecycle.ts` → `supabase.auth.onAuthStateChange` | May 2026 |
| Logout | `authActionService.ts` → `supabase.auth.signOut()` | May 2026 |

`firebaseUser` is deprecated and removed from `AuthContextType`.

Use:

```text
supabaseUser → raw Supabase identity
user         → app-level user profile / role metadata
session      → Supabase session and access token
```

---

## Supported User / Session Types

PequeMente V1 supports only two session types:

| Type | Meaning | Cloud Identity | Notes |
|---|---|---:|---|
| **Authenticated** | Real Supabase account | Yes | Parent, Teacher, SchoolAdmin, SystemAdmin |
| **Demo** | Demo session with email/cloud demo identity | Yes | DemoKid, DemoParent, DemoTeacher |

### Rules

- No anonymous durable users in V1.
- Demo is not anonymous authority.
- Demo state must never grant real permissions.
- Demo conversion must be explicit, consent-aware, authenticated, and ownership-checked.
- Children never authenticate directly in V1.

---

## Child Account Policy

Children do **not** have their own email/account in V1.

A child profile is always owned by a parent account.

### Rules

- No child email field.
- No child login.
- No standalone child Supabase account.
- No child-owned billing.
- No child-owned consent flow.
- Parent owns the child profile and child data.
- Parent consents on behalf of the child.
- Ages 15+ may get a **privacy visibility toggle**, but this is not an account.

### Age-band implications

PequeMente supports multiple child age bands, but account ownership remains the same for all age bands:

| Age Band | Account Ownership | Notes |
|---|---|---|
| 3–5 | Parent-owned child profile | No independent login |
| 5–7 | Parent-owned child profile | No independent login |
| 8–10 | Parent-owned child profile | No independent login |
| 11–13 | Parent-owned child profile | No independent login |
| 14–17 | Parent-owned child profile | Teen privacy controls may apply |

Teen-owned accounts are V2.

---

## Login vs PIN Boundary

Supabase Auth is used for cloud login.

Parent PIN is **not** login.

### Public login methods

V1 may support:

```text
Google
Email + Password
Magic Link
```

V1 does **not** support:

```text
Email + PIN as login
Phone login
Direct signup tab outside FTUE
```

### PIN purpose

PIN is a parent-dashboard unlock after Supabase authentication.

```text
Supabase Auth proves identity.
Parent PIN protects parent dashboard access on shared devices.
```

Parent PIN is required for:

- parent dashboard access from a child-used device,
- settings,
- billing,
- AI insights,
- deleting child profiles,
- exporting child data.

PIN must not create a Supabase session.

---

## Immutable Identity Architecture

Identity must be separated into four contexts:

| Context | Meaning | Examples |
|---|---|---|
| **Identity** | Who the actor/profile is | accountId, parentId, teacherId, childId, guardianId |
| **ViewContext** | Which interface is being shown | child session, parent dashboard, teacher dashboard, admin console, demo |
| **SessionContext** | What is happening now | moduleId, sessionId, ageBand, activeSetId, offline status |
| **PermissionContext** | What actions are allowed | canEditProfile, canViewReports, canApproveContent, canAccessBilling |

### Key rule

```text
Identity is not view.
View is not permission.
Permission is not route path.
```

A parent viewing a child session does not become the child.

A child session running on a parent-owned device does not grant parent permissions.

A teacher viewing a class does not own the child identity.

---

## View Context Rule

The device may remember the last UI context, but it must not remember the user's role as authority.

### Allowed

```text
localStorage: pequemente_active_view_context = "child-session"
localStorage: pequemente_active_view_context = "parent-dashboard"
```

### Forbidden

```text
localStorage: active_role = "parent"
localStorage: active_role = "teacher"
localStorage: active_role = "systemAdmin"
```

Role is cloud truth only.

Before rendering protected screens:

```text
1. Check Supabase session
2. Check cloud role/profile
3. Check permission context
4. Apply PIN gate if parent dashboard
5. Render protected view
```

---

## Why Role Mutation Is Dangerous

Role mutation creates privilege confusion.

If `user.role` changes from child to parent to show a dashboard, the system loses the difference between identity and view.

That causes:

- child profiles accidentally receiving parent permissions,
- demo sessions converting into real authority,
- analytics associated with the wrong actor,
- audit logs becoming unreliable,
- school/tenant access leaking across boundaries,
- parent dashboard appearing without PIN,
- route guards trusting mutable client state.

### Anti-pattern

```typescript
user.role = 'parent';
```

### Correct model

```text
identity.role = cloud-derived role
viewContext = current UI mode
permissionContext = computed allowed actions
```

---

## FTUE Entry Points

Public FTUE starts with:

```text
Splash
  → Language selection
  → Role selection
```

Role selection shows:

```text
I am a kid
I am a parent
I am a teacher
Try first
Already signed up?
```

### Kid and Parent share the same real FTUE

The kid and parent real FTUE path is shared:

```text
email/account
  → GDPR consent
  → parent PIN
  → child profile creation
```

The only difference is final landing:

| Entry Intent | Final Landing |
|---|---|
| `kid` | child session starts directly |
| `parent` | parent dashboard |

### Teacher FTUE

Teacher has a separate FTUE path:

```text
account
  → consent
  → teacher onboarding
  → class setup
  → teacher dashboard
```

### SchoolAdmin

SchoolAdmin is invite-only.

SchoolAdmin does not appear on public role selection.

```text
invite link
  → school FTUE
  → school dashboard
```

### SystemAdmin

SystemAdmin has no FTUE.

```text
login
  → MFA
  → admin console
```

---

## FTUE Responsibilities

FTUE must:

- capture minimal required onboarding state,
- distinguish child profile creation from parent account identity,
- persist progress safely through interruptions,
- support demo without real privilege,
- route by view context and permission context,
- avoid direct storage coupling in UI components,
- preserve entry intent (`kid` vs `parent`),
- never create child accounts,
- never use demo metadata as real permission,
- never show parent dashboard without PIN.

---

## FTUE Persistence Rules

FTUE is cloud-first for authenticated and demo users.

```text
FTUE write order:
  Cloud → IndexedDB → localStorage
```

### FTUE status

Cloud is authoritative.

IndexedDB is durable local cache.

localStorage is synchronous route/cache hint only.

### FTUE draft

FTUE draft is multi-step and resumable.

A draft may contain:

```typescript
interface FtueDraft {
  persona: 'kid' | 'parent' | 'teacher' | 'school';
  entryIntent?: 'kid' | 'parent';
  currentStep: string;
  completedSteps: string[];
  stepData: Record<string, unknown>;
  startedAt: string;
  lastUpdatedAt: string;
  version: string;
}
```

### FTUE completion

On completion:

```text
1. Write completion to cloud
2. Cache completion in IndexedDB
3. Cache completion hint in localStorage
4. Clear FTUE draft
5. Route by entryIntent/persona
```

---

## Demo Mode Identity Boundary

Demo mode is isolated from real identity.

Demo modes:

```text
DemoKid
DemoParent
DemoTeacher
```

Demo storage namespaces:

```text
demo:kid
demo:parent
demo:teacher
```

### Demo rules

- Demo profile IDs must not collide with real profile IDs.
- Demo sessions must not call privileged endpoints.
- Demo data must not become durable child records without explicit conversion.
- Demo conversion must authenticate the user.
- Demo conversion must verify demo ownership.
- Demo conversion must document promoted data and discarded data.
- Demo conversion must be consent-aware.

---

## Demo Conversion Security

Demo conversion must follow:

```text
Authenticate → Authorize → Convert
```

Required checks:

```text
1. Supabase JWT is valid
2. Authenticated user owns the demo session
3. Target real profile belongs to authenticated user
4. Conversion is explicit
5. Consent has been captured where required
```

A public conversion endpoint is forbidden.

---

## Parent Dashboard Boundary

Parent dashboard is protected by both:

```text
Supabase session + parent role
PIN gate
```

A parent dashboard route must not render until:

```text
1. User is authenticated
2. Cloud role/profile says parent
3. User has permission to view child profile(s)
4. PIN gate is satisfied
```

If a parent has no child profiles:

```text
route to FTUE child-profile step
```

Do not show a blank parent dashboard.

---

## Routing Rules

Route decisions must use centralized route constants.

Protected routes must not infer permissions from path alone.

### Examples

| Route | Required |
|---|---|
| `/parent` | authenticated parent + PIN |
| `/parent/child/:id/session` | authenticated parent owns child |
| `/teacher` | authenticated teacher |
| `/school` | authenticated schoolAdmin |
| `/admin` | authenticated systemAdmin + MFA |
| `/demo/*` | demo session only |
| `/ftue` | incomplete FTUE / fresh entry |

---

## Dependency Rules

- FTUE state uses central storage keys/constants.
- Persistence uses `IStoragePort` or a dedicated service/helper.
- Route decisions use centralized route constants.
- Permission decisions are not encoded as scattered UI checks.
- Demo conversion uses API-side auth and ownership checks.
- PIN verification is separate from Supabase login.
- Auth UI must not expose unsupported methods.

---

## Auth UI Rules

Public login may show:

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

Signup happens through FTUE.

PIN appears only as:

```text
Unlock Parent Dashboard
```

not:

```text
Sign in with PIN
```

---

## Anti-Patterns

- `role = 'parent'` to render parent dashboard.
- Direct `localStorage` inside FTUE components.
- Demo data sharing keys with real child profiles.
- Treating anonymous session ID as durable identity.
- Inferring permissions from route path alone.
- Storing `active_role` in localStorage.
- Using PIN as public login.
- Showing Email + PIN in login modal.
- Creating child profile automatically with default name.
- Auto-selecting a child profile without parent intent.
- Demo metadata granting real parent/teacher permissions.
- Parent dashboard rendering before PIN gate.

---

## Governance Rules

- Identity model changes require an ADR.
- Role/view/session/permission boundaries require tests.
- Demo-to-account conversion must document what data is promoted and discarded.
- Any privilege-affecting change requires security review.
- Any route guard change requires protected-route tests.
- Any PIN/auth change requires security review.
- Any child-profile creation change requires duplicate-profile regression tests.
- Any demo conversion change requires ownership tests.
- Any FTUE storage change must reference the Storage Policy.

---

## Current Known Gaps — June 2026

The following implementation gaps are known and must be resolved before production hardening:

1. Anonymous role still exists in parts of the code and must be removed or isolated.
2. Role mutation still exists and must be replaced by ViewContext/PermissionContext.
3. Duplicate default child profile creation must be fixed.
4. Demo role selector handlers are broken and must be repaired.
5. FTUE has competing persistence stacks and must be consolidated.
6. Parent PIN local offline verification is not fully aligned with the locked PIN policy.
7. Some localStorage keys still use `active_role` or unprefixed names.
