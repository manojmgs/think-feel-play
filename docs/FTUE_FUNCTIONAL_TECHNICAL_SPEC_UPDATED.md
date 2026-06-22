# FTUE — Functional & Technical Specification

**First-Time User Experience (Onboarding) across all personas**

> **Scope:** PequeMente web app — FTUE, auth entry, consent, PIN setup, child profile creation, teacher onboarding, demo flows, and returning-user routing.  
> **Audience:** Product Owner, Architect, Engineers, QA, AI Agents.  
> **Status:** Target architecture after June 2026 FTUE hardening.  
> **Source areas:** `apps/web/src/pages/FTUE.tsx`, `apps/web/src/components/ftue/**`, auth components/services, storage services, route guards, and architecture docs.

---

## 1. Purpose

The FTUE is the consent-first, cloud-first onboarding path that turns a first-time visitor into one of the following safe operating states:

- an authenticated parent account with a parent-owned child profile,
- an authenticated teacher account with a class setup path,
- an invite-only school administrator setup path,
- an internal system administrator route after login/MFA,
- or an isolated demo session that never grants real authority.

FTUE must be:

- **child-safe** — no child account or child email in V1,
- **consent-first** — GDPR consent before child data collection,
- **cloud-first for identity** — Supabase/auth/cloud is source of truth,
- **offline-tolerant only where legally safe**,
- **i18n-compliant** — selected language must apply to compliance-critical screens,
- **role/view separated** — role is identity truth, view is UI context,
- **demo-isolated** — demo state never becomes real authority without explicit conversion.

---

## 2. Non-Negotiable Principles

### 2.1 Identity Boundaries

```text
Supabase Auth proves identity.
Cloud profile/role proves authority.
ViewContext decides UI mode.
PermissionContext decides allowed actions.
PIN unlocks parent dashboard only after auth.
```

Rules:

- Children never have their own email/account in V1.
- Parent owns child profiles and child data.
- Teacher + Parent dual-role account is V2; V1 uses separate accounts.
- SystemAdmin never enters FTUE.
- SchoolAdmin enters by invite only.
- Demo is not anonymous authority.

---

### 2.2 Compliance Language Rule

Compliance-critical FTUE screens must render in the selected supported language.

Supported languages:

```text
en, es, fr, de, ar, hi
```

Compliance-critical screens include:

- Parent Account / Parent Verification copy,
- GDPR Consent,
- privacy/consent modal,
- analytics / AI insights / marketing consent labels,
- PIN setup explanation,
- child profile data explanation,
- account creation/sign-in copy.

For supported languages, silent English fallback is forbidden for compliance-critical text.

---

### 2.3 Consent Rule

GDPR consent must be captured after parent/teacher account identity exists and before child/class data collection.

Consent storage is strict dual gate:

```text
Cloud consent record must succeed.
IndexedDB consent record must succeed.
localStorage is cache only.
```

If cloud or IndexedDB fails, FTUE must block progression.

---

### 2.4 PIN Rule

PIN is not login.

```text
Login: Google / Email + Password / Magic Link
PIN: parent-dashboard unlock after Supabase auth
```

Public login must never show:

```text
Email + PIN
Phone login
Direct Sign Up tab outside FTUE
```

---

### 2.5 Data Integrity Rule

No real child profile may be created without explicit parent intent.

Forbidden:

```text
name || 'Child'
name: 'Child'
auto-create default child
sync fallback writes Child to Supabase
```

Allowed:

```text
explicit parent-entered child nickname
explicit child age band
explicit child profile submit
```

---

## 3. Personas and Entry Points

| Persona / Intent | Public FTUE? | Account Type | Entry | Landing |
|---|---:|---|---|---|
| Kid intent | Yes | Parent account owns child profile | Public role selection | Child session starts directly |
| Parent intent | Yes | Parent account | Public role selection | Parent dashboard behind PIN |
| Teacher | Yes | Teacher account | Public role selection | Teacher dashboard |
| DemoKid | Yes | Demo session/cloud demo identity | Try first | Demo child session |
| DemoParent | Yes | Demo session/cloud demo identity | Try first | Demo parent dashboard preview |
| DemoTeacher | Yes | Demo session/cloud demo identity | Try first | Demo teacher preview |
| SchoolAdmin | No | Invite-only account | Invite link | School dashboard |
| SystemAdmin | No | Internal account | Login + MFA | Admin console |

