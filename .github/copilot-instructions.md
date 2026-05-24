# GitHub Copilot Instructions
## PequeMente — Thinking OS  
## This file is automatically loaded by GitHub Copilot in every session.
## SINGLE SOURCE OF TRUTH — do not create companion instruction files.

---

## WHAT THIS PROJECT IS

PequeMente is a **clinical learning platform** for children aged 3–17.  
It develops emotional intelligence through adaptive, shame-free cognitive sessions.

### Canonical Stack (NON-NEGOTIABLE)
```
Frontend:  Vite + React + TypeScript
Backend:   Vercel Serverless Functions (api/ directory)
Database:  Supabase (PostgreSQL + Auth + RLS) — EU Frankfurt region
Hosting:   Vercel ONLY
Testing:   Vitest (unit/integration) + Playwright (E2E)
Monorepo:  pnpm workspaces
```

### What we DO NOT use (banned — reject any suggestion involving these)
```
❌ Firebase / Firestore / Firebase Auth        — fully removed May 2026
❌ MariaDB / MySQL / any relational SQL server — never used
❌ Express.js / Node.js backend server         — no standalone server
❌ Netlify / Hostinger / VPS / Docker          — Vercel + Supabase only
❌ Any self-hosted backend                     — serverless functions only
```

---

## FRONTEND ↔ BACKEND COMMUNICATION (canonical pattern)

```
Browser (React + Vite)
    │
    │  1. Offline-first writes: localStorage → IndexedDB → SyncQueue
    │  2. API calls via fetch('/api/<endpoint>', { headers: { Authorization: `Bearer ${token}` } })
    │
    ▼
Vercel Serverless Functions  (api/*.ts — deployed as /api/* routes)
    │  - Receives Supabase JWT in Authorization header
    │  - Validates: const { data: { user } } = await supabaseAdmin.auth.getUser(token)
    │  - Uses SUPABASE_SERVICE_ROLE_KEY (server-side only — never exposed to browser)
    │  - Returns JSON responses; never HTML
    │
    ▼
Supabase (PostgreSQL + Auth + RLS)
    │  - Browser direct reads: anon key + RLS row-level security enforced
    │  - Server writes/admin ops: service_role key (bypasses RLS safely)
    │  - Region: EU Frankfurt — ap-southeast-1 or other regions FORBIDDEN
    │  - Auth: supabase.auth.onAuthStateChange() drives session lifecycle
    │
    ▼
Supabase Edge Functions (for AI proxy / TTS proxy ONLY)
```

**Browser ↔ Supabase direct reads (allowed):**
```typescript
// Browser can read public data directly via anon key + RLS
import { supabase } from '@/lib/supabaseClient'; // anon key only
const { data } = await supabase.from('child_profiles').select('*').eq('parent_id', user.id);
```

**Browser ↔ Vercel Functions (for writes / server operations):**
```typescript
// Sensitive writes go through Vercel Functions
const res = await fetch('/api/session-end', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
  body: JSON.stringify(payload),
});
```

**Data write order — NEVER SKIP:**
```
1. localStorage   (immediate, sync) — UI unblocked instantly
2. IndexedDB      (async, durable)  — survives page refresh
3. SyncQueue      → Supabase        — fires when network available
NEVER block UI on Supabase response.
NEVER store demo data in Supabase without explicit user action.
```

---

## FTUE — CLOUD FIRST (MAY 2026 ARCHITECTURE)

FTUE (First-Time User Experience) is **cloud-first**. No localStorage-first onboarding.

```
Parent FTUE:   Supabase account created FIRST → then child profiles
Teacher FTUE:  Supabase account created FIRST → then class setup
Demo mode:     localStorage ONLY — NEVER touches Supabase rows

Child profile: Sub-profile under parent/teacher — no email, no auth
FTUE state machine:
  anonymous → ftue_started → account_created → profile_created → onboarded

Persistence:
  Cloud:   Supabase users table + child_profiles table (created server-side via /api/profiles-create)
  Demo:    localStorage keys prefixed pm_demo_*  (7-day TTL, no Supabase)

Resumability: interrupted FTUE resumes from last cloud-persisted step
```

