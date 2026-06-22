# 03 — Frontend Engineering

## Purpose

Frontend architecture protects the child experience from accidental complexity. React components render state; they do not own pedagogy, identity, compliance, analytics, auth authority, PIN policy, or storage policy.

The frontend must make PequeMente feel safe, calm, playful, age-appropriate, and reliable across:

- child sessions,
- parent dashboard,
- teacher dashboard,
- demo flows,
- FTUE,
- school/admin surfaces,
- offline/degraded states,
- and PWA/mobile/tablet usage.

Frontend code is a presentation and orchestration layer. It must delegate domain decisions to services, hooks, ports, and domain modules.

---

## Ownership Boundaries

**Owns:**

- rendering,
- interaction orchestration,
- accessibility states,
- age-adaptive presentation,
- TTS trigger surfaces,
- route-level composition,
- loading/error/empty states,
- module shell integration,
- responsive/mobile/PWA behavior,
- child-safe UI copy surfaces,
- parent/teacher/admin UI composition.

**Does not own:**

- adaptive learning decisions,
- content validation,
- direct persistence policy,
- permission decisions,
- role authority,
- AI safety authority,
- analytics interpretation,
- GDPR consent policy,
- PIN security policy,
- demo conversion authority,
- tenant access authority.

---

## Thin UI Philosophy

A component may:

- render localized content,
- call hooks/services through ports,
- handle ephemeral UI state,
- expose accessible interactions,
- trigger TTS according to age rules,
- show loading/error/empty states,
- route to the next view when a domain service returns a decision.

A component may not:

- decide learning progression,
- directly call `localStorage` for domain persistence,
- compare raw roles or personas scattered inline,
- evaluate AI output safety,
- calculate mastery or cognitive profile updates,
- decide GDPR consent validity,
- decide route permissions,
- treat PIN as login,
- create child profiles automatically without explicit parent action,
- use demo metadata as real authority.

---

## Architecture Rules

1. **No business logic in JSX.**
2. **Components should stay under 150 lines** unless they are pure layout shells.
3. **Complex hooks must delegate** persistence, transformation, and policy decisions to services/helpers.
4. **Age-adaptive rendering must use central age-band helpers.**
5. **Module UI strings live in module `i18n/`; app shell strings live in app locales.**
6. **Direct browser APIs require adapters** where domain state is involved.
7. **Animation must support reduced motion and age-specific pacing.**
8. **Route-level components compose guards, providers, shells, and pages.** They do not own permission logic.
9. **Auth UI must show only supported auth methods.**
10. **FTUE UI must preserve entry intent** (`kid`, `parent`, `teacher`, demo type) and delegate persistence to FTUE services.
11. **Demo UI must never call privileged real-account operations directly.**
12. **Parent dashboard UI must never render before PIN gate succeeds.**

---

## Clean Frontend Layering

Frontend code should follow this responsibility split:

```text
Page / Route Component
  → composes guards, layout, providers, and feature shell

Feature Shell
  → orchestrates feature-level hooks and renders screens

Screen Component
  → renders UI for one step/state

Hook
  → coordinates UI state and calls services/use cases

Service / Use Case
  → owns business process, persistence, API calls, validation

Adapter / Port
  → owns browser/API implementation details
```

### Rule

```text
React components render decisions.
Services/use cases make decisions.
```

---

## Auth Context Reference — Supabase Only

| What you need | Get it from |
|---|---|
| App user profile | `useAuth().user` (`UserProfile`) |
| Supabase User object | `useAuth().supabaseUser` (`User \| null`) |
| JWT / access token | `useAuth().session?.access_token` |
| Is logged in | `useAuth().isAuthenticated` |
| Sign out | `useAuth().logout()` |

`firebaseUser` is removed as of May 2026. All auth is via Supabase.

Use:

```text
supabaseUser → raw Supabase identity
user         → app-level profile/role metadata
session      → Supabase session/JWT
```

See `doc/FRONTEND_BACKEND_COMMUNICATION.md` for the complete auth flow.

---

## Auth UI Rules

Public login may show only supported cloud login methods:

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

Correct frontend language:

```text
Unlock Parent Dashboard
Enter your parent PIN
```

Forbidden frontend language:

```text
Sign in with PIN
Email + PIN login
```

### Signup Boundary

Signup happens through FTUE.

The generic login modal must not expose a direct Sign Up tab unless a product ADR explicitly changes this.

---

## Identity, View, Session, and Permission Boundaries

Frontend must respect the four-context identity model:

