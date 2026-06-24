# FTUE & Identity — PequeMente Document Package

**This folder is the single home for First-Time User Experience (FTUE), onboarding, and identity/auth documentation.**

| File | Purpose |
| --- | --- |
| `README.md` (this file) | Canonical FTUE architecture + governing model (current state + design) |
| `TODO.md` | Open FTUE/identity action items — the single FTUE backlog |
| `AUTH_SESSION.md` | Auth & session architecture (login, JWT, profiles) |
| `AUTH_CALLBACK_FIX.md` | Auth callback + user-profiles fix notes |

**Status:** canonical FTUE reference (merges the former `FTUE_FINAL_ARCHITECTURE.md` and `FTUE_GOVERNING_ARCHITECTURE_AND_PLAN.md`).
**Last updated:** 2026-06-24.
**Production URL to test:** `https://think-feel-play.vercel.app` only.

Related: [`doc/compliance`](../compliance/README.md) (GDPR/COPPA gates) · [`docs/STORAGE_POLICY.md`](../../docs/STORAGE_POLICY.md) (client storage).

---

## 1. Architectural Position

FTUE is a **cloud-first compliance and identity boundary.**

```text
The SERVER derives "what step renders next" and "is this persona complete"
from DB FACTS. The browser renders that step. The browser never decides truth.
```

Authenticated users cannot complete or bypass FTUE from local-only state. The browser
may render draft state for continuity, but the server and database decide whether a
persona is complete and which step renders next.

Runtime learning sessions are different: after FTUE is complete, gameplay may use
offline-first state and sync queues. That offline runtime behaviour must not weaken
login, consent, PIN, role, or child-profile creation gates.

Every persona is one **Strategy** behind one **Facade**, selected by a **Registry**.
Only completion-bearing strategies can finish FTUE. Intents and out-of-band roles do
not invent their own completion truth.

---

## 2. Canonical Invariants

1. Production testing uses `https://think-feel-play.vercel.app` only.
2. Authenticated FTUE status is cloud-first. A 503 / API failure means *try later*, not
   local fallback completion (fail-closed).
3. Parent FTUE completion requires DB facts: accepted parent consent, parent PIN, and
   either a child profile row or `first_child_deferred_at`.
4. Parent child creation goes through `/api/profiles-create` before `/api/ftue-complete`
   marks completion.
5. `/api/ftue-complete` does not use request child payload as completion truth.
6. Child profiles require explicit name, avatar, DOB, source, and idempotency key.
7. No default child named `Child` can be created locally, queued, hydrated, or inserted.
8. Parent PIN is a dashboard unlock and child-create gate; it is **not** login.
9. Consent uses the dual gate: cloud record plus local audit/durable record.
10. Demo state is isolated and does not grant real account authority.
11. Children do not own standalone email accounts in V1.
12. SchoolAdmin enters by invite only; SystemAdmin has no public FTUE.

---

## 3. Persona Taxonomy

```text
COMPLETION-BEARING (facts + deriveStep + canComplete):
  ParentGuardian   consent + PIN + (child OR deferred)
  Teacher          consent + account + path + setup (+ school-code if school)

INTENT-ONLY (no completion of their own):
  Kid              resolves to ParentGuardian completion; differs ONLY by landing route
  Demo             isolated; never sets real completion; converts INTO a real strategy

OUT-OF-BAND (no public FTUE):
  SchoolAdmin      invite link -> auth + authorization -> school setup
  SystemAdmin      login -> MFA -> admin routes
```

### Cross-persona flow

```mermaid
flowchart TD
    S[splash] --> L[language] --> R{role / intent}
    R -->|Parent| PV[value-prop -> account]
    R -->|Kid| GU["Let's get a grown-up"]
    R -->|Teacher| TA[teacher-account]
    R -->|Try first| D[GuestDemoFlow]
    R -->|Existing| AUTH[auth -> cloud status]

    GU --> PV
    PV --> PG[ParentGuardian Strategy]
    TA --> TS[Teacher Strategy]
    D -.converts into.-> PG
    D -.converts into.-> TS

    PG --> CP{complete?}
    TS --> CT{complete?}
    CP -->|parent intent| DASH[/parent dashboard/]
    CP -->|kid intent| GAME[/game chooser/]
    CT --> TDASH[/teacher dashboard/]
```

Kid and Parent share `ParentGuardian`. They diverge only at the final route, chosen by
`active_view_context` (a permitted local preference), never by a separate role or completion.

---

## 4. Locked Product Decisions