Canonical docs:
- `doc/CLOUD_FIRST_FTUE_ARCHITECTURE.md` — architecture decision record
- `doc/ftue/02_ftue_flows.md` — full flow specs per persona
- `doc/architecture/10_FTUE_AND_IDENTITY/README.md` — identity boundary rules

---

## THE TEN COMMANDMENTS — NON-NEGOTIABLE

Reject any code suggestion that violates these.

```
1.  NO multiple choice UI — choices show CONSEQUENCES, not A/B/C/D labels
2.  AGE-APPROPRIATE feedback timing — under 3 seconds for ages 5-7
3.  NO extrinsic rewards — no points, stars, badges, XP, streaks, leaderboards
4.  ENABLE failure, NEVER punish — failure is data, shame is banned
5.  BUILD identity, not just skills — "You ARE a careful thinker"
6.  COMPARE only to past self — no peer rankings for ages under 11
7.  LAYER complexity gradually — Bloom gates are clinical contracts
8.  MAKE thinking visible — surface metacognition
9.  CREATE wow moments — child / parent / teacher each get one per session
10. BE ethical always — COPPA, GDPR-EU, no dark patterns, consent-first
```

---

## BEFORE YOU WRITE ANY CODE — READ THESE

| Priority | Location | What it governs |
|----------|----------|-----------------|
| **P0** | `.github/MODULE_BIBLE.md` | Commandments, age gating, qualityRank, i18n, feedback, pre-ship checklist |
| **P0** | `.github/TEST_BIBLE.md` | 6 mandatory test files per module, 8 thumb rules, compliance-first |
| **P0** | `doc/PEDAGOGY_REFERENCE.md` | Non-negotiable pedagogy rules |
| **P0** | `doc/AGE_COGNITIVE_PROFILES.md` | Per-band cognitive limits, TTS rules |
| **P0** | `doc/CHILD_SAFETY_POLICY.md` | COPPA/GDPR enforcement rules |
| **P1** | `doc/ARCHITECT.md` | Engineering bible — patterns, data models |
| **P1** | `doc/THINKING_OS_BLUEPRINT_V1.md` | 4-pillar blueprint (EQ/LOGIC/CREATIVITY/EXEC) |
| **P1** | `doc/THINKING_OS_CONTENT_ROADMAP.md` | Authoring tracker for all 4 pillars |
| **P1** | `doc/ftue/02_role_system.md` | AuthRole enum, UserProfile interface |
| **P1** | `doc/ftue/03_permission_matrix.md` | Who can see what |
| **P1** | `doc/ftue/02_offline_first_design.md` | Write order rules |
| **P2** | `doc/UNIFIED_SESSION_ARCHITECTURE.md` | Session engine, adaptive engine, event flow |
| **P2** | `doc/QUESTION_SET_ARCHITECTURE.md` | 5-sets-per-sub-skill, continuity, non-repetition |
| **P2** | `doc/BLOOM_TAXONOMY_LAYER.md` | Age-to-Bloom gating rules |
| **P2** | `doc/ftue/01_session_architecture.md` | Session arc, reflection gate |
| **REF** | `doc/architecture/` | Domain deep-dives (00–17 folders) |

---

## ROLE SYSTEM — CURRENT ENUM