---

## 4. Global FTUE Entry Flow

```text
Fresh visitor
  → Splash
  → Language Selection
  → Role / Intent Selection
      → I am a kid
      → I am a parent
      → I am a teacher
      → Try first
      → Already signed up?
```

### Role Selection UX

The role selection screen should be playful and child-friendly, but must be precise:

- “I am a kid” means **a parent/guardian will set up the account and child profile, then the child starts playing**.
- “I am a parent” means **a parent/guardian sets up the account and lands on the parent dashboard**.
- “I am a teacher” starts teacher onboarding.
- “Try first” starts an isolated demo.
- “Already signed up?” opens login.

---

## 5. Parent/Kid FTUE — Target Flow

Kid and Parent share the same parent-owned setup path. The only difference is final landing.

```text
Splash
  → Language
  → Role / Intent
  → Parent Account Step
  → GDPR Consent
  → Parent PIN Setup
  → Child Age Selection
  → Child Profile / Avatar Creation
  → Parent Settings
  → Handoff / Tutorial
  → Complete
  → Landing by entryIntent
```

### Landing

```text
entryIntent = kid
  → start child session directly

entryIntent = parent
  → parent dashboard
  → PIN gate required before dashboard content renders
```

---

## 6. Parent Account Step

The Parent Account Step replaces the older pseudo-auth “Parent Verification” model.

### Supported Account Methods

```text
Continue with Google
Email + Password
Magic Link
```

### Not Supported in V1

```text
Email + PIN login
Phone login
Direct Sign Up tab outside FTUE
Child account/email
```

### Create Account Mode

Fields:

```text
Full name          required
Email              required
Password           required
Confirm password   required
```

Validation:

- missing field errors are inline under the field,
- focus moves to the first invalid field,
- `aria-invalid` and `aria-describedby` must be set,
- toast may be used only for global/network errors.

### Sign-In Mode

Fields:

```text
Email      required
Password   required
```

Validation:

- full name is ignored,
- confirm password is ignored,
- invalid credentials show friendly guidance.

Friendly invalid-credentials message:

```text
This email/password did not work. If this account was created with Google or Magic Link, use that method instead.
```

Available actions:

```text
Continue with Google
Send Magic Link
Forgot Password
```

### Magic Link Mode

Fields:

```text
Email required
```

Redirect:

```typescript
emailRedirectTo = `${window.location.origin}/auth/callback`
```

### Google Mode

Redirect:

```typescript
redirectTo = `${window.location.origin}/auth/callback`
```

No hardcoded localhost or production URL.

---

## 7. Existing Email Handling

When the user enters an existing email in FTUE:

```text
1. Stay in the Parent Account Step.
2. Switch to sign-in mode in-place.
3. Preserve email.
4. Focus password field.
5. Show banner:
   “This email already has an account. Sign in to continue.”
6. Show Google, Email + Password, Magic Link, Forgot Password.
```

Do not:

- hang,
- redirect blindly,
- ask for PIN as login,
- create a duplicate account,
- create child profile before auth and consent.

---

## 8. Forgot Password / Recovery Flow

If Email + Password is supported, password recovery must exist.

### Forgot Password

```text
Email Sign-In mode
  → Forgot Password?
  → use current email if available
  → otherwise focus email field
  → resetPasswordForEmail(email, redirectTo)
```

Redirect:

```typescript
redirectTo = `${window.location.origin}/auth/callback?type=recovery`
```

Success message:

```text
Check your email for a password reset link.
```

### Recovery Callback

```text
/auth/callback?type=recovery
  → exchange/resolve recovery session
  → ResetPasswordPage
  → user enters new password + confirm password
  → updateUser({ password })
  → route based on FTUE completion / role
```

ResetPasswordPage rules:

- password required,
- confirm password required,
- passwords must match,
- friendly error/success messages,
- no raw Supabase error as only UX.

---

## 9. GDPR Consent Step

Consent happens after account auth and before child profile creation.

```text
Parent Account authenticated
  → GDPR Consent
  → Parent PIN
  → Child Profile
```