1. Kid is an **entry intent only**, never a stored completion role.
2. Kid FTUE and Parent FTUE are the **same completion** (consent + PIN + child). Only the
   landing route differs via `active_view_context`: parent → parent dashboard; kid → game chooser.
3. PIN gates **exit to parent dashboard**, not entry to child play. A child enters play
   without a PIN. Return to parent = switch-player + PIN gate.
4. Cold-start kid with no account → show "Let's get a grown-up" first, then full parent
   setup. Never drop a child onto the consent/PIN wall alone.
5. Kid landing = **game chooser** with a warm "Hi [child]!" greeting as the wow moment.
6. One child → skip picker; two or more → child picker.
7. "I have another kid" in kid flow → parent dashboard add-child, with **no re-PIN** during
   the FTUE continuity window.
8. Retire the dirty kid `age → avatar` branch; reuse the shared `ChildProfileForm` DOB path.
9. `ftue_complete_atomic` RPC is out of scope (production-sensitive). Validate facts at the
   API boundary as parent already does.

---

## 5. Source-of-Truth Map

| Concern | Canonical source |
| --- | --- |
| FTUE page entry | `apps/web/src/pages/FTUE.tsx` |
| Entry guard / role landing redirects | `apps/web/src/pages/ftue/useFtueEntryGuards.ts` |
| Completion orchestration | `apps/web/src/pages/ftue/useFtueCompletionFlow.ts` |
| Shared flow shell | `apps/web/src/components/ftue/FTUEFlow.tsx` |
| Step rendering | `apps/web/src/components/ftue/FTUEStepRenderer.tsx` |
| Parent persona handlers | `apps/web/src/components/ftue/hooks/useParentFtueHandlers.ts` |
| Teacher persona handlers | `apps/web/src/components/ftue/hooks/useTeacherFtueHandlers.ts` |
| Cloud/local FTUE state bridge | `apps/web/src/components/ftue/hooks/useFtueFlowState.ts` |
| Parent effective-step API | `api/ftue-parent.ts` |
| Completion API | `api/ftue-complete.ts` |
| Child creation API | `api/profiles-create.ts` |
| Browser FTUE status client | `apps/web/src/services/api/ApiClient.ts` |
| Authenticated completion hook | `apps/web/src/hooks/useFtueCompletion.ts` |
| Bootstrap gate | `apps/web/src/hooks/useBootstrapGate.ts` |
| Legacy draft cleanup / cloud sync | `apps/web/src/services/ftue/FTUECloudSync.ts` |
| Canonical host guard | `apps/web/src/services/routing/canonicalHost.ts` |

| Data | Source of truth |
| --- | --- |
| Auth identity | Supabase Auth / cloud |
| Role | Cloud profile/role data |
| Parent consent | Cloud `consent_records` + local audit (dual gate) |
| Parent PIN | `parent_pins` table |
| Parent FTUE step | `/api/ftue-parent` DB facts + draft envelope |
| Child profile | `child_profiles` table |
| FTUE completion | DB facts via `ApiClient.ftue.getStatus()` |
| Local FTUE markers | Cache / mirror only |
| Offline gameplay/session state | IndexedDB + sync queue, **after** FTUE |

---

## 6. Persona Flows (current state)

### 6.1 Parent

```text
role(parent) -> value-prop -> parent-verification/account auth -> privacy-policy
-> consent -> parent-pin -> create-profile -> parent-setup -> tutorial
-> complete -> /parent -> parent PIN gate
```

DB-authoritative end to end. `/api/ftue-parent` derives `effectiveStep`
(`consent` | `parent-pin` | `create-profile` | `complete`) from DB facts. Consent blocks
progression unless the dual gate succeeds; PIN saved before child creation; child create is
server-first via `/api/profiles-create`; completion validated server-side.
**Live production E2E verified 2026-06-23** (201 from profiles-create with DOB, 201 from
ftue-complete, `effectiveStep: complete`, landed `/parent`).

### 6.2 Kid (parent-mediated)

```text
role(kid) -> parent-verification/account auth -> privacy-policy -> consent
-> parent-pin -> age -> avatar -> parent-setup -> tutorial -> complete -> /
```

Kid cannot self-onboard. Shares consent/PIN/age/avatar/setup/handoff machinery. The child
does not create or own a standalone account in V1. (Target: collapse `age → avatar` into the
shared DOB form + view-context landing — see [`TODO.md`](TODO.md).)

### 6.3 Teacher

```text
role(teacher) -> teacher-account -> consent -> teacher-path-select -> teacher-setup
-> school-code (if path = school) -> teacher-heatmap-wow -> complete -> /teacher
```