| Context | Frontend Responsibility |
|---|---|
| Identity | Read from auth/profile services; never mutate role locally |
| ViewContext | Render the selected UI mode/screen |
| SessionContext | Render current module/session/age-band state |
| PermissionContext | Ask guards/services what actions are allowed |

### Rules

- Do not store `active_role` in localStorage.
- Store `active_view_context` only as a device UI preference.
- Do not infer permissions from route path alone.
- Do not use demo metadata as real account permission.
- Do not mutate `user.role` to show a different screen.

### Correct pattern

```typescript
const canOpenParentDashboard = usePermission('parent.dashboard.view');
```

### Anti-pattern

```typescript
if (user.role === 'parent') {
  return <ParentDashboard />;
}
```

Route guards and permission services should own that decision.

---

## FTUE Frontend Rules

FTUE UI must support:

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

### Kid and Parent Real FTUE

`kid` and `parent` share the same parent-owned FTUE path:

```text
account/email
  → GDPR consent
  → parent PIN
  → child profile
```

The frontend must preserve `entryIntent`:

| Entry Intent | Final Landing |
|---|---|
| `kid` | child session starts directly |
| `parent` | parent dashboard |

### FTUE UI Must Not

- create child profile automatically with default name,
- skip consent,
- skip PIN setup where required,
- write domain state directly to localStorage,
- show parent dashboard before PIN gate,
- render a blank screen while hydration is pending.

Use explicit loading states such as `HydrationLoadingCard` or an age-appropriate splash.

---

## Demo Frontend Rules

Demo UI must be isolated from real account UI.

Demo modes:

```text
DemoKid
DemoParent
DemoTeacher
```

Demo frontend must:

- preserve demo namespace,
- never unlock real parent/teacher/admin features,
- never call privileged endpoints directly,
- clearly label synthetic/demo content,
- route demo conversion through authenticated and ownership-checked API flow,
- avoid storing demo email locally.

If demo buttons use a shared role selector component, handlers must be passed explicitly per mode:

```text
Real role selector → real FTUE handlers
Demo selector      → demo start handlers
```

A shared component must not default to completion handlers.

---

## Storage Access Rules

Frontend components must not directly own domain persistence.

### Allowed in components

- ephemeral UI state,
- form state before submit,
- animation state,
- focus state,
- local expanded/collapsed UI state.

### Not allowed in components

- FTUE completion persistence,
- consent persistence,
- child profile persistence,
- gameplay/session persistence,
- PIN persistence,
- role/permission persistence.

Use:

```text
hooks → services/use cases → storage ports/adapters
```

Direct browser APIs require adapters where domain state is involved.

---

## Accessibility-First Rendering

Every interactive child-facing element must define:

- visible focus,
- keyboard affordance where age-appropriate,
- screen-reader label,
- disabled/loading state,
- touch target size by age band,
- reduced-motion behavior,
- non-color-only feedback.

### Minimum Touch Target Guidance

| Age Band | Target Guidance |
|---|---|
| 3–5 | very large, visual-first targets |
| 5–7 | large targets with icon + audio/visual support |
| 8–10 | large touch-friendly controls |
| 11–13 | standard accessible controls |
| 14–17 | standard accessible controls |

---

## Age-Adaptive Rendering

| Age Band | Rendering Constraint |
|---|---|
| 3–5 | maximum 2–3 choices, no free text input, large visuals, mandatory TTS where required |
| 5–7 | maximum 3–4 choices, concrete visuals, TTS after visual pause where required |
| 8–10 | text visible, TTS on demand, strategy choices can appear |
| 11–13 | self-analysis permitted, no public comparison |
| 14–17 | meta-cognition and portfolio views permitted, privacy-aware presentation |

### Rules

- Never expose CREATE-level content UI to children under age band 14–17.
- Never use public comparison.
- Never use shame language.
- Never rely on color alone.
- For ages 3–7, TTS/audio failures must degrade safely according to the Operations Playbook.

---

## Child-Facing Feedback Rules

Forbidden strings in child-facing feedback:

```text
wrong
incorrect
game over
you failed
bad choice
```

Allowed pattern:

```text
choice → consequence → strategy
```

Examples:

```text
“That choice changes how the other person might feel.”
“Let’s look at another way.”
“This is a tricky one.”
```

Feedback must never label child identity.

---

## Loading, Empty, and Error States

Frontend must never leave child/parent/teacher users on a blank screen.

### Required states

- loading/hydration state,
- empty state,
- permission denied state,
- offline/degraded state,
- recoverable error state.

### Rules