### Consent Toggles

```text
Essential       ON, required, cannot disable
Analytics       OFF by default
AI Insights     OFF by default
Marketing       OFF by default
```

### Consent Write Policy

```text
Cloud + IndexedDB dual gate
localStorage cache best effort
```

Failure policy:

```text
Cloud failure → retry up to 3x → block
IndexedDB failure → block
localStorage failure → continue
```

### Consent Language

Consent must render in selected supported language:

```text
en, es, fr, de, ar, hi
```

Silent English fallback is forbidden for supported languages.

---

## 10. Parent PIN Setup

PIN setup occurs after consent and before child profile creation.

```text
GDPR Consent
  → Parent PIN Setup
  → Child Profile
```

PIN rules:

- PIN is not login.
- PIN does not create Supabase session.
- Plain PIN is never stored.
- Cloud stores bcrypt + pepper.
- IndexedDB may store bcrypt + local salt for offline unlock.
- Parent dashboard requires PIN gate after auth.
- PIN unlock is session-only; refresh requires PIN again.

---

## 11. Child Profile Step

Child profile creation is explicit.

Required:

```text
Child nickname
Age / age band
Preferred language
```

Optional:

```text
Avatar / character
```

Forbidden:

```text
child email
default cloud child named “Child”
auto-created child during login/sync
demo profile promoted without conversion
```

If parent has zero child profiles after login or FTUE re-entry:

```text
route to child profile step
```

Do not show blank dashboard and do not auto-create child.

---

## 12. Parent Settings Step

Parent settings may collect non-sensitive defaults:

```text
screen time limit
age-appropriate content only
competitive mode allowed?
social features allowed?
```

This step should be skippable if product requires low-friction FTUE, but any skipped setting must default to child-safe values.

---

## 13. Handoff / Tutorial Step

The final parent/kid FTUE step prepares the device handoff.

For kid intent:

```text
“Time to play” / handoff message
  → child session starts directly
```

For parent intent:

```text
setup complete
  → parent dashboard
  → PIN gate before dashboard content
```

---

## 14. Teacher FTUE — Target Flow

```text
Splash
  → Language
  → Role: Teacher
  → Teacher Account Step
      - Google
      - Email + Password
      - Magic Link
  → GDPR Consent
  → Teacher Path Select
      - Independent
      - Part of a school
  → Teacher Setup
  → School Code if school path
  → Teacher Heatmap Wow
  → Complete
  → Teacher Dashboard
```

Teacher setup fields:

```text
Teacher name
Teacher email/account
Institution name optional for independent path
Class name
Age/grade range
Initial module setup
```

Rules:

- teacher does not own child identity,
- teacher access is class/tenant scoped,
- teacher custom content must pass compliance validation,
- teacher + parent dual role is V2.

---

## 15. SchoolAdmin FTUE

SchoolAdmin does not appear in public FTUE.

```text
Invite link
  → School Account Setup
  → Institutional terms / consent
  → School details
  → Invite first teacher
  → School dashboard
```

Rules:

- invite-only,
- tenant-scoped,
- no global admin authority,
- school admin cannot weaken child safety gates.

---

## 16. SystemAdmin Flow

SystemAdmin has no FTUE.

```text
Login
  → MFA
  → Admin console
```

Rules:

- internal account only,
- MFA required,
- no public self-selection,
- no FTUE.

---

## 17. Demo FTUE

Demo is isolated from real account data and real permissions.

```text
Try first
  → Demo selector
      → Kid demo
      → Parent demo
      → Teacher demo
```

### DemoKid

```text
Demo selector
  → demo personalization
  → regulation anchor
  → 3-question session
  → insight preview
  → conversion CTA
```

### DemoParent

```text
Demo selector
  → synthetic dashboard preview
  → conversion CTA
```

### DemoTeacher

```text
Demo selector
  → synthetic class heatmap
  → conversion CTA
```

Demo rules:

- no real `ftue_completed`,
- no real child profile,
- no parent/teacher/admin permissions,
- no real analytics claims,
- conversion requires auth + ownership + consent.

---

## 18. Step Catalogue