Dedicated account step + separate handlers; independent vs school path; school-code join;
draft save/load via `/api/ftue-teacher`. (Target: fact-derived `effectiveStep`/`canComplete`
parity with parent — see [`TODO.md`](TODO.md).)

### 6.4 Demo

```text
Try first -> GuestDemoFlow -> role-specific demo or handoff -> no real completion marker
```

Demo completion never sets the real FTUE flag; demo state is isolated; demo→real handoff
seeds FTUE via routing/state, not local demo data as identity.

### 6.5 SchoolAdmin / SystemAdmin

SchoolAdmin: invite-only, resolves through auth + authorization before any privileged route.
SystemAdmin: no FTUE — login → MFA → admin routes. Both documented/tested separately.

---

## 7. Governing Model (target architecture)

Patterns (Gang of Four), used only where they remove duplication or complexity:

- **Strategy** — per-persona facts + step derivation + completion check.
- **Factory / Registry** — selects a strategy by role/intent (kid → parent).
- **Facade** — small runtime API the endpoints call.
- **Adapter** — existing `/api/ftue-*` endpoints become thin adapters.
- Template Method, Abstract Factory, Observer, server-side State object are **rejected (YAGNI)**
  until a second identical lifecycle actually exists.

```ts
// api/_lib/ftuePolicy/types.ts
export type FtueRole = 'parent' | 'teacher';
export interface FtueStrategy<Facts> {
  readonly role: FtueRole;
  getFacts(ctx: FtueFactsContext): Promise<Facts>; // ONLY IO boundary
  deriveStep(facts: Facts): string;                 // pure, ordered guards
  canComplete(facts: Facts): boolean;               // pure
}
```

```ts
// api/_lib/ftuePolicy/index.ts — registry + facade
export function selectStrategy(roleOrIntent: string): FtueStrategy<unknown> {
  if (roleOrIntent === 'kid') return parentStrategy;     // intent -> parent
  if (roleOrIntent === 'teacher') return teacherStrategy;
  return parentStrategy;
}
export async function resolveEffectiveStep(roleOrIntent: string, ctx: FtueFactsContext) {
  const s = selectStrategy(roleOrIntent);
  const facts = await s.getFacts(ctx);
  return { effectiveStep: s.deriveStep(facts), complete: s.canComplete(facts), facts };
}
```

Target file layout:

```text
api/_lib/ftuePolicy/
  types.ts          FtueStrategy<Facts>, shared step/fact types
  parentStrategy.ts getParentFacts, deriveParentStep, canCompleteParent (lifted as-is)
  teacherStrategy.ts getTeacherFacts, deriveTeacherStep, canCompleteTeacher
  index.ts          registry + selectStrategy + resolveEffectiveStep
  __tests__/        parentStrategy.test.ts, teacherStrategy.test.ts
```

Rules: `deriveStep`/`canComplete` are **pure** (unit-tested in isolation); `getFacts` is the
only IO boundary; endpoint shapes stay **byte-compatible** during extraction; landing route is
decided by `active_view_context`, not role; no `any`, no raw `localStorage`, no secrets in client.

### Architecture Decision Records (binding)

- **ADR-1** Server derives FTUE step from DB facts only (browser renders, never decides).
- **ADR-2** Kid is an intent, not a role — registry maps `kid` → `parentStrategy`; no
  `role='kid'` completion (also a GDPR child-account rule).
- **ADR-3** Landing route is a view-context preference (`active_view_context`), not encoded in role.
- **ADR-4** PIN gates exit to parent, not entry to play.
- **ADR-5** Behaviour-preserving extraction before new behaviour (parent strategy first).
- **ADR-6** `ftue_complete_atomic` RPC is out of scope; validate facts at the API boundary.

### Complexity budget (binding)

```text
cyclomatic <= 10 per function · cognitive <= 15 per function · function <= 30 lines · no `any`
```

> Enforcement gap (honest): `apps/web/eslint.config.js` gates cyclomatic at 10 but does **not**
> cover the repo-root `api/` tree and has no cognitive-complexity rule. Until tooling lands, the
> budget is enforced by design + review. Tooling follow-ups are in [`TODO.md`](TODO.md).

---

## 8. Multi-Device / Sync Merge Semantics

Because the server derives the step from DB facts on every request, a second device always
reads the same truth. **The draft envelope is not truth** — even if two devices clobber each
other's draft `currentStep`, `deriveStep` recomputes from facts, so a clobbered draft can never
regress past a completed gate.

```text
Truth          : DB facts (consent_records, parent_pins, child_profiles)
Draft envelope : resumability only; last-write-wins; never regresses a gate
Child create   : idempotent per client_action_id; same-name deduped; cap enforced
Consent gate   : enforced at consent time; cloud fact is sufficient on other devices
Completion     : fact-validated; concurrent completes must be no-ops
Offline        : not allowed to bypass FTUE gates; gameplay-only after completion
```

