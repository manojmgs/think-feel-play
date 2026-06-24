# PLATFORM RUNTIME ARCHITECTURE — Design & Migration Plan

## Principal Architecture Decision Record  
**Date:** May 27, 2026  
**Status:** Approved — Implementation Phase 1 In Progress  
**Scope:** Platform-wide runtime refactoring

---

## 1. EXECUTIVE SUMMARY

ThinkFeelGameView.tsx has become a **god component** (260+ lines, 11 hooks, 30+ state vars) that orchestrates module lifecycle, rendering, reflection, regulation, telemetry, offline, and mobile concerns in one file. This architecture cannot scale as more modules are added.

**Solution:** A layered runtime architecture where:
- Modules focus on **gameplay only**
- The **runtime** handles all cross-cutting concerns
- Modules communicate via **typed SDK hooks** (not custom wiring)
- Configuration via **manifests** (not conditional branching)

---

## 2. ARCHITECTURE TREE (New)

```
apps/web/src/
├── runtime/                         ← NEW: Platform Runtime Layer
│   ├── index.ts                     ← Barrel export
│   ├── types.ts                     ← All runtime type definitions
│   │
│   ├── GameRuntime.ts               ← State machine (reducer + actions)
│   ├── useGameRuntime.ts            ← React hook for the runtime state machine
│   ├── SessionShell.tsx             ← Universal session wrapper component
│   ├── ModuleRenderer.tsx           ← Manifest-driven module loader
│   │
│   ├── RegulationRuntime.ts         ← Regulation lifecycle + config
│   ├── ReflectionRuntime.ts         ← Reflection triggers + prompt bank
│   ├── TelemetryRuntime.ts         ← Event catalog + PII stripping
│   ├── OfflineRuntime.ts            ← Write order + retry + snapshots
│   ├── MobileRuntime.ts             ← Device detection + budgets + layout
│   │
│   ├── sdk/                          ← Module SDK (hooks for modules)
│   │   ├── index.ts
│   │   ├── useModuleSession.ts      ← Session lifecycle
│   │   ├── useModuleTelemetry.ts    ← Event tracking
│   │   ├── useModuleReflection.ts   ← Reflection triggers
│   │   ├── useModuleOffline.ts      ← Offline persistence
│   │   ├── useModuleAge.ts          ← Age adaptation
│   │   ├── useModuleMobile.ts       ← Mobile governance
│   │   ├── useModuleTTS.ts          ← Text-to-speech
│   │   └── useModuleAccessibility.ts ← Screen reader + focus
│   │
│   ├── content/                      ← Content generation readiness
│   │   └── ContentSchema.ts         ← Validation + generation targets
│   │
│   └── examples/                     ← Reference implementations
│       └── LogicDetectivesSDKExample.tsx
│
├── components/game/
│   ├── _platform/                    ← EXISTING (unchanged)
│   │   ├── registry/                 ← ModuleManifest + ModuleRegistry
│   │   ├── interfaces/               ← IQuestionEngine, IReflectionGate
│   │   ├── types/                    ← ageBands, skillPillar, mastery
│   │   └── BaseGameModule.ts
│   │
│   ├── ThinkFeelGameView.tsx         ← CURRENT (legacy — migrate gradually)
│   ├── ThinkFeelGameView.v2.tsx      ← TARGET (thin shell — 80 lines)
│   │
│   ├── think-feel/                   ← Module (unchanged internally)
│   ├── logic-detectives/             ← Module (unchanged internally)
│   ├── languagebee/                  ← Module (unchanged internally)
│   └── ...
│
├── tokens.ts                         ← EXISTING DI tokens
├── bootstrap.ts                      ← EXISTING composition root
└── hooks/
    ├── useService.ts                 ← EXISTING DI hook
    └── useSessionEngineSync.ts       ← EXISTING (will be replaced by SDK)
```

---