| Step | Component / Responsibility | Personas | Status |
|---|---|---|---|
| `splash` | `SplashScreen` | all public | active |
| `language` | `LanguageSelection` | all public | active |
| `role` | `RoleSelection` | all public | active |
| `parent-account` | Parent account/auth step | kid, parent | target/current functional role |
| `privacy-policy` | Privacy policy review | kid, parent | active / may be folded with consent UX |
| `consent` | GDPR consent | kid, parent, teacher | required |
| `parent-pin` | Parent PIN setup | kid, parent | required |
| `age` | Child age band | kid, parent | required |
| `avatar` | Child nickname/avatar | kid, parent | required nickname |
| `parent-setup` | Parent settings | kid, parent | safe defaults |
| `tutorial` | Handoff / completion | kid, parent | required |
| `teacher-account` | Teacher account/auth step | teacher | target |
| `teacher-path-select` | independent/school | teacher | active |
| `teacher-setup` | class details | teacher | active |
| `school-code` | join school | teacher school path | active |
| `teacher-heatmap-wow` | teacher wow moment | teacher | active |
| `demo-selector` | demo role select | demo | active / needs handler validation |
| `complete` | terminal completion | all real/demo branches | active |

---

## 19. FTUE State Model

Core state should include:

```typescript
interface FTUEState {
  currentStep: FTUEStep;
  role: 'kid' | 'parent' | 'teacher' | null;
  entryIntent?: 'kid' | 'parent' | null;
  isDemoFlow?: boolean;

  // account/auth
  parentName?: string | null;
  parentEmail?: string | null;
  teacherName?: string | null;
  teacherEmail?: string | null;
  accountAuthMethod?: 'google' | 'emailPassword' | 'magicLink' | null;
  authCompleted?: boolean;

  // consent
  consentSettings?: ConsentSettings | null;
  consentVersion?: string | null;
  consentLocale?: string | null;

  // child profile
  age?: number;
  ageGroup?: AgeGroup;
  avatar?: AvatarConfig | null;

  // parent settings
  parentSettings?: ParentSettings | null;
  parentPinSet?: boolean;

  // teacher
  teacherPath?: 'independent' | 'school' | null;
  teacherInstitutionName?: string | null;
  teacherClassName?: string | null;
  schoolCode?: string | null;

  // progress
  tutorialCompleted?: boolean;
  language: string;
}
```

Important distinction:

```text
role / entryIntent = onboarding path
Supabase session = identity truth
cloud profile role = authorization truth
active_view_context = UI preference only
```

---

## 20. Persistence and Storage Policy

### FTUE Draft / Status

```text
Cloud → IndexedDB → localStorage cache
```

Cloud is source of truth.

### GDPR Consent

```text
Cloud + IndexedDB dual gate
localStorage cache only
```

### Gameplay / Session

```text
localStorage → IndexedDB → SyncQueue → Cloud
```

### PIN

```text
Cloud bcrypt+pepper
IndexedDB bcrypt+local salt for offline unlock
```

### Email

```text
Cloud only
```

No child email in V1.

---

## 21. Entry Guards and Redirect Policy

### Fresh User

```text
/ → ftueRequired true → /ftue
```

### Authenticated Parent With Children

```text
login → role parent → PIN gate → parent dashboard
```

### Authenticated Parent With Zero Children

```text
login → role parent → route to child profile FTUE step
```

Do not create default child.

### Authenticated Teacher With Classes

```text
login → teacher dashboard
```

### Authenticated Teacher With Zero Classes

```text
login → teacher class setup
```

### SystemAdmin

```text
login → MFA → admin
```

### Demo

```text
demo session → demo route only
```

---

## 22. Protected Route Rules

| Route | Guard |
|---|---|
| `/parent` | Supabase auth + parent role + PIN gate |
| `/parent/child/:id/session` | parent role + owns child |
| `/teacher` | teacher role |
| `/school` | schoolAdmin role |
| `/admin` | systemAdmin role + MFA |
| `/demo/*` | demo session only |
| `/ftue` | incomplete or re-entry FTUE state |
| `/auth/callback` | auth callback exchange/recovery handling |
| `/reset-password` | recovery session required |

---

## 23. i18n Contract

Supported languages:

```text
en, es, fr, de, ar, hi
```

Compliance-critical FTUE copy must exist for all supported languages.