Open concurrency items are tracked as test/verification tasks in [`TODO.md`](TODO.md)
(consent on a 2nd device must not re-block; completion idempotency; demo→real cross-device merge).

---

## 9. API Contracts

### `/api/ftue-parent`
Authenticates JWT; reads parent `ftue_state`, consent, PIN, child count, first-child deferral;
returns `effectiveStep` ∈ {`consent`, `parent-pin`, `create-profile`, `complete`}; persists
first-child deferral only after consent + PIN; no-store headers.

### `/api/profiles-create`
Authenticates JWT; requires resolved parent profile + parent PIN; accepts only
`source = ftue | parent-dashboard`; requires explicit child name, avatar, DOB, `clientActionId`;
inserts exact columns (`date_of_birth`, `created_from`, `client_action_id`); no-store headers.

### `/api/ftue-complete`
Authenticates JWT; validates parent completion from live DB facts before the completion RPC;
request child payload is not completion truth; same-origin Vercel API (not Edge Function); no-store.

### `/api/ftue-teacher` and `/api/ftue-kid`
Save/load role-specific draft rows in `ftue_state`. Remaining hardening: no-store headers, typed
Supabase client, fact-derived completion validation (see [`TODO.md`](TODO.md)).

---

## 10. Deployment & Host Rules

Production must be tested on `https://think-feel-play.vercel.app`. Auth sessions, service workers,
cache scope, and redirect URLs are origin-scoped, so deployment URLs / legacy aliases are for
diagnosis only. If a fresh deployment looks old, verify the alias target first:

```powershell
vercel inspect think-feel-play.vercel.app --wait
vercel alias ls
```

The app has a canonical host guard (`canonicalHost.ts`) for known legacy Vercel aliases.

---

## 11. What Is Done

| Area | Status |
| --- | --- |
| Canonical host guard | Done |
| Parent DB-fact resume | Done |
| Parent consent dual gate | Done |
| Parent PIN before child create | Done |
| Parent DOB child profile creation | Done |
| Parent child creation through `/api/profiles-create` | Done |
| Parent completion by DB facts | Done |
| Parent first-child deferral | Done |
| Generic profile creator removed from FTUE path | Done |
| Authenticated online FTUE fail-closed | Done |
| Demo does not set real FTUE completion | Done |
| Teacher visible flow + draft save/load | Done, needs hardening |
| Kid visible flow | Done, needs architecture alignment |
| SchoolAdmin public FTUE exclusion | Done by policy, needs invite-flow doc/test |
| SystemAdmin public FTUE exclusion | Done by policy, needs admin-flow doc/test |

Remaining work and the sliced implementation plan live in [`TODO.md`](TODO.md).

---

## 12. Test Coverage

Focused coverage currently includes: parent effective-step + no-store API tests; parent no-child
completion + first-child deferral; `/api/profiles-create` boundary tests; completion orchestration
(child create precedes `/api/ftue-complete`); FTUE status fail-closed + offline post-FTUE fallback;
FTUE page reentry; parent/teacher branching; state adapter/navigation/parent resume; consent gate +
i18n compliance-copy guard; canonical host redirect. Live production parent FTUE E2E smoke verified
manually 2026-06-23.

Recommended validation before FTUE releases:

```powershell
npm run test -- src/pages/ftue/__tests__/useFtueCompletionFlow.test.ts src/pages/ftue/__tests__/ftueCompletion.payloads.test.ts src/__tests__/api/ftueCacheHeaders.test.ts src/__tests__/api/profilesCreateBoundary.test.ts
npm run build
```

Add Playwright coverage for fresh parent FTUE, teacher incomplete resume, demo conversion, and
stale-app reload gates before declaring all-persona FTUE complete.

---

## 13. Provenance

This document merges and supersedes the former `doc/FTUE_FINAL_ARCHITECTURE.md` (current state)
and `doc/FTUE_GOVERNING_ARCHITECTURE_AND_PLAN.md` (target governing model + gap analysis + plan).
Forward-looking work from both is consolidated in [`TODO.md`](TODO.md). Earlier stale FTUE specs
were already removed (`docs/FTUE_FUNCTIONAL_TECHNICAL_SPEC*.md`, `doc/CLOUD_FIRST_FTUE_ARCHITECTURE.md`,
`doc/FTUE_GDPR_REVISIT.md`, `doc/FTUE_PWA_SYNC_ARCHITECTURE_PLAN.md`).