## 3. LAYER ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER INTERFACE LAYER                          │
│  ThinkFeelGameView.v2.tsx (thin shell — module selection only)    │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                     RUNTIME ORCHESTRATION                         │
│                                                                   │
│  ┌──────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │ Session  │  │   Module     │  │    Game      │               │
│  │  Shell   │  │  Renderer    │  │   Runtime    │               │
│  └────┬─────┘  └──────┬───────┘  └──────┬───────┘               │
│       │                │                  │                       │
│       ▼                ▼                  ▼                       │
│  ┌─────────────────────────────────────────────────────────┐     │
│  │              SUB-RUNTIMES (cross-cutting)                │     │
│  │  Regulation │ Reflection │ Telemetry │ Offline │ Mobile  │     │
│  └─────────────────────────────────────────────────────────┘     │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      MODULE SDK LAYER                             │
│                                                                   │
│  useModuleSession  │  useModuleReflection  │  useModuleTelemetry │
│  useModuleOffline  │  useModuleAge         │  useModuleMobile    │
│  useModuleTTS      │  useModuleAccessibility                     │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      MODULE LAYER (Gameplay)                      │
│                                                                   │
│  think-feel/  │  logic-detectives/  │  languagebee/  │  yoga/    │
│  Each module uses SDK hooks — zero platform wiring required      │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE LAYER                           │
│                                                                   │
│  ServiceContainer  │  IStoragePort  │  IEventBusPort  │ ITTSPort │
│  SessionEngine     │  ContentRegistry  │  MasteryStore           │
│  SyncEngine        │  ConnectivityAdapter                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. MODULE MANIFEST V2 — Extended Contract

The existing `ModuleManifest` handles registration and lazy-loading.  
`ModuleRuntimeConfig` (new) adds runtime behavior:

```typescript
// Each module exports BOTH:
export const manifest: ModuleManifest = { ... };        // Registration (existing)
export const runtimeConfig: ModuleRuntimeConfig = { ... }; // Runtime behavior (new)
```

**ModuleRuntimeConfig shape:**
```typescript
interface ModuleRuntimeConfig {
  moduleId: string;

  reflection: {
    afterConsecutiveLow: 3;     // Trigger after 3 bad answers
    atSessionEnd: true;         // Always reflect at end
    atQuestionIndices: [5];     // Midpoint reflection
  };

  telemetryEvents: [            // Allowlisted custom events
    'think-feel:scenario_started',
    'think-feel:consequence_shown',
  ];

  offline: {
    fullOffline: true;          // Can play without network
    requiredCache: ['questions', 'scenarios'];
    maxQueuedSessions: 10;
  };

  mobile: {
    minScreenWidth: 320;
    requiresLandscape: false;
    minTouchTarget: 48;
    animationTier: null;        // Use device default
  };

  accessibility: {
    ttsRequired: true;          // For ages 3-7 (auto-enforced)
    screenReaderSupport: true;
    highContrastMode: true;
    reducedMotionSafe: true;
  };

  contentSchema: {
    moduleId: 'think-feel';
    subSkills: ['EQ_EMPATHY', 'EQ_SELF_AWARENESS'];
    bloomLevels: ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE'];
    questionTypes: ['choice', 'scenario', 'consequence'];
    ageBands: ['3-5', '5-7', '8-10', '11-13', '14-17'];
    minQuestionsPerCell: 6;
  };
}
```

---

## 5. SDK ARCHITECTURE — What Modules Get

| SDK Hook | What It Provides | Replaces |
|----------|-----------------|----------|
| `useModuleSession` | Start/submit/end with SessionEngine | useSessionEngineSync + useGameSessionSaver |
| `useModuleTelemetry` | Track events (validated, PII-stripped) | Manual eventBus.publish calls |
| `useModuleReflection` | Trigger evaluation (contract-driven) | Custom shouldShowReflection logic |
| `useModuleOffline` | Snapshots + progress save/load | Manual localStorage + syncQueue |
| `useModuleAge` | Touch targets, font size, bloom gates | Scattered age-if checks |
| `useModuleMobile` | Animation budget, layout, orientation | No existing equivalent |
| `useModuleTTS` | Age-appropriate speak (blocking rules) | Manual TTS wiring |
| `useModuleAccessibility` | Announce, focus, ARIA helpers | No existing equivalent |