```typescript
// Defined in: apps/web/src/contexts/AuthCore.ts
// Docs:       doc/ftue/02_role_system.md
export enum AuthRole {
  DemoKid     = 'demoKid',      // localStorage only — NEVER touches Supabase
  DemoParent  = 'demoParent',   // localStorage only — NEVER touches Supabase
  DemoTeacher = 'demoTeacher',  // localStorage only — NEVER touches Supabase
  Child       = 'child',        // sub-profile — never standalone auth
  Parent      = 'parent',
  Teacher     = 'teacher',
  SchoolAdmin = 'schoolAdmin',
  OrgAdmin    = 'orgAdmin',
  SystemAdmin = 'systemAdmin',  // MFA required, 8-hour session max
  Anonymous   = 'anonymous',
}

// RULES:
// - UserProfile uses role ARRAY — one account can hold Teacher + Parent simultaneously
// - subscriptionStatus gates features — NEVER use role for feature gating/plan gating
// - firebaseUid is @deprecated — use supabaseUid for ALL new code
// - One account, multiple sub-profiles (child profiles) — sub-profiles have no email/auth
```

---

## SESSION RULES — ALWAYS ENFORCE

```
Q1: ALWAYS mindfulness/regulation anchor — no exceptions
Q2: ALWAYS emotionalProximity: 'stranger' + lowest eligible Bloom level
Q3: Reflection moment

REGULATE BEFORE YOU RELATE — the most important clinical rule.
A child cannot answer empathy questions while dysregulated.

Call isBloomAllowedForAge(level, ageBand) before serving ANY question.
```

---

## BLOOM AGE GATES — HARD RULES

```
3-5:   REMEMBER, UNDERSTAND only
5-7:   + APPLY
8-10:  + ANALYZE
11-13: + EVALUATE
14-17: + CREATE  (ONLY age band that can CREATE — never serve CREATE to under-14)
```

---

## TTS — MANDATORY BY AGE

```
Ages 3-5:  Auto-play on load.              BLOCK until complete. Block gameplay if TTS fails.
Ages 5-7:  Auto-play after 3-second delay. BLOCK until complete. Block gameplay if TTS fails.
Ages 8+:   Tap-to-hear only (💬 icon).     Silent fail allowed.
```

---

## SUPABASE RULES

```
Browser (frontend):   SUPABASE_ANON_KEY (import.meta.env.VITE_SUPABASE_ANON_KEY)
Vercel Functions:     SUPABASE_SERVICE_ROLE_KEY (process.env — NEVER in browser)
Region:               EU Frankfurt — required, non-negotiable
RLS:                  enabled on EVERY table — no exceptions
Auth:                 Supabase Auth — supabaseUser (NOT firebaseUser)
JWT validation:       server-side only — supabaseAdmin.auth.getUser(token)
```

---

## FORBIDDEN PATTERNS — INSTANT PR REJECTION

```typescript
meta.role = 'parent'              // P0 bug — use meta.currentView instead
navigate('/parent')               // when isDemo is true — wrong routing
service_role key in browser       // CRITICAL security breach
Math.random() for questions       // bypass SessionEngine — banned
localStorage.getItem(...)         // use IStoragePort (BrowserLocalStorageAdapter) — never raw localStorage
score += 100 / xp++ / <Badge>    // extrinsic rewards — banned
"Wrong!" / "Incorrect!"           // shame language — BANNED
<RadioGroup> for answers          // multiple choice UI — banned
<Leaderboard> for ages < 11      // peer comparison — banned
any type in TypeScript            // NEVER use `any` — use `unknown` and narrow
firebaseUser in new code          // deprecated — use supabaseUser
firebase.* / firestore.*          // removed May 2026 — use Supabase equivalents
mariadb / mysql / express()       // not in this stack — banned
process.env in browser code       // use import.meta.env (Vite pattern)
hardcoded UI string               // use uiStrings[language].common.xxx i18n keys
```

---

## CLEAN ARCHITECTURE — MANDATORY PATTERNS

### SOLID Application
```
S — Single Responsibility: one class/hook/function = ONE reason to change
    Example: useParentFtueHandlers (parent handlers only), useTeacherFtueHandlers (teacher only)
O — Open/Closed: extend via composition, not modification
    Example: FTUEStepRenderer accepts FTUEStepHandlers interface — add steps without editing
I — Interface Segregation: small, focused interfaces (FTUEStepHandlers, IStoragePort)
D — Dependency Inversion: depend on abstractions (IStoragePort), not concretions (localStorage)
    Example: FTUECloudSync.setStorage(adapter) — injectable, testable
```

