# FTUE — Functional & Technical Specification

**First-Time User Experience (Onboarding) across all personas**

> Scope: PequeMente web app (`apps/web`). Covers the Kid, Parent, and Teacher
> onboarding journeys, plus the local-only Guest Demo flow.
> Source of truth: `apps/web/src/components/ftue/**` and `apps/web/src/pages/FTUE.tsx`.

---

## 1. Purpose & Principles

The FTUE is the consent-first, cloud-first entry path that turns an anonymous
visitor into a known Kid, Parent, or Teacher account. It must:

- Be **cloud-first** for identity (Login / FTUE / verification): the server is the
  source of truth, with a local draft only for resumability.
- Be **shame-free** and age-appropriate in all copy (no medical/diagnostic claims).
- Be **GDPR-EU / COPPA compliant**: durable consent is written **before** advancing.
- **Never strand a family**: if the backend is unavailable, completion falls back to
  an offline-first local write and queues a sync.
- Resume from the last cloud-persisted step if interrupted.

---

## 2. Personas & Entry Points

| Persona  | Who                        | Landing route after FTUE | Completion flag |
| -------- | -------------------------- | ------------------------ | --------------- |
| Kid      | Child (parent-verified)    | `/` (KidHome)            | `ftue_completed` set |
| Parent   | Parent/guardian account    | `/parent`                | `ftue_completed` set |
| Teacher  | Educator (independent/school) | `/teacher`            | `ftue_completed` set |
| Demo     | Guest showroom (any role)  | role landing route       | **NOT** set (local-only) |

Entry route: `/ftue` (`FtueRoute.Ftue`). Demo replay: `/ftue?reentry=demo`.

---

## 3. Functional Flow (per persona)

### 3.1 Shared opening

```
splash → language → role
```

Role selection (`RoleSelection`) branches the journey. From here a user can also
choose **Try Demo** (local showroom) or **Sign In**.

### 3.2 Kid journey

```
role(kid) → parent-verification → privacy-policy → consent →
parent-pin → age → avatar → parent-setup → tutorial → complete
```

A child cannot self-onboard: the flow routes straight to **parent-verification** so a
parent/guardian provides email + consent and sets a PIN before the child profile
(age + avatar) is created.

### 3.3 Parent journey

```
role(parent) → value-prop → parent-verification → privacy-policy → consent →
parent-pin → age → avatar → parent-setup → tutorial → complete
```

Identical to the Kid chain after `parent-verification`, with an added **value-prop**
step up front. The `age` / `avatar` steps create the **child** profile owned by the
parent; `parent-setup` captures screen-time limits and content filters.

### 3.4 Teacher journey

```
role(teacher) → teacher-path-select → teacher-setup →
        ├─ (path = school)     → school-code → teacher-heatmap-wow → complete
        └─ (path = independent) → teacher-heatmap-wow → complete
```

`teacher-path-select` chooses **independent** vs **school**. The school path adds a
`school-code` join step. `teacher-heatmap-wow` is the persona "wow" moment before
completion.

### 3.5 Guest Demo (all roles)

```
role-select → (kid only) kid-start → local demo session → role landing
```

- **Parent / Teacher**: start immediately with local-only metadata.
- **Kid**: passes through `DemoStartScreen` (nickname + age band + consents) which
  also attempts a backend demo-session start, then completes locally.
- Demo **never** writes the real `ftue_completed` flag and **never** writes Supabase
  account rows.

### 3.6 Persona flow diagram

```mermaid
flowchart TD
  A[splash] --> B[language] --> C[role]
  C -->|kid| D[parent-verification]
  C -->|parent| VP[value-prop] --> D
  C -->|teacher| TP[teacher-path-select] --> TS[teacher-setup]
  C -->|Try Demo| DEMO[GuestDemoFlow]

  D --> PP[privacy-policy] --> CON[consent] --> PIN[parent-pin]
  PIN --> AGE[age] --> AV[avatar] --> PS[parent-setup] --> TUT[tutorial] --> DONE[complete]

  TS -->|school| SC[school-code] --> HW[teacher-heatmap-wow]
  TS -->|independent| HW
  HW --> DONE

  DEMO --> LAND[role landing route]
  DONE --> ROUTE{resolveFtueRoute}
  ROUTE -->|kid| K[/]
  ROUTE -->|parent| PR[/parent]
  ROUTE -->|teacher| TR[/teacher]
```

---

## 4. Step Catalogue