**A new module needs ONLY:**
```typescript
import { useModuleSession, useModuleAge, useModuleTTS } from '@/runtime/sdk';

export default function NewModule({ playerAge, profileId, onComplete }: GameModuleProps) {
  const session = useModuleSession('new-module');
  const age = useModuleAge(playerAge);
  const tts = useModuleTTS(playerAge);

  // ... your gameplay code only
}
```

---

## 6. MIGRATION PLAN — 4 Phases (No Big Bang)

### Phase 1: Foundation (Week 1-2) ✅ CURRENT
- [x] Create runtime/ directory structure
- [x] Implement GameRuntime state machine
- [x] Implement SessionShell component
- [x] Implement all SDK hooks
- [x] Implement sub-runtimes (regulation, reflection, telemetry, offline, mobile)
- [x] Implement ModuleRenderer
- [x] Implement ContentSchema validation
- [x] Create ThinkFeelGameView.v2 (target state)
- [x] Create example module using SDK

### Phase 2: Parallel Run (Week 3-4)
- [ ] Wire `ModuleRenderer` into existing routing (behind feature flag)
- [ ] Migrate ONE simple module (yoga) to use full SDK
- [ ] Run both old and new paths in parallel (A/B test)
- [ ] Validate: same behavior, same telemetry, same offline resilience
- [ ] Add runtime config to each existing manifest

### Phase 3: Module Migration (Week 5-8)
- [ ] Migrate modules one-by-one (simplest → most complex):
  1. yoga/ (simplest — single screen, no questions)
  2. tower-hanoi/ (state machine, no reflection)
  3. sudoku/ (self-contained)
  4. clock-master/ (time-based)
  5. santa-delivery/ (multi-step)
  6. logic-detectives/ (questions + scenarios)
  7. languagebee/ (complex — 5 sub-games)
  8. think-feel/ (most complex — legacy orchestration)
- [ ] Each migration: swap internal wiring to SDK, keep external API same
- [ ] Run compliance tests after each migration

### Phase 4: God Component Removal (Week 9-10)
- [ ] Replace ThinkFeelGameView.tsx with .v2 version
- [ ] Remove legacy hooks (useThinkFeelGameState, useThinkFeelProfileFlow, etc.)
- [ ] Remove buildThinkFeelShellProps.ts
- [ ] Remove renderThinkFeelGuardView.ts
- [ ] Remove ThinkFeelGameShell.tsx (replaced by SessionShell)
- [ ] Remove old routes/ directory (replaced by ModuleRenderer routing)
- [ ] Final compliance + E2E test pass

---

## 7. STRATEGY: MIGRATING AWAY FROM GOD COMPONENTS

### The Problem (Current)

```
ThinkFeelGameView.tsx (260 lines)
├── 11 hooks composed inline
├── 30+ state variables destructured
├── Profile logic (create/select/demo)
├── Game setup (difficulty/questions)
├── Answer handling (scoring/feedback)
├── Mode handling (scenario/consequence/sudoku)
├── Navigation (phase transitions)
├── Session sync (SessionEngine)
├── Playtime tracking (free tier)
├── Session window (timeout)
├── Guard views (first session)
├── Shell props assembly (100+ props)
└── Conditional rendering (4 early returns)
```

### The Solution (Incremental)

**Step 1:** Extract concerns into runtime (DONE)
```
Runtime handles:
├── Regulation (RegulationRuntime)
├── Reflection (ReflectionRuntime)
├── Telemetry (TelemetryRuntime)
├── Offline (OfflineRuntime)
├── Mobile (MobileRuntime)
├── Session lifecycle (GameRuntime)
└── Module loading (ModuleRenderer)
```