### DRY (Don't Repeat Yourself)
```
- Extract repeated patterns into module-level pure functions before writing them twice
- One source of truth for domain constants: enums in *.constants.ts files
- i18n strings in locales/*/common.ts — never hardcode UI text in components
```

### KISS / YAGNI
```
- If a feature is not in the current sprint → do NOT implement it
- Simple early returns over nested if/else (CC guard clauses)
- Composition hooks over monolithic god hooks
```

### Cyclomatic and Cognitive Complexity
```
Max cyclomatic complexity per function: ≤ 10
Max function lines: ≤ 30 (hooks ≤ 60 for composition-only hooks)
Max component lines: ≤ 150

REDUCE complexity by:
  - Moving branches to module-level pure helper functions (not inside component body)
  - Early returns (guard clauses) instead of deep nesting
  - Strategy pattern via sub-hooks (useParentFtueHandlers, useTeacherFtueHandlers)
  - sf<T>(obj, key, fallback) accessor helper instead of repeated null-coalescing
```

### Enums and Constants (MANDATORY)
```typescript
// ✅ Correct — named constant, discoverable by IDE
import { FTUE_STORAGE_KEYS } from './ftue.constants';
browserStorage.setItem(FTUE_STORAGE_KEYS.completed, 'true');

// ✅ Correct — enum value
import { FtueRole } from './ftue.constants';
if (role === FtueRole.Parent) { ... }

// ❌ Wrong — magic string
browserStorage.setItem('pequemente_ftue_completed', 'true');
if (role === 'parent') { ... }

// All new domain values MUST go into *.constants.ts as enum or const map.
```

### IStoragePort Pattern (MANDATORY for any storage access)
```typescript
// ✅ Correct — port abstraction (testable, SSR-safe)
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
browserStorage.setItem(key, value);

// ❌ Banned — raw localStorage (ESLint error)
localStorage.setItem(key, value);

// For classes with DI:
// FTUECloudSync.setStorage(new InMemoryStorageAdapter()); // tests
// FTUECloudSync.setStorage(browserStorage);               // prod (default)
```

### Pre-Ship Checklist (MUST PASS before any PR)
```
1. pnpm build → ZERO TypeScript errors
2. pnpm test (vitest) → all tests green
3. No `any` types (use `unknown` + type narrowing)
4. No magic strings (use enums/constants)
5. No hardcoded UI text (use i18n uiStrings keys)
6. No raw localStorage (use IStoragePort / browserStorage)
7. No direct Supabase service_role key in browser code
8. Cyclomatic complexity ≤ 10 per function
9. Component lines ≤ 150 (hooks ≤ 60, or composition-only ≤ 150)
10. All new locale keys added to ALL language files (en, hi, es, de, fr, ar)
11. TSDoc comment on every exported symbol
12. Update relevant doc/ files (ARCHITECT.md, module doc if applicable)
```

---

## ENGINEERING RULES — SOLID + DRY + KISS + YAGNI

```
Cyclomatic complexity:  ≤ 10 per function (ESLint enforced)
Cognitive complexity:   ≤ 15 per function
Function length:        ≤ 30 lines (composition-only hooks: ≤ 60)
Component length:       ≤ 150 lines (layout shells may exceed)
No business logic in JSX
No direct localStorage in components — use IStoragePort (browserStorage singleton)
Named constants only — no magic strings/numbers (use enums in *.constants.ts)
Engine files = pure functions (no React, no I/O side-effects)
Every export has TSDoc comment
Early returns over nested if-else
Domain values (roles, statuses, FTUE personas, routes, storage keys) → central enum/const module
```

