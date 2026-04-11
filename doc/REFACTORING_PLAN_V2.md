# 🏗️ Modular Hexagonal Architecture — Refactoring Plan v2

**Status:** In Progress — Phase 0 ✅ Phase 1 ✅ Phase 2 ✅ Phase 3 ✅ Phase 5 🔄 (Identity ✅, Sessions ✅, Assignments ✅, Analytics ✅) Phase 6 🔄  
**Created:** April 9, 2026  
**Principles:** GoF Design Patterns · SOLID · DRY · Low Cyclomatic & Cognitive Complexity  
**Goal:** Make every module pluggable — standalone or SaaS-bundled

---

## Table of Contents

1. [Current State Audit](#1-current-state-audit)
2. [Identified Problems](#2-identified-problems)
3. [Target Architecture](#3-target-architecture)
4. [Design Patterns Map](#4-design-patterns-map)
5. [Phase 0 — Foundation: Package Architecture](#phase-0--foundation-package-architecture)
6. [Phase 1 — Domain Layer: Ports & Adapters at App Level](#phase-1--domain-layer-ports--adapters-at-app-level)
7. [Phase 2 — Break the God Classes](#phase-2--break-the-god-classes)
8. [Phase 3 — Dependency Injection Container](#phase-3--dependency-injection-container)
9. [Phase 4 — SaaS / Multi-Tenant Readiness](#phase-4--saas--multi-tenant-readiness)
10. [Phase 5 — Backend Hexagonal Architecture](#phase-5--backend-hexagonal-architecture)
11. [Phase 6 — Quality Gates](#phase-6--quality-gates)
12. [Dependency Graph](#dependency-graph)
13. [Open Decisions](#open-decisions)

---

## 1. Current State Audit

### Monorepo Layout (pnpm workspaces)

```
pequeMente/
├── apps/
│   ├── api/          # Express.js backend (MariaDB + Sequelize)
│   │   └── src/
│   │       ├── app.ts               # 280-line monolith (CORS, rate-limit, routes, DB, server start)
│   │       ├── routes/              # 14 route files (analytics, assignments, dev, ftue, languagebee, ...)
│   │       ├── services/            # 9 service files (UserService, ParentPinService, ...)
│   │       ├── models/              # 24 Sequelize models (direct coupling)
│   │       ├── middleware/          # authMiddleware, errorHandler
│   │       └── config/             # database.ts, firebase-admin.ts
│   ├── web/          # React 18 + Vite SPA
│   │   └── src/
│   │       ├── components/game/_platform/   # ← GOOD: ports, interfaces, registry
│   │       ├── services/                    # 40+ flat service files
│   │       ├── rules/RuleEngine.ts          # 821-line God Class
│   │       ├── contexts/                    # 3 overlapping Auth contexts
│   │       └── config/                      # 15 files, 5 skill-taxonomy variants
│   └── worker/       # Empty — future background jobs
├── packages/
│   ├── shared/       # Only types/question + questionSchema.json
│   ├── pedagogy/     # ❌ Empty
│   ├── config/       # ❌ Empty
│   ├── db/           # ❌ Empty
│   └── firebase/     # ❌ Empty
└── src/config/       # Root-level legacy (skillTaxonomy.runtime.ts)
```

### What's Working Well

| Area | Status |
|------|--------|
| `_platform/ports/` | ✅ Clean ISP-compliant interfaces (IAnalyticsPort, IStoragePort, IEventBusPort, etc.) |
| `_platform/interfaces/` | ✅ GoF Strategy pattern (IQuestionEngine, IEvaluator, IReflectionGate, IMasteryTracker) |
| `_platform/registry/` | ✅ Singleton Factory (ModuleRegistry + ModuleManifest) |
| `_platform/types/` | ✅ Clean value objects (EvaluationResult, UnifiedSession, MasteryRecord) |
| `services/ruleEngine/` | ✅ Partially decomposed (MetricsCalculator, ScoreAggregator, TrendAnalyzer, InsightGenerator, SubSkillEvaluator) |

---

## 2. Identified Problems

| # | Problem | SOLID Violation | Severity |
|---|---------|-----------------|----------|
| 1 | **God Class**: `RuleEngine.ts` — 821 lines, 7+ responsibilities | SRP, OCP | 🔴 Critical |
| 2 | **God Class**: `app.ts` — 280 lines, 5 responsibilities | SRP | 🟡 High |
| 3 | **Empty packages**: pedagogy, config, db, firebase declared but empty | — | 🟡 High |
| 4 | **5 overlapping skill taxonomy files** in `apps/web/src/config/` | DRY | 🟡 High |
| 5 | **3 duplicate Auth contexts** (AuthContext + AuthContextRefactored + AuthCore) | DRY, SRP | 🟡 High |
| 6 | **Direct localStorage access** in RuleEngine and services | DIP | 🟡 High |
| 7 | **No Repository pattern** in backend — route handlers call Sequelize directly | DIP, SRP | 🟡 High |
| 8 | **No DI container** — services self-instantiate dependencies | DIP | 🟠 Medium |
| 9 | **Platform kernel game-only** — ports/interfaces not app-wide | — | 🟠 Medium |
| 10 | **No tenant isolation** — nothing prepares for multi-tenant SaaS | — | 🟠 Medium |
| 11 | **40+ flat service files** — no grouping by bounded context | SRP | 🟠 Medium |
| 12 | **Missing TTS infrastructure** — referenced in ARCHITECT.md, not implemented | — | 🟠 Medium |
| 13 | **High cyclomatic complexity** in `getAdaptiveRecommendation` (6+ branches) | — | 🟠 Medium |

---

## 3. Target Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        packages/ (shared layer)                         │
├────────────────┬───────────────┬───────────────┬────────────────────────┤
│ @pq/shared     │ @pq/config    │ @pq/pedagogy  │ @pq/db                │
│ • Domain types │ • Skill       │ • Rule Engine │ • Connection factory   │
│ • Port ifaces  │   Taxonomy    │   Strategies  │ • Repository ifaces    │
│ • Zod schemas  │ • Age bands   │ • Mastery     │ • Migration helpers    │
│ • DI container │ • Feature     │   algorithms  │                        │
│ • Repo ifaces  │   flags       │ • Pattern     │ @pq/firebase           │
│ • Tenant types │ • Game config │   detection   │ • Auth adapter factory │
│                │ • TTS config  │               │ • Admin init           │
└────────────────┴───────────────┴───────────────┴────────────────────────┘
                             ▲ depends on
┌─────────────────────────────────────────────────────────────────────────┐
│                        apps/ (application layer)                        │
├───────────────────────────┬──────────────────────┬──────────────────────┤
│ apps/web                  │ apps/api             │ apps/worker          │
│ ┌───────────────────────┐ │ ┌──────────────────┐ │ ┌──────────────────┐ │
│ │ bootstrap.ts          │ │ │ bootstrap.ts     │ │ │ bootstrap.ts     │ │
│ │ (composition root)    │ │ │ (comp. root)     │ │ │ (comp. root)     │ │
│ └───────────┬───────────┘ │ └────────┬─────────┘ │ └────────┬─────────┘ │
│     ┌───────▼───────┐     │ ┌────────▼────────┐  │ ┌────────▼────────┐  │
│     │   infra/      │     │ │  infra/         │  │ │  handlers/      │  │
│     │ Adapters for: │     │ │ Sequelize repos │  │ │ Event consumers │  │
│     │ • Auth        │     │ │ Firebase adapter│  │ │                 │  │
│     │ • Storage     │     │ │ Express routes  │  │ └─────────────────┘  │
│     │ • TTS         │     │ └─────────────────┘  │                      │
│     │ • EventBus    │     │ ┌─────────────────┐  │                      │
│     └───────────────┘     │ │  application/   │  │                      │
│     ┌───────────────┐     │ │ Use-case srvcs  │  │                      │
│     │ components/   │     │ └─────────────────┘  │                      │
│     │ game/_platform│     │ ┌─────────────────┐  │                      │
│     │ (ModuleReg.)  │     │ │  domain/        │  │                      │
│     └───────────────┘     │ │ Entities+Events │  │                      │
│                           │ └─────────────────┘  │                      │
└───────────────────────────┴──────────────────────┴──────────────────────┘
```

### Dependency Rule (Strict)

```
domain/ → depends on → NOTHING (pure types + logic)
application/ → depends on → domain/ + port interfaces
infrastructure/ → depends on → application/ + domain/ + external libs
packages/ → depends on → NOTHING external to the monorepo
apps/worker → depends on → packages/ only
```

---

## 4. Design Patterns Map

| Pattern | Where Applied | Phase |
|---------|---------------|-------|
| **Strategy** | AdaptiveDifficultyStrategy, PatternDetectionStrategy, AgeBandAdvisor, TTSStrategy (WebSpeech vs ElevenLabs), AuthStrategy | 1, 2 |
| **Facade** | RuleEngine (thin delegation to strategies), RuleEngine unified API in `services/ruleEngine/index.ts` | 2 |
| **Factory / Abstract Factory** | ModuleRegistry (exists), ServiceContainer, GameModuleFactory | 0, 3 |
| **Singleton** | ModuleRegistry (exists), ServiceContainer, EventBus | 0, 3 |
| **Observer** | IEventBusPort → InMemoryEventBus, DomainEventBus (backend) | 1, 5 |
| **Adapter** | BrowserStorageAdapter, FirebaseAuthAdapter, SequelizeUserRepository, WebSpeechTTSAdapter, ElevenLabsTTSAdapter | 1, 5 |
| **Template Method** | IGameModule lifecycle → BaseGameModule abstract class | 2 |
| **Decorator** | LoggingDecorator(ISessionPort), CachingDecorator(IStoragePort), RetryDecorator(ICloudSyncPort) | 3 |
| **Command** | OfflineWriteCommand queue (queue writes, flush on reconnect) | 3 |
| **Chain of Responsibility** | Middleware composer (CORS → rate-limit → auth → tenant → handler) | 2, 4 |
| **State** | IReflectionGate.reduce() — pure state machine (exists) | — |
| **Repository** | IUserRepository, IProfileRepository, ISessionRepository (backend) | 1, 5 |

---

## Phase 0 — Foundation: Package Architecture

> **Objective:** Populate empty workspace packages so every app imports from a single source of truth — zero behavior change.

**Size:** S · **Risk:** Low · **Dependencies:** None

### Step 0.1 — Consolidate Skill Taxonomy into `packages/config/`

Move the 5 overlapping files into one canonical location:

| Current Location | Target Location |
|-----------------|-----------------|
| `apps/web/src/config/skillsConfig.ts` | `packages/config/src/skills/skillsConfig.ts` |
| `apps/web/src/config/skillRegistry.ts` | `packages/config/src/skills/skillRegistry.ts` |
| `apps/web/src/config/skillTaxonomy.ts` | `packages/config/src/skills/skillTaxonomy.ts` |
| `apps/web/src/config/skillTaxonomy.runtime.ts` | `packages/config/src/skills/skillTaxonomy.runtime.ts` |
| `apps/web/src/config/skillTaxonomyRuntime.ts` | **DELETE** (duplicate) |
| `src/config/skillTaxonomy.runtime.ts` | **DELETE** (root legacy) |

Update build script `scripts/generate-skill-taxonomy-runtime.mjs` to output into `packages/config/src/skills/`.

Create barrel: `packages/config/src/skills/index.ts` re-exports all.

### Step 0.2 — Populate `packages/config/` with Shared Config

| File | Target |
|------|--------|
| `apps/web/src/config/ageBands.ts` | `packages/config/src/ageBands.ts` |
| `apps/web/src/config/featureFlags.ts` | `packages/config/src/featureFlags.ts` |
| `apps/web/src/config/appConfig.ts` | `packages/config/src/appConfig.ts` |
| `apps/web/src/config/questionConfig.ts` | `packages/config/src/questionConfig.ts` |
| `apps/web/src/config/gameConfig.ts` | `packages/config/src/gameConfig.ts` |
| `apps/web/src/config/supportedLocales.ts` | `packages/config/src/supportedLocales.ts` |

Both `apps/web` and `apps/api` import from `@pequemente/config`.

### Step 0.3 — Expand `packages/shared/` with Cross-App Types

Move `services/ruleEngine/types.ts` metrics types into `packages/shared/src/types/metrics.ts` so backend and worker can consume them.

Add Zod schemas alongside types:
```
packages/shared/src/
├── types/          # ← existing + metrics, tenant
├── schemas/        # ← existing questionSchema + new profile, session schemas
└── index.ts
```

### Step 0.4 — Populate `packages/db/`

```
packages/db/src/
├── connection.ts    # ← moved from apps/api/src/config/database.ts
├── index.ts         # exports: sequelize, testConnection
└── migrations/      # future: migration scripts
```

### Step 0.5 — Populate `packages/firebase/`

```
packages/firebase/src/
├── admin.ts         # ← moved from apps/api/src/config/firebase-admin.ts
├── client.ts        # ← moved from apps/web/src/config/firebase.ts
├── index.ts         # environment-aware factory
```

### Step 0.6 — Update All Import Paths

- Update `tsconfig.json` paths in `apps/web`, `apps/api`, and root
- Run full build to verify
- Update any CI scripts that reference old paths

---

## Phase 1 — Domain Layer: Ports & Adapters at App Level

> **Objective:** Elevate the existing `_platform/` ports pattern from game-only to application-wide, and create backend repository interfaces.

**Size:** M · **Risk:** Medium · **Dependencies:** Phase 0

### Step 1.1 — Create App-Wide Port Interfaces

Create `packages/shared/src/ports/`:

```typescript
// IAuthPort.ts
export interface IAuthPort {
  signIn(provider: 'google' | 'email' | 'phone', credentials?: unknown): Promise<AuthResult>;
  signOut(): Promise<void>;
  getToken(): Promise<string | null>;
  onAuthStateChanged(cb: (user: AuthUser | null) => void): () => void;
}

// ITTSPort.ts (new — ARCHITECT.md §20)
export interface ITTSPort {
  speak(text: string, opts: TTSOptions): Promise<void>;
  stop(): void;
  isSpeaking(): boolean;
  getAvailableVoices(language: string): TTSVoice[];
}

// IAIPort.ts (new — ARCHITECT.md §5)
export interface IAIPort {
  generateSuggestion(input: SuggestionInput): Promise<SuggestionOutput>;
  filterForChildSafety(rawOutput: string): string;
}

// INotificationPort.ts
export interface INotificationPort {
  send(notification: Notification): Promise<void>;
  schedule(notification: Notification, at: Date): Promise<void>;
}
```

Promote existing ports from `_platform/`:
- `IStoragePort` → `packages/shared/src/ports/IStoragePort.ts`
- `IEventBusPort` → `packages/shared/src/ports/IEventBusPort.ts`
- `IAnalyticsPort` → `packages/shared/src/ports/IAnalyticsPort.ts`

Keep `_platform/ports/` as re-exports for backward compat.

### Step 1.2 — Create Backend Repository Interfaces

Create `packages/shared/src/repositories/`:

```typescript
// IUserRepository.ts
export interface IUserRepository {
  findByUid(firebaseUid: string): Promise<User | null>;
  findById(id: number): Promise<User | null>;
  create(data: CreateUserDTO): Promise<User>;
  update(id: number, data: UpdateUserDTO): Promise<User>;
}

// IProfileRepository.ts
export interface IProfileRepository {
  findByUserId(userId: number): Promise<Profile[]>;
  findById(id: number): Promise<Profile | null>;
  create(data: CreateProfileDTO): Promise<Profile>;
  update(id: number, data: UpdateProfileDTO): Promise<Profile>;
  delete(id: number): Promise<void>;
}

// ISessionRepository.ts, IAssignmentRepository.ts, IAnalyticsRepository.ts ...
```

### Step 1.3 — Write Adapter Implementations

| Adapter | Implements | Wraps |
|---------|-----------|-------|
| `apps/web/src/infra/FirebaseAuthAdapter.ts` | `IAuthPort` | Current Firebase Auth calls |
| `apps/web/src/infra/WebSpeechTTSAdapter.ts` | `ITTSPort` | Web Speech API |
| `apps/web/src/infra/ElevenLabsTTSAdapter.ts` | `ITTSPort` | ElevenLabs proxy |
| `apps/web/src/infra/BrowserStorageAdapter.ts` | `IStoragePort` | localStorage (promote existing) |
| `apps/web/src/infra/InMemoryEventBus.ts` | `IEventBusPort` | Promote existing |
| `apps/api/src/infra/repos/SequelizeUserRepository.ts` | `IUserRepository` | User model |
| `apps/api/src/infra/repos/SequelizeProfileRepository.ts` | `IProfileRepository` | Profile model |

### Step 1.4 — Merge Duplicate Auth Contexts

Collapse into single `apps/web/src/contexts/AuthContext.tsx`:

| Delete | Keep / Merge Into |
|--------|-------------------|
| `AuthContextRefactored.tsx` | `AuthContext.tsx` |
| `AuthCore.ts` | Inline into AuthContext |
| `contexts/auth/` folder | Inline relevant logic |

New `AuthContext` depends on `IAuthPort` — injected from composition root.

---

## Phase 2 — Break the God Classes

> **Objective:** Split `RuleEngine.ts` (821 lines, 7 responsibilities) and `app.ts` (280 lines) into focused, single-responsibility classes.

**Size:** L · **Risk:** High · **Dependencies:** Phase 1

### Step 2.1 — Extract RuleEngine into Strategy Classes

Create `apps/web/src/rules/strategies/`:

| New File | Extracted From | Lines | Responsibility |
|----------|----------------|-------|----------------|
| `AdaptiveDifficultyStrategy.ts` | `determineNextDifficulty`, `getAvailableDifficulties`, `getNextDifficulty`, `getPreviousDifficulty` | ~120 | Difficulty progression |
| `PatternDetectionStrategy.ts` | `detectPatterns` | ~50 | Thinking pattern detection |
| `AgeBandAdvisor.ts` | `getAgeBandForAge`, `getPreviousAgeBand`, `recommendContentForStruggling`, `getStartingDifficultyForAge`, `getAdaptiveRecommendation` | ~200 | Cross-age-band recommendations |
| `PresetManager.ts` | Preset/override CRUD, `loadOverrides`, `saveOverrides`, `computeAggregates`, `selectPreset`, teacher-override API | ~180 | Preset lifecycle. **Inject `IStoragePort`** instead of `window.localStorage`. |

**Keep** `SubSkillEvaluator` in `services/ruleEngine/` — already extracted.

### Step 2.2 — Refactor RuleEngine into Thin Facade

```typescript
// apps/web/src/rules/RuleEngine.ts — reduced to ~50 lines
import { AdaptiveDifficultyStrategy } from './strategies/AdaptiveDifficultyStrategy';
import { PatternDetectionStrategy } from './strategies/PatternDetectionStrategy';
import { AgeBandAdvisor } from './strategies/AgeBandAdvisor';
import { PresetManager } from './strategies/PresetManager';
import type { IStoragePort } from '@pequemente/shared/ports/IStoragePort';

export class RuleEngine {
  private readonly difficulty: AdaptiveDifficultyStrategy;
  private readonly patterns: PatternDetectionStrategy;
  private readonly ageBand: AgeBandAdvisor;
  private readonly presets: PresetManager;

  constructor(presetsFile: unknown, storage: IStoragePort) {
    this.presets = new PresetManager(presetsFile, storage);
    this.difficulty = new AdaptiveDifficultyStrategy();
    this.patterns = new PatternDetectionStrategy();
    this.ageBand = new AgeBandAdvisor(this.difficulty);
  }

  // Every public method delegates to the appropriate strategy
  determineNextDifficulty(...args) { return this.difficulty.determine(...args); }
  detectPatterns(...args) { return this.patterns.detect(...args); }
  getAdaptiveRecommendation(...args) { return this.ageBand.recommend(...args); }
  // ... etc
}

export const engine = new RuleEngine(presetsJson, browserStorageAdapter);
```

**Backward compat:** All existing call sites (`engine.determineNextDifficulty(...)`) work unchanged.

### Step 2.3 — Split `app.ts` into Composable Units

Create in `apps/api/src/`:

| New File | Responsibility |
|----------|---------------|
| `middleware/cors.ts` | CORS config factory |
| `middleware/rateLimiter.ts` | Rate-limit factory |
| `middleware/requestLogger.ts` | Morgan setup |
| `routes/registry.ts` | Route registration function (`registerRoutes(app)`) |
| `server.ts` | `startServer()` (DB connect + listen) |

Reduced `app.ts` (~30 lines):

```typescript
import express from 'express';
import { configureCors } from './middleware/cors';
import { configureRateLimiter } from './middleware/rateLimiter';
import { configureLogger } from './middleware/requestLogger';
import { registerRoutes } from './routes/registry';
import { errorHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();
  configureCors(app);
  configureRateLimiter(app);
  configureLogger(app);
  app.use(express.json({ limit: '10mb' }));
  registerRoutes(app);
  app.use(errorHandler);
  return app;
}

export const app = createApp();
```

### Step 2.4 — BaseGameModule Abstract Class (Template Method)

```typescript
// apps/web/src/components/game/_platform/BaseGameModule.ts
export abstract class BaseGameModule implements IGameModule {
  abstract readonly manifest: ModuleManifest;

  // Template Method hooks — subclasses override as needed
  onInit?(context: GameContext): void;
  onStart?(session: UnifiedSession): void;
  onPause?(): void;
  onResume?(): void;
  onComplete?(outcome: SessionOutcome): void;
  onCleanup?(): void;
}
```

---

## Phase 3 — Dependency Injection Container

> **Objective:** Introduce a lightweight composition root so all services receive dependencies via constructor — making testing trivial.

**Size:** M · **Risk:** Medium · **Dependencies:** Phases 1 + 2

### Step 3.1 — Create Lightweight DI Container

```typescript
// packages/shared/src/di/ServiceContainer.ts
type Factory<T> = () => T;

class ServiceContainerImpl {
  private factories = new Map<symbol, Factory<unknown>>();
  private singletons = new Map<symbol, unknown>();

  register<T>(token: symbol, factory: Factory<T>): void {
    this.factories.set(token, factory);
  }

  singleton<T>(token: symbol, factory: Factory<T>): void {
    this.register(token, () => {
      if (!this.singletons.has(token)) {
        this.singletons.set(token, factory());
      }
      return this.singletons.get(token)!;
    });
  }

  resolve<T>(token: symbol): T {
    const factory = this.factories.get(token);
    if (!factory) throw new Error(`No binding for ${token.toString()}`);
    return factory() as T;
  }

  reset(): void { /* for tests */ }
}

export const ServiceContainer = new ServiceContainerImpl();
```

**No external DI library** — per team's explicit-code-first style.

### Step 3.2 — Frontend Composition Root

```typescript
// apps/web/src/bootstrap.ts
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import { TOKENS } from './tokens';
import { FirebaseAuthAdapter } from './infra/FirebaseAuthAdapter';
import { BrowserStorageAdapter } from './infra/BrowserStorageAdapter';
import { WebSpeechTTSAdapter } from './infra/WebSpeechTTSAdapter';
import { InMemoryEventBus } from './infra/InMemoryEventBus';

export function bootstrap() {
  ServiceContainer.singleton(TOKENS.Auth, () => new FirebaseAuthAdapter());
  ServiceContainer.singleton(TOKENS.Storage, () => new BrowserStorageAdapter());
  ServiceContainer.singleton(TOKENS.TTS, () => new WebSpeechTTSAdapter());
  ServiceContainer.singleton(TOKENS.EventBus, () => new InMemoryEventBus());
  // ... wire all services
}
```

Expose via React context: `<ServiceProvider container={ServiceContainer}>`.

### Step 3.3 — Backend Composition Root

```typescript
// apps/api/src/bootstrap.ts
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import { TOKENS } from './tokens';
import { SequelizeUserRepository } from './infra/repos/SequelizeUserRepository';
import { SequelizeProfileRepository } from './infra/repos/SequelizeProfileRepository';

export function bootstrap() {
  ServiceContainer.singleton(TOKENS.UserRepo, () => new SequelizeUserRepository());
  ServiceContainer.singleton(TOKENS.ProfileRepo, () => new SequelizeProfileRepository());
  // ... wire application services
}
```

### Step 3.4 — Cross-Cutting Decorators

```typescript
// packages/shared/src/decorators/LoggingDecorator.ts
export function withLogging<T extends object>(target: T, label: string): T {
  return new Proxy(target, {
    get(obj, prop, receiver) {
      const value = Reflect.get(obj, prop, receiver);
      if (typeof value === 'function') {
        return (...args: unknown[]) => {
          console.debug(`[${label}] ${String(prop)}`, args);
          return value.apply(obj, args);
        };
      }
      return value;
    },
  });
}

// Usage in composition root:
ServiceContainer.singleton(TOKENS.SessionPort, () =>
  withLogging(new UnifiedSessionAdapter(storage), 'SessionPort')
);
```

Additional decorators:
- `CachingDecorator` — wraps `IStoragePort` with in-memory TTL cache
- `RetryDecorator` — wraps `ICloudSyncPort` with exponential backoff
- `OfflineQueueDecorator` — Command pattern: queues writes, flushes on reconnect

### Step 3.5 — Migrate Top-10 Coupled Services

Priority order (highest coupling → lowest):

1. `UserService` → constructor accepts `IUserRepository`
2. `storageService` → constructor accepts `IStoragePort`
3. `cloudSyncService` → constructor accepts `ICloudSyncPort` + `IStoragePort`
4. `PlayerRepository` → constructor accepts `IStoragePort`
5. `QuestionHistoryService` → constructor accepts `ISessionRepository`
6. `QuestionPriorityService` → constructor accepts `IStoragePort`
7. `AnalyticsService` → constructor accepts `IAnalyticsPort`
8. `AttemptService` → constructor accepts `IStoragePort`
9. `ParentQuestionService` → constructor accepts `IStoragePort`
10. `TeacherService` → constructor accepts `IUserRepository` + `IProfileRepository`

---

## Phase 4 — SaaS / Multi-Tenant Readiness

> **Objective:** Add tenant context, feature-flag-driven module loading, and per-tenant config so any module can be offered standalone or bundled.

**Size:** L · **Risk:** High · **Dependencies:** Phase 3

### Step 4.1 — Define Tenant Context

```typescript
// packages/shared/src/tenant/TenantContext.ts
export interface TenantContext {
  readonly tenantId: string;
  readonly plan: 'free' | 'premium' | 'school' | 'enterprise';
  readonly enabledModules: readonly string[];    // module IDs from ModuleManifest
  readonly featureOverrides: Record<string, boolean>;
  readonly maxProfiles: number;
  readonly maxStorageMb: number;
}

export const DEFAULT_TENANT: TenantContext = {
  tenantId: 'default',
  plan: 'free',
  enabledModules: ['think-feel', 'logic-detectives'],
  featureOverrides: {},
  maxProfiles: 3,
  maxStorageMb: 50,
};
```

### Step 4.2 — Upgrade Feature Flags to Service

```typescript
// packages/config/src/FeatureFlagService.ts
export class FeatureFlagService {
  constructor(
    private readonly defaults: Record<string, boolean>,
    private readonly tenant: TenantContext,
  ) {}

  isEnabled(flag: string): boolean {
    // Tenant overrides → defaults
    return this.tenant.featureOverrides[flag] ?? this.defaults[flag] ?? false;
  }
}
```

### Step 4.3 — Tenant-Aware ModuleRegistry

```typescript
// Extend ModuleRegistry
getAvailableForTenant(tenant: TenantContext): ModuleManifest[] {
  return this.getAvailable().filter(
    m => tenant.enabledModules.includes(m.id) ||
         (m.tier === 'free' && tenant.plan !== 'enterprise')
  );
}
```

Existing `getAvailable()` uses `DEFAULT_TENANT` — zero breaking change.

### Step 4.4 — Tenant-Scoped Storage

```typescript
// packages/shared/src/adapters/TenantScopedStorageAdapter.ts
export class TenantScopedStorageAdapter implements IStoragePort {
  constructor(
    private readonly inner: IStoragePort,
    private readonly tenantId: string,
  ) {}

  private key(k: string): string { return `${this.tenantId}::${k}`; }

  getItem(key: string) { return this.inner.getItem(this.key(key)); }
  setItem(key: string, value: string) { this.inner.setItem(this.key(key), value); }
  removeItem(key: string) { this.inner.removeItem(this.key(key)); }
}
```

### Step 4.5 — Backend Tenant Middleware

```typescript
// apps/api/src/middleware/tenantResolver.ts
export function tenantResolver() {
  return (req: Request, _res: Response, next: NextFunction) => {
    // Extract from JWT claim or subdomain
    const tenantId = req.user?.tenantId ?? req.hostname.split('.')[0] ?? 'default';
    req.tenant = resolveTenantContext(tenantId);
    next();
  };
}
```

Add `tenant_id` column to all MariaDB tables via migration. Repository queries scope by tenant.

---

## Phase 5 — Backend Hexagonal Architecture

> **Objective:** Fully separate the backend into domain / application / infrastructure layers with repository pattern for all models.

**Size:** L · **Risk:** High · **Dependencies:** Phases 0, 1, 3

### Step 5.1 — Restructure Backend

```
apps/api/src/
├── domain/
│   ├── entities/          # Pure TypeScript classes (Profile, User, Session)
│   ├── valueObjects/      # AgeGroup, SkillPillar, MasteryLevel
│   ├── events/            # ProfileCreated, SessionCompleted, etc.
│   └── errors/            # DomainError base + specific errors
├── application/
│   ├── services/          # Use-case orchestrators
│   │   ├── ProfileService.ts
│   │   ├── SessionService.ts
│   │   ├── AssignmentService.ts
│   │   └── AnalyticsService.ts
│   └── commands/          # Command objects for complex operations
├── infrastructure/
│   ├── repositories/      # Sequelize implementations of IRepository
│   ├── adapters/          # Firebase, AI proxy, TTS proxy
│   ├── routes/            # Express route handlers (thin)
│   ├── middleware/         # cors, rateLimit, auth, tenant
│   └── config/            # env, logging
├── bootstrap.ts           # Composition root
└── app.ts                 # Express app factory (~30 lines)
```

### Step 5.2 — Repository Adapters (Migrate per Bounded Context)

**Migration order** (one context per PR):

| Order | Context | Models | Repository |
|-------|---------|--------|-----------|
| 1 | Identity | User, Profile | SequelizeUserRepo, SequelizeProfileRepo |
| 2 | Game Sessions | GameSession, QuestionHistory | SequelizeSessionRepo |
| 3 | Assignments | Assignment, AssignmentSubmission | SequelizeAssignmentRepo |
| 4 | Parent & PIN | ParentConsent, ParentSecurityQuestion, ParentPinRecovery* | SequelizeParentRepo |
| 5 | LanguageBee | LBSession, LBWordMastery, LBWordSchedule, LBParentCustomWord, LBTeacherAssignment | SequelizeLBRepo |
| 6 | Analytics | AnalyticsEvent, SubSkillCoverage | SequelizeAnalyticsRepo |
| 7 | Notifications | Notification, TranslationRequest | SequelizeNotificationRepo |

### Step 5.3 — Application Services

Route handlers become thin:

```typescript
// Before (in routes/profiles.ts — 629 lines, direct Sequelize)
router.get('/', async (req, res) => {
  const profiles = await Profile.findAll({ where: { userId: req.user.id } });
  res.json(profiles);
});

// After (thin handler delegates to application service)
router.get('/', async (req, res) => {
  const profileService = container.resolve<ProfileService>(TOKENS.ProfileService);
  const profiles = await profileService.listForUser(req.user.id);
  res.json(profiles);
});
```

### Step 5.4 — Domain Events

```typescript
// apps/api/src/domain/events/DomainEventBus.ts (Observer pattern)
export class DomainEventBus {
  private handlers = new Map<string, Set<EventHandler>>();

  subscribe(event: string, handler: EventHandler): void { ... }
  publish(event: DomainEvent): void { ... }
}

// Domain events
export class ProfileCreated implements DomainEvent { ... }
export class SessionCompleted implements DomainEvent { ... }
export class AssignmentSubmitted implements DomainEvent { ... }
```

The `apps/worker/` subscribes to these for async processing (suggestion generation, AI insights, notification dispatch).

### Step 5.5 — Migrate Routes

For each of the 14 route files:
1. Extract Sequelize calls into repository methods
2. Extract business logic into application service
3. Route handler: parse request → call service → send response

---

## Phase 6 — Quality Gates

> **Objective:** Enforce the new architecture with automated tooling so it doesn't regress.

**Size:** S · **Risk:** Low · **Dependencies:** Phases 0–5

### Step 6.1 — ESLint Complexity Rules

```json
// .eslintrc additions
{
  "rules": {
    "complexity": ["error", 10],
    "max-lines-per-function": ["warn", 80],
    "max-depth": ["error", 3],
    "no-restricted-globals": ["error", {
      "name": "localStorage",
      "message": "Use IStoragePort via DI instead."
    }]
  }
}
```

### Step 6.2 — Barrel Export Enforcement

Use `eslint-plugin-import` `no-internal-modules` rule for `@pequemente/*` packages.

### Step 6.3 — Architecture Boundary Tests

Use `dependency-cruiser` config:

```javascript
// .dependency-cruiser.cjs
module.exports = {
  forbidden: [
    { name: 'domain-no-infra', from: { path: 'domain/' }, to: { path: 'infrastructure/' } },
    { name: 'domain-no-express', from: { path: 'domain/' }, to: { dependencyTypes: ['npm'], path: 'express' } },
    { name: 'shared-no-apps', from: { path: 'packages/' }, to: { path: 'apps/' } },
  ],
};
```

### Step 6.4 — Test Coverage Gates

| Package/Path | Min Coverage |
|-------------|-------------|
| `packages/*` | 80% |
| `apps/api/src/application/` | 70% |
| `apps/web/src/rules/strategies/` | 80% |
| `apps/web/src/infra/` | 60% |

---

## Dependency Graph

```
Phase 0 (Foundation)
  │
  ├──► Phase 1 (Ports & Adapters)
  │      │
  │      ├──► Phase 2 (Break God Classes)
  │      │      │
  │      │      └──► Phase 3 (DI Container)
  │      │             │
  │      │             ├──► Phase 4 (SaaS/Multi-Tenant)
  │      │             │
  │      │             └──► Phase 5 (Backend Hexagonal)
  │      │
  │      └──► Phase 5 (Backend Hexagonal) ← also needs Phase 0
  │
  └──────────► Phase 6 (Quality Gates) ← after all phases
```

**Recommended execution order:** 0 → 1 → 2 → 3 → 5 → 4 → 6

Phase 5 can run in parallel with Phase 4 if the team splits.

---

## Open Decisions

| # | Question | Options | Recommendation |
|---|----------|---------|----------------|
| 1 | **Phase 5 migration order**: one bounded context end-to-end (repo → service → route) or all repos first? | A) One context at a time B) All repos then all services | **A** — ships incremental PRs, lower risk |
| 2 | **DI library vs manual composition root?** | A) `tsyringe`/`inversify` B) Manual wiring (~100 lines) | **B** — fully transparent, no decorator magic, per team style |
| 3 | **Should `packages/pedagogy/` hold RuleEngine strategies?** | A) Stay in `apps/web/src/rules/` B) Move to `packages/pedagogy/` | **B if worker needs rule logic**. Ask: will `apps/worker/` run rule-engine? |
| 4 | **TTS: implement in Phase 1 or defer?** | A) Create adapters + context now B) Stub interface, implement later | **A** — ARCHITECT.md mandates TTS for ages 3-7, it's blocking |
| 5 | **Feature flag storage**: static config or runtime service? | A) Static JSON B) Runtime service with API | **B** — required for SaaS per-tenant overrides |

---

## Summary Table

| Phase | Objective | Size | Risk | Key Patterns |
|-------|-----------|------|------|-------------|
| **0** | Package architecture — single source of truth | S | Low | — |
| **1** | App-wide ports & adapters | M | Med | Adapter, Strategy, Observer |
| **2** | Break God Classes | L | High | Strategy, Facade, Chain of Resp., Template Method |
| **3** | DI composition root | M | Med | Factory, Singleton, Decorator, Command |
| **4** | SaaS / multi-tenant | L | High | Strategy, Factory, Observer |
| **5** | Backend hexagonal | L | High | Repository, Adapter, Command, Observer |
| **6** | Quality gates | S | Low | — |

---

**This plan is binding for the refactoring effort. When implementing, reference ARCHITECT.md for domain rules and this document for structural decisions.**