**Step 2:** Modules adopt SDK (one at a time)
```
Module internals use:
├── useModuleSession (instead of useSessionEngineSync + custom handlers)
├── useModuleReflection (instead of custom reflection logic)
├── useModuleAge (instead of age-if checks)
└── useModuleTTS (instead of manual TTS wiring)
```

**Step 3:** View layer becomes thin
```
ThinkFeelGameView.v2 (80 lines):
├── Read profile
├── Show module grid
├── Delegate to ModuleRenderer
└── That's it
```

### Key Principle: No Big Bang Rewrite

Every step is:
- Backwards-compatible (old code keeps working)
- Testable (SDK hooks have their own tests)
- Reversible (feature flags control new vs old path)
- Incremental (one module at a time)

---

## 8. MOBILE-FIRST GOVERNANCE RULES

| Rule | Enforcement | How |
|------|------------|-----|
| Touch targets ≥ 48px (64px for ages 3-5) | `useModuleAge().minTouchTarget` | Runtime provides correct value per age |
| Portrait-first | `MobileRuntime.requestPortraitLock()` | Called on session start |
| Max 4 items for ages 3-7 | `useModuleAge().maxChoices` | Module respects limit |
| Animation budget per tier | `useModuleMobile().animationBudget` | Module checks before animating |
| Feedback < 3s for ages 5-7 | `useModuleAge().feedbackTiming.maxDelayMs` | Module enforces timing |
| Font size per age | `useModuleAge().fontSize` | Module applies dynamically |
| Layout contract | `useModuleMobile().layout.maxContentWidth` | Module constrains width |
| Low-end support (720p, 2GB) | `detectDeviceProfile().tier === 'low'` | Budget reduces animations |
| Reduced motion safe | `useModuleMobile().prefersReducedMotion` | Module disables animations |

---

## 9. PERFORMANCE RISK ANALYSIS

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| SDK hooks add re-render overhead | LOW | LOW | Hooks use useRef for non-visual state; useMemo for derived |
| Lazy module loading adds latency | LOW | MEDIUM | Pre-load next-likely module during regulation phase |
| Runtime reducer causes stale closures | MEDIUM | LOW | useReducer pattern avoids stale state |
| Multiple useEffect in SDK hooks | LOW | LOW | Each is focused and independent; no cascading |
| ContentSchema validation blocking UI | LOW | LOW | Validation runs at build time, not runtime |
| Device detection on every render | LOW | LOW | useMemo + external store pattern caches result |

---

## 10. ARCHITECTURAL TRADEOFFS

| Decision | Tradeoff | Rationale |
|----------|----------|-----------|
| Runtime as hooks (not context) | Each module re-creates hook instances | Avoids global context thrashing; hooks are cheap |
| Reducer pattern for GameRuntime | More boilerplate than useState | Deterministic state machine; testable with plain functions |
| SDK hooks in app/ (not packages/) | Not shared across hypothetical other apps | Avoids premature package extraction; one app today |
| Content validation at build time | Not real-time for AI generation | Runtime validation only for imported content; AI pipeline validates separately |
| No Redux/Zustand | Less tooling (devtools, middleware) | DI container + useReducer is sufficient; no external dep |
| Manifest v1 + RuntimeConfig (separate) | Two things to export per module | Keeps existing manifest stable; new config is opt-in |
| SessionShell wraps (not replaces) module | Slightly deeper component tree | Clean separation; module has no awareness of shell |

---

## 11. CONTENT-GENERATION READINESS

The `ContentSchema.ts` provides:
- **Typed question structure** (`ContentQuestion`) — AI targets this exact shape
- **Validation function** (`validateQuestion`) — rejects shame, checks bloom gates
- **Question set structure** (`ContentQuestionSet`) — 6 per set, versioned
- **Generation targets** (`enumerateGenerationTargets`) — maps the full matrix of needed content