**Import dependency rules:**
```
packages/ → depends on → NOTHING external to monorepo
apps/     → depends on → packages/
packages/ → NEVER imports from → apps/

Key package aliases:
  Skill IDs           → @pequemente/config/skills
  Ports               → @pequemente/shared/ports/
  LocalizedString     → @pequemente/shared/types/localizedString
  Session/Adaptive Engine → @pequemente/pedagogy
  Age band helpers    → @pequemente/pedagogy
  DI container        → @pequemente/shared/di/ServiceContainer
```

**Vercel Function layer order:**
```
api/handler.ts → validate JWT → call Application Service → Repository → Supabase
```

---

## MODULE MAP

| Module | Pillar | Path | Status |
|--------|--------|------|--------|
| Think-Feel | EQ | `apps/web/src/components/game/think-feel` | ✅ Active |
| Logic Detectives | LOGIC | `apps/web/src/components/game/logic-detectives` | ✅ Active |
| LanguageBee | LOGIC+LIFE | `apps/web/src/components/game/languagebee` | ✅ Active |
| Clock Master | LOGIC+LIFE | `apps/web/src/components/game/clock-master` | ✅ Reference |
| Creative Lab | CREATIVITY | `apps/web/src/components/game/creative-lab` | 🆕 Scaffold |
| Focus Arena | EXEC | `apps/web/src/components/game/focus-arena` | 🆕 Scaffold |
| Quest Builder | Hybrid | `apps/web/src/components/game/quest-builder` | 🆕 Scaffold |

Module docs: `doc/modules/<MODULE_NAME>_MODULE.md`

---

## LANGUAGEBEE — ADDITIONAL CONSTRAINTS

Activate when: working in `languagebee/` files OR file has `// @languagebee-mode`.

```
Word priority:        Tier-0 Foundation Vocabulary FIRST
                      doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md
Learning sequence:    Recognition → Recall → Usage → Confidence (no skipping stages)
Mastery signal:       seen ≥ 3×, correct ≥ 2×, used in sentence ≥ 1×
Skill mapping:        EVERY game maps to EQ or LOGIC sub-skill (never standalone)
Age target:           8-10 concrete operational; ≤ 4 working memory items
Game types (8-10):    Flashcards ✅ | Meaning→Word ✅ | Sentence Building ✅ | Timed ⚠️
Forbidden:            Stars/streaks as motivation; abstract vocabulary; negative scoring
```

Read `doc/languagebee/Language_Games_Final_PRD.md` before ANY LanguageBee implementation.

---

## CONTENT GOLDEN RULE

```
2 questions × per (competency × Bloom level) × per eligible age band
6 sets × per sub-skill × per eligible age band
Coverage verified by content.compliance.test.ts
Gap = compliance failure = DO NOT SHIP

Every question must declare: subSkill + competencyId + bloomLevel + ageBand
```

**Bloom × Age gate matrix:**

| Age Band | Allowed Bloom Levels |
|----------|----------------------|
| 3-5 | REMEMBER, UNDERSTAND |
| 5-7 | + APPLY |
| 8-10 | + ANALYZE |
| 11-13 | + EVALUATE |
| 14-17 | + CREATE |

---

## TESTING CONTRACT

Every module ships 6 test files:
- `engine.test.ts` — core logic, pure functions
- `ageBand.test.ts` — age-gate compliance
- `stateTransitions.integration.test.ts` — session state machine
- `content.compliance.test.ts` — question coverage per sub-skill + Bloom + age
- `pedagogyRules.compliance.test.ts` — commandments enforcement
- `questionSetContinuity.integration.test.ts` — no repeats, continuity

**Priority:** P0 compliance → P0 age safety → P1 logic → P2 integration  
Failing compliance = module does **NOT** ship.

Testing pyramid: 60-70% unit (Vitest) | 20-30% integration | 5-10% E2E (Playwright)

---

## KEY TABLES IN SUPABASE