| Step (`FTUEStep`)      | Component                | Persona(s)       | Function |
| ---------------------- | ------------------------ | ---------------- | -------- |
| `splash`               | `SplashScreen`           | all              | Branded intro + narration; auto-advance |
| `language`             | `LanguageSelection`      | all              | Choose locale; sets `LanguageContext` |
| `role`                 | `RoleSelection`          | all              | Pick Kid / Parent / Teacher; demo / sign-in entry |
| `value-prop`           | `ValuePropStep`          | parent           | Value proposition before verification |
| `parent-verification`  | `ParentVerification`     | kid, parent      | Parent email + name; gate for minors |
| `privacy-policy`       | `PrivacyPolicy`          | kid, parent      | Policy acceptance |
| `consent`              | `ConsentStep`            | kid, parent      | Granular GDPR consent (analytics/AI/marketing) |
| `parent-pin`           | `ParentPinSetup`         | kid, parent      | 4-digit PIN; enables parent portal |
| `age`                  | `AgeSelection`           | kid, parent      | Child age + age band (Bloom gating input) |
| `avatar`               | `AvatarCreation`         | kid, parent      | Child avatar + name |
| `parent-setup`         | `ParentSetup`            | kid, parent      | Screen-time + content filters (skippable) |
| `teacher-path-select`  | `TeacherPathSelect`      | teacher          | Independent vs school path |
| `teacher-setup`        | `TeacherSetup`           | teacher          | Name, email, institution, class |
| `school-code`          | `SchoolCodeJoin`         | teacher (school) | Join via school code (skippable) |
| `teacher-heatmap-wow`  | `TeacherHeatmapWow`      | teacher          | "Wow" insight preview |
| `tutorial`             | `ParentHandoffStep`      | kid, parent      | Hand-off to child; finalizes completion |
| `complete`             | —                        | all              | Terminal; triggers `onComplete(state)` |

---

## 5. State Model

`FTUEState` (`ftueFlow.types.ts`) is the single shared state object hydrated from
local draft and cloud. Key fields:

| Field | Type | Notes |
| ----- | ---- | ----- |
| `currentStep` | `FTUEStep` | Active step |
| `role` | `'kid' \| 'parent' \| 'teacher' \| null` | Selected persona |
| `isDemoFlow` | `boolean?` | True only for guest demo completion |
| `parentEmail` / `parentName` | `string \| null` | From parent verification |
| `teacherName` / `teacherEmail` / `teacherInstitutionName` / `teacherClassName` | `string \| null` | Teacher setup |
| `teacherPath` | `'independent' \| 'school' \| null` | Branch selector |
| `schoolCode` | `string \| null` | School join |
| `consentSettings` / `consentVersion` / `consentLocale` | consent | GDPR record |
| `language` | `string` | Locale (string at module boundary, not a closed union) |
| `age` / `ageGroup` | number / `AgeGroup` | Child profile + Bloom gate input |
| `avatar` | `AvatarConfig \| null` | Child avatar + name |
| `parentSettings` | `ParentSettings \| null` | Screen-time + filters |
| `tutorialCompleted` / `parentPinSet` | `boolean` | Progress markers |

`initialFTUEState` is the canonical empty state used for local + cloud hydration
fallbacks.

---

## 6. Architecture (Technical)

The FTUE follows the repo's **domain + hook + presentational + thin-wrapper**
decomposition (SOLID/DRY/KISS), keeping domain logic out of React components.

### 6.1 Layered responsibilities

```mermaid
flowchart LR
  subgraph Page
    FP[FTUE.tsx orchestrator]
  end
  subgraph Guards/Completion
    EG[useFtueEntryGuards]
    CF[useFtueCompletionFlow]
    PL[ftueCompletion.payloads]
  end
  subgraph Flow
    FF[FTUEFlow.tsx]
    SR[FTUEStepRenderer]
    SH[useFtueStepHandlers]
    PH[useParentFtueHandlers]
    TH[useTeacherFtueHandlers]
    NAV[ftueFlowNavigation]
    ST[ftueFlow.state / useFtueDraft]
  end
  FP --> EG
  FP --> CF --> PL
  FP --> FF
  FF --> SR
  FF --> SH --> PH
  SH --> TH
  FF --> NAV
  FF --> ST
```

### 6.2 Key modules

| Module | Responsibility |
| ------ | -------------- |
| `pages/FTUE.tsx` | Thin orchestrator. Renders guard states or `FTUEFlow`. |
| `pages/ftue/useFtueEntryGuards.ts` | Redirect effects + DB-authoritative `ftue/status` check; exposes `dbUserExists`, `demoSessionRoute`, `isDemoReentry`. |
| `pages/ftue/useFtueCompletionFlow.ts` | Completion orchestration: cloud-first API call + offline-first local fallback + demo branch. |
| `pages/ftue/ftueCompletion.payloads.ts` | Pure payload builders (`buildChildProfilePayload`, `resolveParentName`, `mapParentSettings`, `buildSyncPayload`). |
| `components/ftue/FTUEFlow.tsx` | Flow container: state, draft, step handlers, renderer. |
| `components/ftue/FTUEStepRenderer.tsx` | Renders exactly one keyed step inside `AnimatePresence`. |
| `components/ftue/ftueFlowNavigation.ts` | Back-step resolution per branch. |
| `components/ftue/hooks/useFtueStepHandlers.ts` | Composition of common + persona handlers (Strategy). |
| `components/ftue/hooks/useParentFtueHandlers.ts` | Parent/kid step transitions + consent + PIN + completion. |
| `components/ftue/hooks/useTeacherFtueHandlers.ts` | Teacher path/setup/school/wow transitions + completion. |
| `components/ftue/demo/guestDemoSession.ts` | Pure local demo metadata persistence. |
| `components/ftue/demo/useGuestDemoFlow.ts` | Demo step state + persona/kid-demo orchestration. |
| `components/ftue/ftue.constants.ts` | Roles, routes, storage keys, `resolveFtueRoute`. |