### AI Content Pipeline (Architecture Ready, Not Implemented)

```
AI generates JSON → validateQuestion() → validateQuestionSet()
    ↓ if passes
ContentRegistry.register(questionSet)
    ↓
Available to SessionEngine.nextQuestion()
```

What's needed to activate:
1. Create prompt template (doc/AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md)
2. Wire generation script (scripts/ai-content-generate.ts)
3. Create human review UI
4. Connect to ContentRegistry loader

---

## 12. FILES CREATED IN THIS IMPLEMENTATION

| File | Purpose | Lines |
|------|---------|:-----:|
| `runtime/types.ts` | All runtime type definitions | ~160 |
| `runtime/GameRuntime.ts` | State machine reducer | ~130 |
| `runtime/useGameRuntime.ts` | React hook for runtime | ~130 |
| `runtime/SessionShell.tsx` | Universal session wrapper | ~180 |
| `runtime/ModuleRenderer.tsx` | Manifest-driven loader | ~100 |
| `runtime/RegulationRuntime.ts` | Regulation contracts | ~130 |
| `runtime/ReflectionRuntime.ts` | Reflection system | ~180 |
| `runtime/TelemetryRuntime.ts` | Event catalog + safety | ~130 |
| `runtime/OfflineRuntime.ts` | Write order + retry | ~170 |
| `runtime/MobileRuntime.ts` | Device + budgets + layout | ~170 |
| `runtime/sdk/index.ts` | SDK barrel export | ~15 |
| `runtime/sdk/useModuleSession.ts` | Session lifecycle hook | ~130 |
| `runtime/sdk/useModuleTelemetry.ts` | Telemetry hook | ~70 |
| `runtime/sdk/useModuleReflection.ts` | Reflection hook | ~100 |
| `runtime/sdk/useModuleOffline.ts` | Offline hook | ~110 |
| `runtime/sdk/useModuleAge.ts` | Age adaptation hook | ~80 |
| `runtime/sdk/useModuleMobile.ts` | Mobile governance hook | ~70 |
| `runtime/sdk/useModuleTTS.ts` | TTS hook | ~100 |
| `runtime/sdk/useModuleAccessibility.ts` | A11y hook | ~80 |
| `runtime/content/ContentSchema.ts` | Content validation | ~200 |
| `runtime/examples/LogicDetectivesSDKExample.tsx` | Reference impl | ~140 |
| `runtime/index.ts` | Master barrel | ~80 |
| `ThinkFeelGameView.v2.tsx` | Target thin shell | ~110 |
| **TOTAL** | | **~2,760** |

---

## 13. WHAT'S PRESERVED (Not Changed)

- `_platform/registry/` — ModuleManifest + ModuleRegistry (untouched)
- `_platform/BaseGameModule.ts` — Template method (untouched)
- `tokens.ts` — DI tokens (untouched)
- `bootstrap.ts` — Composition root (untouched)
- `packages/pedagogy/` — SessionEngine (untouched)
- `packages/shared/ports/` — All ports (untouched)
- All existing module code (think-feel/, logic-detectives/, etc.)
- All existing tests
- All existing routing

**The new runtime is ADDITIVE — nothing breaks until you choose to migrate.**

---

## 14. NEXT STEPS (Ordered)

1. **Add unit tests** for all runtime pure functions (reducers, validators, selectors)
2. **Wire ModuleRenderer** into existing route tree (behind feature flag)
3. **Migrate yoga module** as pilot (simplest module)
4. **Validate** telemetry parity, offline parity, regulation parity
5. **Migrate remaining modules** (tower-hanoi → sudoku → ... → think-feel)
6. **Replace ThinkFeelGameView** with v2 when all modules migrated
7. **Remove legacy code** (old hooks, old shell, old routes)

---

*This is a living document. Update as migration progresses.*