- Child-facing errors must be warm and non-technical.
- Parent/teacher errors may include more practical detail but no stack traces.
- Admin errors may include diagnostic IDs but not child PII.
- FTUE hydration should use playful splash/loading copy, not a raw spinner-only blank page.

---

## Route-Level Composition Rules

Routes should compose:

```text
Auth guard
  → Role/permission guard
  → PIN gate if parent dashboard
  → Layout shell
  → Feature page
```

Routes must not:

- render protected screens before guards resolve,
- infer permission from URL only,
- skip PIN for parent dashboard,
- show admin/teacher screens to demo users,
- auto-select a child profile without parent intent.

---

## TTS Trigger Surface Rules

Frontend owns TTS trigger surfaces, not pedagogy decisions.

### Rules

- Age-band helpers determine whether TTS auto-plays, delays, or is tap-to-hear.
- Components trigger TTS through a TTS service/port.
- Components must support reduced motion and audio failure states.
- For required audio in younger age bands, failure must follow the TTS Degradation Playbook.

---

## Localization Rules

- No inline language branching like `lang === 'hi' ? ... : ...` in components.
- Module UI strings live in module `i18n/`.
- App shell strings live in app locale files.
- Child-facing strings must be reviewed for age tone.
- Parent/teacher/admin strings must use practical, non-alarming language.

---

## AI Output Rendering Rules

AI-generated text may render only when:

- AI feature consent allows it,
- safety metadata exists,
- output is marked safe for the target audience,
- fallback copy exists if AI is disabled or unsafe,
- teen privacy visibility rules are respected.

Frontend must not render raw AI output without safety/filter metadata.

---

## Animation and Motion Rules

Animation must:

- support `prefers-reduced-motion`,
- avoid overstimulation for younger children,
- respect age-specific pacing,
- avoid punitive/regression animation,
- never block critical recovery controls.

Character/world visuals may grow or pause; they must not visually regress when a child struggles.

---

## PWA and Mobile Rules

Frontend must support PWA/mobile-first behavior:

- responsive layouts,
- tablet handoff flows,
- large tap targets,
- offline/degraded messaging,
- safe resume behavior,
- no horizontal overflow on core child/FTUE screens,
- browser extension/storage restriction resilience where practical.

Browser extension issues are not always product blockers, but FTUE must degrade gracefully and should not silently render only a blank page.

---

## Component Size and Complexity Rules

### Component size

- Components should stay under 150 lines.
- Pure layout shells may exceed this only if they contain no business logic.

### Hooks

- Hooks may orchestrate UI state and call services.
- Hooks must not become mixed storage/auth/business-policy modules.
- Complex hooks should split into smaller hooks or services.

### Complexity

- Prefer early returns over nested branching.
- Avoid raw role/persona comparisons scattered across UI.
- Avoid duplicated loading/error branches.
- Avoid multi-responsibility components.

---

## Anti-Patterns

- `lang === 'hi' ? ... : ...` in components.
- `role === 'parent'` raw comparisons in UI.
- Direct `localStorage` inside FTUE/domain components.
- Feedback strings such as “wrong”, “incorrect”, “game over”.
- AI-generated text rendered without safety-filter metadata.
- Email + PIN rendered as login.
- Parent dashboard rendered without PIN gate.
- Demo metadata used as real permission.
- Child profile created automatically with name `Child`.
- Blank screen while FTUE/auth/profile state hydrates.
- Direct API/service-role decisions from JSX.
- Hardcoded auth redirect URLs such as localhost in components.

---

## Governance Rules

- New shared components require accessibility review.
- Child-facing screens require age-band review.
- New animation patterns require reduced-motion behavior.
- Localization changes must pass module and app-level ownership boundaries.
- Auth UI changes require auth architecture review.
- PIN UI changes require security review.
- FTUE UI changes require fresh-user and returning-user QA.
- Demo UI changes require demo isolation QA.
- Parent dashboard changes require PIN-gate QA.
- AI-rendered content changes require safety metadata validation.

---

## Current Known Gaps — June 2026

The following frontend gaps are known:

1. Demo selector handlers may be broken and must be verified separately from real FTUE handlers.
2. Duplicate default child profile creation indicates UI/service boundary leakage.
3. Some auth UI cleanup removed too much; Email + Password support must be intentionally restored or intentionally excluded by ADR.
4. Browser extensions can block FTUE rendering in normal mode; incognito works. This should be tracked as compatibility hardening.
5. Some components/services still use direct browser storage and should be migrated behind adapters.
6. Some UI still relies on raw role/view assumptions and must move toward ViewContext/PermissionContext.