Arabic must support RTL layout/direction where app language registry supports it.

Tests required:

- selected Hindi does not show English parent account/compliance title,
- selected Spanish/French/German/Arabic do not show English compliance title,
- missing compliance key for supported language fails loudly,
- phone field absent,
- no Email + PIN,
- no Phone login.

---

## 24. Auth Redirect Contract

No hardcoded localhost.

Use:

```typescript
const callbackUrl = `${window.location.origin}/auth/callback`;
```

For Magic Link:

```typescript
emailRedirectTo: callbackUrl
```

For Google/OAuth:

```typescript
redirectTo: callbackUrl
```

For password recovery:

```typescript
redirectTo: `${window.location.origin}/auth/callback?type=recovery`
```

Supabase Dashboard must allow local, preview, and production callback URLs.

---

## 25. Testing Contract

### Required Focused Tests

#### FTUE Account Step

- Google visible,
- Email + Password visible,
- Magic Link visible,
- Email + PIN absent,
- Phone absent,
- no direct signup tab outside FTUE,
- existing email switches to sign-in mode,
- missing full name inline error + focus,
- password/confirm validation in create mode,
- sign-in ignores full name/confirm,
- invalid credentials friendly guidance,
- forgot password visible and works.

#### i18n Compliance

- en/es/fr/de/ar/hi compliance copy exists,
- no silent English fallback,
- Arabic RTL behavior if supported.

#### Consent

- cloud failure blocks,
- IndexedDB failure blocks,
- localStorage failure does not block.

#### PIN

- parent dashboard does not render before PIN unlock,
- wrong PIN does not unlock,
- refresh requires PIN again.

#### Child Profile

- blank child name blocked,
- no default `Child` cloud write,
- sync layer skips unnamed profile,
- existing parent with one child does not create duplicates.

#### Demo

- demo does not set real `ftue_completed`,
- demo does not create real child profile,
- demo conversion requires auth + ownership.

---

## 26. Manual QA Contract

For every release touching FTUE:

```text
1. Clear localStorage/sessionStorage/IndexedDB.
2. Start from /.
3. Test each supported language for compliance screens.
4. Test parent create account with email/password.
5. Test existing email sign-in.
6. Test Magic Link redirect origin.
7. Test forgot password/recovery.
8. Test GDPR consent dual gate if possible.
9. Test PIN setup/unlock/refresh.
10. Test child profile explicit name.
11. Verify Supabase child_profiles count before/after.
12. Test kid intent landing in child session.
13. Test parent intent landing in parent dashboard behind PIN.
14. Test teacher flow.
15. Test demo flows remain isolated.
```

---

## 27. Known Implementation Notes / Gaps

As of June 2026:

```text
✅ Compliance-critical FTUE i18n completed for en/es/fr/de/ar/hi
✅ Parent account step implemented with Google / Email+Password / Magic Link
✅ Duplicate default Child profile cloud-write risk closed
✅ Parent dashboard PIN gate fixed
✅ Demo conversion endpoint secured
✅ Persona routes guarded
```

Remaining / next:

```text
1. Existing-email UX polish and forgot-password manual QA
2. Demo flow handler repair/validation
3. active_role → active_view_context cleanup
4. Teacher account step parity with parent account step
5. Full persona E2E automation
6. Optional future rename: ParentVerification.tsx → ParentAccountStep.tsx
```

---

## 28. Anti-Patterns

Forbidden:

- child email/account in V1,
- Email + PIN public login,
- Phone field without SMS implementation,
- direct signup tab outside FTUE,
- default `Child` cloud write,
- English fallback on compliance text,
- parent dashboard without PIN,
- demo metadata granting real permission,
- role stored as `active_role`,
- hardcoded auth callback URLs,
- consent progression without cloud + IndexedDB success.

---

## 29. Governance Rules

- FTUE changes require fresh-user QA.
- Compliance-copy changes require all supported language tests.
- Auth changes require redirect + recovery tests.
- PIN changes require security review.
- Child-profile changes require duplicate-profile regression tests.
- Demo conversion changes require ownership/security tests.
- Storage changes must reference Storage Policy.
- Identity/routing changes must reference Domain #10 FTUE and Identity.