```
child_profiles      — children (sub-profiles, no email, no auth)
session_answers     — every answer (context + source + class_id)
mastery_records     — bloom mastery per child per sub_skill
age_band_history    — every band change (audit trail)
consent_records     — GDPR consent per user per type
session_windows     — free tier 30-min daily tracking
auth_sessions       — device tracking for multi-device
parent_pins         — hashed PINs (server-side only, never in browser)
audit_logs          — SystemAdmin actions (append-only, immutable)
```

---

## CURRENT SPRINT STATUS

```
Sprint K1 (COMPLETE ✅):
  ✅ RegulationAnchor.tsx           — 5 age-band variants, no skip button
  ✅ ChildFirstSessionFlow.tsx      — regulation → Q2(stranger+REMEMBER) → Q3(reflection)
  ✅ bloomGatingService.ts          — isBloomAllowedForAge()
  ✅ ThinkFeelGame.tsx              — first-session gate
  ✅ child_profiles migration       — regulation_score, session_count, is_minor, deleted_at

Sprint K2 (COMPLETE ✅):
  ✅ masteryRecordsService.ts       — server-side, reads ALL contexts without filter
  ✅ ageBandProgressionService.ts   — 80% proficient → promote; 2+ struggling → demote
  ✅ ChildProfileSelector.tsx       — NO cross-child score comparisons
  ✅ mastery_records migration      — bloom mastery per child per sub_skill
  ✅ age_band_history migration     — audit trail for every band change
  ✅ api/session-end.ts             — Vercel function, Promise.allSettled (non-blocking)

Sprint K3 (COMPLETE ✅):
  ✅ FTUECloudSync.ts refactor      — IStoragePort migration (no raw localStorage)
                                      Auth token passed to all API calls
                                      FTUECloudSync.setStorage() for DI / test injection
  ✅ useFtueAutoSkip hook           — extracted PIN/re-entry/verification from FTUEFlow
                                      fetchServerPinStatus pure async helper (CC ≤ 3)
                                      completeFtueForParent pure helper
  ✅ useFtueStepHandlers split      — Strategy pattern composition:
                                      useParentFtueHandlers (parent + common)
                                      useTeacherFtueHandlers (teacher)
  ✅ ParentPinSetup.tsx i18n        — all UI text uses uiStrings[lang].common.ftue.parentPin
                                      All 6 locales updated (en, hi, es, de, fr, ar)
  ✅ FTUEFlow line-count split      — 486 → 230 lines (3 useEffect blocks → useFtueAutoSkip)
  ✅ useFTUECloudSync.ts            — session.access_token passed to save/load/retry
  ✅ copilot-instructions.md        — Clean architecture, SOLID/DRY/KISS/YAGNI,
                                      Enums/constants, IStoragePort, pre-ship checklist

Sprint K4 (NEXT):
  ⬜ PlayerProfile.tsx refactor     — split 601-line monolith → SOLID/DRY sub-components
  ⬜ safeLocalStorage utility       — replace remaining try/catch blocks outside IStoragePort
  ⬜ roleService.ts                 — Strategy pattern for role routing (post-FTUE)
  ⬜ usePinGatedAction hook         — state machine replacing 3 correlated vars
  ⬜ FTUEStepRenderer refactor      — split CC=29 into ParentFTUESteps/TeacherFTUESteps/KidFTUESteps
  See doc/architecture/03_FRONTEND_ENGINEERING/README.md for component rules
```

---

## OUTPUT FORMAT FOR EVERY CODE RESPONSE

```
=== ALIGNMENT CHECK ===
Commandments: [which of the 10 apply and how]
Age band: [target age band]
Role context: [who sees this — child / parent / teacher / admin]
TTS: [auto-play | tap-to-hear | not applicable]
Write order: [localStorage → IndexedDB → Supabase | cloud-first | demo localStorage only]
GDPR: [any consent checks required — yes/no + what]

=== CODE ===
[filepath and implementation — no `any`, no magic strings, no shame language]

=== TESTS ===
[required unit + compliance test cases with file paths]

=== OUT OF SCOPE ===
[what was deliberately not implemented and why]
```