### 6.3 Step renderer pattern

`FTUEStepRenderer` uses a `STEP_RENDERERS` map keyed by `FTUEStep`, returning a
single keyed `motion.div` (required by `AnimatePresence mode="wait"`). A `null`
result indicates a loading/no-active-step state. The demo flow short-circuits the map
when `showDemoFlow` is true.

---

## 7. Persistence, Sync & Storage

- **No raw `localStorage`** in app code: all access goes through the
  `browserStorage` (`IStoragePort`) adapter. Keys are centralized in
  `FTUE_STORAGE_KEYS`.
- **Consent**: written to IndexedDB via `consentStore.save` **before** advancing past
  the consent step (blocks FTUE on failure → shows "Storage unavailable").
- **Cloud sync**: `offlineSyncQueue` + `syncQueue` enqueue `FTUE_COMPLETE` /
  `consent:save`. Consent cloud sync is **gated on analytics consent** (no cloud write
  without consent).
- **Draft resumability**: `ftueDraftStore` + `useFtueDraft` persist in-progress state;
  cleared on completion.

### 7.1 Completion sequence

```mermaid
sequenceDiagram
  participant U as User
  participant H as useParentFtueHandlers
  participant P as FTUEPage
  participant CF as useFtueCompletionFlow
  participant API as ApiClient.ftue.complete
  participant Q as offlineSyncQueue

  U->>H: finish last step (tutorial / heatmap)
  H->>H: markFtueCompleted(role)
  H->>P: onComplete(finalState)
  P->>CF: handleComplete(state)
  alt isDemoFlow
    CF->>CF: demo completion (no ftue_completed)
  else real account
    CF->>API: complete(payload)
    alt success
      CF->>CF: persist local + clear draft + navigate
    else backend unavailable
      CF->>Q: enqueue FTUE_COMPLETE
      CF->>CF: completeLocally (offline-first) + navigate
    end
  end
```

---

## 8. Entry Guards & Redirect Policy

`useFtueEntryGuards` enforces a **DB-authoritative** policy — being authenticated
alone does NOT skip FTUE:

1. **Demo re-entry** (`?reentry=demo`): route to the existing demo destination.
2. **Existing session marker**: returning authenticated users land on their role route.
3. **`ftue/status` check**: if `userExists === true`, hydrate child profiles, mark the
   session, and redirect to `/`. On failure, default to **showing** FTUE (safe).
4. **Already completed + not required**: redirect to the role landing route.

Render states in `FTUE.tsx`:
- `dbUserExists === true` → render nothing (redirecting).
- `dbUserExists === null` (authenticated, hydrating) → `HydrationLoadingCard`.
- completion still hydrating → `HydrationLoadingCard`.
- otherwise → `FTUEFlow`.

---

## 9. Compliance & Pedagogy Hooks

- **Bloom age gates**: `age` / `ageGroup` captured here feed `isBloomAllowedForAge`
  downstream; FTUE itself sets the band but does not serve questions.
- **No extrinsic rewards** in onboarding (no points/badges/streaks).
- **TTS**: splash narration respects age-based TTS rules.
- **COPPA/GDPR**: minors gated behind parent verification + consent + PIN.
- **Region**: all cloud writes target Supabase EU Frankfurt; browser uses anon key,
  serverless uses service-role.

---

## 10. Testing Contract

| Test | Covers |
| ---- | ------ |
| `pages/__tests__/FTUEPage.reentry.test.tsx` | Replay + persona routing + offline fallback (9 cases) |
| `pages/ftue/__tests__/ftueCompletion.payloads.test.ts` | Pure payload builders |
| `components/ftue/__tests__/GuestDemoFlow.localFirst.test.tsx` | Demo local-first routing per role |
| `__tests__/offline/demoOffline.test.ts` | `persistDemoSessionMetadata` offline behavior |
| `components/ftue/__tests__/*.domain.test.ts` | Avatar / ParentSetup / Splash domain logic |

Full FTUE sweep status at last run: **138 tests / 23 files passing**; web build
(`tsc -b` + Vite) green.

---

## 11. Glossary

- **FTUE** — First-Time User Experience (onboarding).
- **Persona** — Kid, Parent, or Teacher journey.
- **Demo / showroom** — local-only guest flow, never persisted to the cloud.
- **`dbUserExists`** — authoritative signal from `ftue/status` that the account exists.
- **Offline-first fallback** — local completion + queued sync when backend is down.
- **Cloud-first** — identity steps treat the server as source of truth.
