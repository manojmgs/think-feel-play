# 🏗️ ARCHITECT: The Definitive Engineering & Design Bible
## Think-Feel-Play — "The Thinking Operating System"

**Version:** 4.0  
**Last Updated:** April 9, 2026  
**Status:** Active — Binding for All Development  
**Owner:** Co-Founder Team + Child Psychologist + Education Specialist

---

> **Every line of code, every UI pixel, every feature decision MUST pass through this document.**
> If it conflicts with this guide, it doesn't ship.

---

## 📋 TABLE OF CONTENTS

1. [Mission & Vision](#1-mission--vision)
2. [The Three Pillars](#2-the-three-pillars)
3. [The Ten Commandments](#3-the-ten-commandments-non-negotiable)
4. [Tech Stack](#4-tech-stack)
5. [Architecture Overview](#5-architecture-overview)
6. [Directory Structure](#6-directory-structure)
7. [Coding Standards](#7-coding-standards)
8. [Age-Specific Design Rules](#8-age-specific-design-rules)
9. [UI/UX Guidelines](#9-uiux-guidelines)
10. [Data Models & Storage](#10-data-models--storage)
11. [Security & Compliance](#11-security--compliance)
12. [Testing Requirements](#12-testing-requirements)
13. [Performance & Accessibility](#13-performance--accessibility)
14. [Deployment & Infrastructure](#14-deployment--infrastructure)
15. [Pre-Coding Checklist](#15-pre-coding-checklist)
16. [Code Review Checklist](#16-code-review-checklist)
17. [Framework Files Reference](#17-framework-files-reference)
18. [Output Format for AI Assistants](#18-output-format-for-ai-assistants)
19. [The 6 Skill Pillars Quick Reference](#19-the-6-skill-pillars-quick-reference)
20. [TTS Engineering Rules](#20-tts-engineering-rules)
21. [Monorepo Package Architecture](#21-monorepo-package-architecture)
22. [Adaptive Engine](#22-adaptive-engine)
23. [Session Engine](#23-session-engine)
24. [Elite Adaptive Architecture v2](#235-elite-adaptive-architecture-v2)
25. [Content System](#24-content-system)
25. [Analytics Pipeline](#25-analytics-pipeline)
26. [Multi-Tenant / SaaS Readiness](#26-multi-tenant--saas-readiness)

---

# 1. MISSION & VISION

## What We're Building
The world's first **Thinking Operating System** — a platform that makes cognitive development **visible, measurable, and magical** for children ages 3-17.

## Who We Serve
| Stakeholder | Primary Value |
|-------------|---------------|
| **Children (3-17)** | Fun games that make them "thinkers" not "users" |
| **Parents** | Visibility into invisible thinking; conversation starters |
| **Teachers** | Class-level cognitive insights; IEP evidence |
| **Schools** | 21st-century skills measurement; curriculum alignment |

## Global Product Positioning
> We are not building for one country. We are building for **every parent and every teacher on Earth** who wants their child to think better. Singapore's structured mastery. Finland's intrinsic motivation. India's scale. The Middle East's family-first values. Multilingual + TTS from day one — not an afterthought. Five languages. One platform.

## Success Looks Like
- Child says: *"This game is fun!"*
- Parent says: *"I can finally see how my child thinks!"*
- Teacher says: *"This shows what tests cannot."*
- The world says: *"This is how every child should learn to think."*

---

# 2. THE THREE PILLARS

```
┌─────────────────────────────────────────────────────────────────────┐
│                    THE THREE PILLARS                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  1. MAKE THINKING VISIBLE                                          │
│     • Every decision leaves a trace                                │
│     • Patterns emerge over time                                    │
│     • Growth is undeniable and shareable                           │
│                                                                     │
│  2. ELIMINATE GUESSING, ENABLE DISCOVERY                           │
│     • No multiple-choice shortcuts                                 │
│     • Consequences teach better than corrections                   │
│     • Failure is information, not judgment                         │
│                                                                     │
│  3. BUILD IDENTITY, NOT JUST SKILLS                                │
│     • Children don't "use the app" — they become "thinkers"        │
│     • Progress compounds into a cognitive passport                 │
│     • Leaving means losing their thinking history                  │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

# 3. THE TEN COMMANDMENTS (NON-NEGOTIABLE)

These are **absolute laws**. Any code violating these gets rejected in review.

| # | Commandment | What It Means | Code Violation Examples |
|---|-------------|---------------|------------------------|
| 1 | **No Multiple Choice** | Decisions must have visible consequences, not A/B/C/D | `<RadioGroup>` for answers, `isCorrect: true/false` |
| 2 | **Age-Appropriate Feedback** | <3 sec for 5-7; layered for 8+; long-horizon for 14+ | Same feedback component for all ages |
| 3 | **No Extrinsic Rewards** | No points, stars, badges, XP for basic actions | `score += 100`, `xp++`, `<Badge />` |
| 4 | **Enable, Not Punish, Failure** | Failure = data; Shame = banned | "Wrong!", red X, "Try again" without reflection |
| 5 | **Build Identity** | Children become "thinkers"; progress = personal history | Generic "User" without cognitive profile |
| 6 | **Compare Only to Past Self** | No peer comparison; growth charts only | `<Leaderboard />` for ages < 11 |
| 7 | **Layer Complexity Gradually** | One variable at a time; master before adding | Introducing 3 variables on level 1 |
| 8 | **Make Thinking Visible** | Track planning time, strategy, reflection | No analytics on thinking patterns |
| 9 | **Create Wow Moments** | Child, Parent, Teacher each get "wow" | Boring results screen; no shareable insights |
| 10 | **Be Ethical Always** | Privacy sacred; no dark patterns; COPPA/GDPR | Collecting unnecessary data; manipulative UI |

### Quick Reference Emoji Guide
```
❌ No multiple choice
⏱️ Age-appropriate feedback timing
📊 Information over points (use "Thinking Tokens" not "XP")
💡 Enable failure, ban shame
🎭 Build identity, not just skills
📈 Compare to past self only
🎮 Layer complexity gradually
👁️ Make thinking visible
✨ Create wow moments
🛡️ Be ethical always
```

---

# 4. TECH STACK

## Current Stack (Approved)

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 18 + TypeScript + Vite | SPA with fast HMR |
| **Styling** | Tailwind CSS + shadcn/ui | Utility-first + accessible components |
| **Animation** | Framer Motion | Smooth, age-appropriate animations |
| **State** | React Context + TanStack Query | Local + server state management |
| **Routing** | React Router v6 | Client-side navigation |
| **Auth** | Firebase Auth | Google, Email, Phone OAuth |
| **Primary DB** | MariaDB 10.11 (via Express backend) | Relational data: users, profiles, sessions, questions, suggestions |
| **Real-time / Signals** | Firebase Firestore | Auth token refresh signals, push-notification triggers only |
| **Backend API** | Express.js + TypeScript + Sequelize | All game logic, AI proxy, TTS proxy, suggestion engine |
| **Hosting (frontend)** | Netlify | Static SPA + edge functions |
| **Hosting (backend)** | Hostinger VPS (Docker) | Express API server |
| **Serverless** | Netlify Functions | Payment webhooks |
| **Payments** | Stripe + Manual flows | Regional pricing support |
| **Sound FX** | Howler.js | Cross-browser in-game sound effects (NOT TTS) |
| **TTS — Primary** | Web Speech API | Browser-native, zero-cost, all 5 languages. Free for all tiers. |
| **TTS — Premium** | ElevenLabs (server proxy) | High-quality child voices. Premium tier only. Key never reaches browser. |
| **AI Layer** | Anthropic Claude (server proxy) | Rule Engine first; AI is optional narration / summary on top. Key never reaches browser. |
| **Forms** | React Hook Form + Zod | Typed forms with validation |
| **Testing** | Vitest + Playwright | Unit + E2E testing |
| **Monorepo** | pnpm workspaces | 7 packages + 3 apps |
| **DI** | Custom ServiceContainer (symbol-based) | Lightweight, no library — composition roots |
| **Pedagogy Engine** | `@pq/pedagogy` (AdaptiveEngine + SessionEngine) | ZPD, Spaced Repetition, session lifecycle |
| **Content** | `@pq/content` (ContentRegistry + QuestionGenerator) | Canonical question definitions + procedural generation |
| **Analytics** | `@pq/analytics` (event-driven pipeline) | Collectors, analyzers, retention curves, growth reports |

> **⚠️ DB Resolution:** Firebase Firestore is **NOT** the primary database. MariaDB 10.11 is. Firestore handles Auth token signals and push-notification triggers only. All game progress, questions, suggestions, and AI logs live in MariaDB via the Express API. localStorage caches locally; syncs to MariaDB on reconnect.

## Approved Package Categories
Only install packages for:
- Accessibility (e.g., `@radix-ui/*`)
- Animation (e.g., `framer-motion`)
- Utility (e.g., `date-fns`, `clsx`)
- Forms/Validation (e.g., `zod`, `react-hook-form`)
- Testing (e.g., `vitest`, `@testing-library/*`)

## ❌ NEVER Install
- Game engines overkill (Unity, Phaser) — use SVG/Canvas
- State libraries (Redux, Zustand) — React Context is sufficient
- CSS frameworks (Bootstrap, Material UI) — we use Tailwind + shadcn
- Analytics that track children (no Google Analytics for child data)
- Client-side AI SDKs that expose API keys — all AI calls route through Express backend only
- TTS libraries that download large voice packs — Web Speech API is browser-native and sufficient for the free tier

---

# 5. ARCHITECTURE OVERVIEW

## Monorepo Hexagonal Architecture (v4.0)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        packages/ (shared layer)                         │
├──────────────┬──────────────┬──────────────┬──────────────┬─────────────┤
│ @pq/shared   │ @pq/pedagogy │ @pq/content  │ @pq/analytics│ @pq/config  │
│ • Ports      │ • Adaptive   │ • Content    │ • Collectors │ • Age bands │
│ • Repos      │   Engine     │   Registry   │ • Analyzers  │ • Feat flags│
│ • DI contner │ • Session    │ • Generators │ • Subscriber │ • Game cfg  │
│ • Tenant     │   Engine     │ • Validators │ • Ports      │             │
│ • Decorators │ • Strategies │ • Provider   │   (Sink/     │ @pq/db      │
│ • Types      │ • ZPD        │   Adapter    │    Reader)   │ • Connection│
│              │ • Spacing    │              │              │   factory   │
│              │ • Patterns   │              │              │             │
│              │              │              │              │ @pq/firebase│
│              │              │              │              │ • Auth      │
└──────────────┴──────────────┴──────────────┴──────────────┴─────────────┘
                              ▲ depends on
┌─────────────────────────────────────────────────────────────────────────┐
│                        apps/ (application layer)                        │
├───────────────────────────┬──────────────────────┬──────────────────────┤
│ apps/web                  │ apps/api             │ apps/worker          │
│ ┌───────────────────────┐ │ ┌──────────────────┐ │ ┌──────────────────┐ │
│ │ bootstrap.ts          │ │ │ bootstrap.ts     │ │ │ bootstrap.ts     │ │
│ │ (DI composition root) │ │ │ (DI comp. root)  │ │ │ (DI comp. root)  │ │
│ └───────────┬───────────┘ │ └────────┬─────────┘ │ └────────┬─────────┘ │
│     ┌───────▼───────┐     │ ┌────────▼────────┐  │ ┌────────▼────────┐  │
│     │   infra/      │     │ │  infra/         │  │ │  handlers/      │  │
│     │ • AuthAdapter │     │ │ • Sequelize     │  │ │ • Analytics     │  │
│     │ • TTSAdapter  │     │ │   Repositories  │  │ │   processing    │  │
│     │ • StorageAdpt │     │ │ • FirebaseAdapt │  │ │ • Notifications │  │
│     │ • EventBus    │     │ │ • ExpressRoutes │  │ │ • AI batch      │  │
│     └───────────────┘     │ └─────────────────┘  │ └─────────────────┘  │
│     ┌───────────────┐     │ ┌─────────────────┐  │                      │
│     │ components/   │     │ │ domain/entities │  │                      │
│     │ game/_platform│     │ │ application/svc │  │                      │
│     │ (ModuleReg.)  │     │ └─────────────────┘  │                      │
│     └───────────────┘     │                      │                      │
└───────────────────────────┴──────────────────────┴──────────────────────┘
```

## Core Engine Flow (Session → Adaptive → Content → Analytics)

```
Child opens game
      │
      ▼
 SessionEngine.startSession()   ← apps/web calls this
      │
      ├──► nextQuestion()
      │        │
      │        ▼
      │   AdaptiveEngine.decide()    ← checks: Spacing → Weakness → Coverage → ZPD
      │        │
      │        ▼
      │   ContentProvider.getQuestion()  ← fetches from ContentRegistry
      │        │
      │        ▼
      │   returns QuestionDelivery → UI renders
      │
      ├──► submitAnswer()
      │        │
      │        ▼
      │   Evaluate → Update Mastery → Publish Events
      │        │
      │        ├──► session:answer-submitted
      │        └──► session:mastery-updated
      │
      └──► endSession()
               │
               ▼
          Publish session:completed
               │
               ▼
          AnalyticsSubscriber auto-collects
               │
               ├──► SessionCollector
               ├──► MasteryCollector
               └──► EngagementCollector
```

## Dependency Rule (Strict)

```
packages/            → depends on → NOTHING external to the monorepo
domain/              → depends on → NOTHING (pure types + logic)
application/         → depends on → domain/ + port interfaces
infrastructure/      → depends on → application/ + domain/ + external libs
apps/worker          → depends on → packages/ only
```

## Data Flow Principles

1. **Rule Engine First, AI Second**
    - All deterministic logic runs first: win/lose, level unlock, skill mastery detection, suggestion triggers. This is the Rule Engine. It always runs. It is always deterministic.
    - AI (Anthropic) is an optional layer on top: natural-language narration, parent insight summaries, conversation starters. Premium only. Never touches the child directly without an explicit parent consent flag.
    - If the AI call fails or returns confidence < 0.6 → fall back silently to Rule Engine output. The child never sees an error or a degraded experience.
    - AI calls route through the Express backend only. The Anthropic key never reaches the browser.

2. **TTS First, Text Second (Ages 3-7)**
    - Ages 3-5: scenario text auto-plays on screen load. The child cannot proceed until audio completes. If TTS fails → block gameplay, alert parent.
    - Ages 5-7: auto-plays after a 3-second pause (lets the child absorb visuals first). Same block-on-failure rule.
    - Ages 8+: text is primary. TTS is on-demand via a tap icon. Failure is silent — no block needed.

3. **Offline-First**
    - localStorage as primary local cache
    - MariaDB (via Express API) as source of truth
    - Queue write operations when offline; flush on reconnect

4. **Privacy by Design**
    - Minimal data collection
    - Age-appropriate consent
    - No selling of child data (ever)
    - AI outputs logged (`AIOutputLog`) and filtered before display; logs auto-purge after 30 days (COPPA)

---

# 6. DIRECTORY STRUCTURE

```
pequeMente/                        # pnpm monorepo root
├── packages/                      # ⭐ Shared platform packages (no app-specific code)
│   ├── shared/                    # @pq/shared — ports, repos, DI, tenant, types
│   │   └── src/
│   │       ├── ports/             # Interface-only: IAuthPort, ITTSPort, IAIPort, IStoragePort, IEventBusPort, IAnalyticsPort, INotificationPort
│   │       ├── repositories/      # IUserRepository, IProfileRepository, ISessionRepository
│   │       ├── di/                # ServiceContainer (lightweight symbol-based DI)
│   │       ├── tenant/            # TenantContext, TenantConfigService, TenantScopeMixin
│   │       ├── decorators/        # withLogging, withRetry, TenantScopedStorageAdapter
│   │       ├── types/             # Domain value types (skills, questions, scenarios)
│   │       └── schemas/           # Zod schemas (questionSchema, etc.)
│   │
│   ├── pedagogy/                  # @pq/pedagogy — ALL pedagogical intelligence
│   │   └── src/
│   │       ├── adaptive-engine/   # 🧠 AdaptiveEngine, ZPDStrategy, SpacedRepetitionStrategy
│   │       ├── session-engine/    # 📋 SessionEngine (startSession → nextQuestion → submit → end)
│   │       ├── strategies/        # AdaptiveDifficultyStrategy, PatternDetectionStrategy, AgeBandAdvisor, PresetManager
│   │       └── types/             # Domain types (PerformanceData, DifficultyRecommendation, etc.)
│   │
│   ├── content/                   # @pq/content — canonical question/content system
│   │   └── src/
│   │       ├── definitions/       # ContentRegistry (indexed store), ContentProviderAdapter
│   │       ├── generators/        # QuestionGenerator (procedural from templates)
│   │       ├── templates/         # Reusable question scaffolding per pillar
│   │       └── validators/        # Zod schemas for QuestionDefinition, QuestionChoice, etc.
│   │
│   ├── analytics/                 # @pq/analytics — event-driven analytics pipeline
│   │   └── src/
│   │       ├── collectors/        # SessionCollector, MasteryCollector, EngagementCollector
│   │       ├── analyzers/         # RetentionAnalyzer, GrowthTrajectoryAnalyzer
│   │       ├── ports/             # IAnalyticsSink (write), IMetricsReader (read)
│   │       └── AnalyticsSubscriber.ts  # Wires session events → collectors
│   │
│   ├── config/                    # @pq/config — shared configuration
│   │   └── src/                   # ageBands, featureFlags, gameConfig
│   ├── db/                        # @pq/db — DB connection factory
│   │   └── src/                   # createSequelizeInstance(), testConnection()
│   └── firebase/                  # @pq/firebase — auth adapter factory
│       └── src/                   # admin.ts (server), client.ts (browser)
│
├── apps/
│   ├── web/                       # React 18 + Vite SPA
│   │   └── src/
│   │       ├── bootstrap.ts       # DI composition root — wires all adapters
│   │       ├── tokens.ts          # DI token symbols
│   │       ├── i18n/              # App-level locale registry + shell fallback rules
│   │       ├── infra/             # Adapter implementations (FirebaseAuth, WebSpeechTTS, etc.)
│   │       ├── components/game/_platform/  # ModuleRegistry, BaseGameModule, ports, interfaces
│   │       ├── contexts/          # AuthContext, ServiceProvider, LanguageContext
│   │       ├── hooks/             # useTTS, useService, useSoundEffects, etc.
│   │       ├── rules/             # RuleEngine (thin Facade → delegates to @pq/pedagogy)
│   │       ├── services/          # App-level services (40+ files)
│   │       └── config/            # App-specific config (re-exports from @pq/config)
│   │
│   ├── api/                       # Express.js backend
│   │   └── src/
│   │       ├── bootstrap.ts       # DI composition root — wires repositories
│   │       ├── tokens.ts          # DI token symbols
│   │       ├── app.ts             # Express app factory (~90 lines, was 280)
│   │       ├── server.ts          # DB connect + listen
│   │       ├── infra/repositories/  # SequelizeUserRepo, SequelizeProfileRepo
│   │       ├── middleware/        # cors, rateLimiter, requestLogger, authMiddleware
│   │       ├── routes/            # 14 route files + registry.ts
│   │       ├── services/          # Application services
│   │       └── models/            # 24 Sequelize models
│   │
│   └── worker/                    # Background job processor (future)
│       └── src/                   # Event consumers, analytics processing, notifications
```

> **Import rule:** Packages NEVER import from apps. Apps import from packages. This is enforced by `dependency-cruiser` (Phase 6).

> **Pillar/sub-skill IDs** live canonically in `packages/config/src/`. All apps re-export. Never hard-code elsewhere.

> **i18n ownership rule:** app-shell strings live in `apps/web/src/locales/` + `apps/web/src/i18n/`. Module-specific content strings live inside the module that owns the content (example: `components/game/think-feel/i18n/`). Never store module content translations in a global locale folder.

> **i18n type rule:** import the app language type (`SupportedLanguage`) from `apps/web/src/contexts/i18n.ts` in services, data, and helper code. `LanguageContext` is the runtime provider/hook boundary and should not be the canonical source for type-only imports.

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Files (components) | PascalCase.tsx | `ReflectionGate.tsx` |
| Files (utilities) | camelCase.ts | `hanoiEngine.ts` |
| Files (styles) | kebab-case.css | `game-styles.css` |
| Components | PascalCase | `<ReflectionGate />` |
| Functions | camelCase | `calculatePlanningTime()` |
| Constants | SCREAMING_SNAKE | `MAX_RETRY_COUNT` |
| Types/Interfaces | PascalCase | `interface PlayerProfile` |
| Hooks | useCamelCase | `useReflectionGate()` |
| Context | PascalCase + Context | `AuthContext` |

---

# 7. CODING STANDARDS

## TypeScript Requirements

```typescript
// ✅ GOOD: Fully typed, explicit return type
interface PlayerProfile {
  id: string;
  name: string;
  age: number;
  ageGroup: '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
}

function calculateAgeGroup(age: number): PlayerProfile['ageGroup'] {
  if (age < 5) return '3-5';
  if (age < 8) return '5-7';
  if (age < 11) return '8-10';
  if (age < 14) return '11-13';
  return '14-17';
}

// ❌ BAD: Using 'any', no return type
function calculateAgeGroup(age: any) {
  // ...
}
```

## React Component Structure

```typescript
// Standard component structure
import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

// 1. Types at top
interface MyComponentProps {
  title: string;
  onAction: (id: string) => void;
  className?: string;
}

// 2. Component with explicit typing
export function MyComponent({ title, onAction, className }: MyComponentProps) {
  // 3. Hooks first
  const [state, setState] = useState<string>('');
  
  // 4. Callbacks with useCallback for performance
  const handleClick = useCallback(() => {
    onAction(state);
  }, [onAction, state]);
  
  // 5. Early returns for edge cases
  if (!title) return null;
  
  // 6. JSX last
  return (
    <div className={cn('base-styles', className)}>
      <h1>{title}</h1>
      <button onClick={handleClick}>Action</button>
    </div>
  );
}
```

## Forbidden Patterns

```typescript
// ❌ NEVER: any type
const data: any = fetchData();

// ❌ NEVER: Non-null assertion without validation
const user = users.find(u => u.id === id)!;

// ❌ NEVER: Inline styles (use Tailwind)
<div style={{ color: 'red' }}>

// ❌ NEVER: Direct DOM manipulation
document.getElementById('myId').innerHTML = 'text';

// ❌ NEVER: var keyword
var count = 0;

// ❌ NEVER: == instead of ===
if (value == null)

// ❌ NEVER: Magic numbers without constants
if (attempts > 3)  // What is 3? Define: const MAX_FREE_RETRIES = 3;
```

## Required Patterns

```typescript
// ✅ ALWAYS: Null checks
const user = users.find(u => u.id === id);
if (!user) {
  console.warn('User not found');
  return null;
}

// ✅ ALWAYS: Error boundaries for games
<ErrorBoundary fallback={<GameErrorScreen />}>
  <HanoiGame />
</ErrorBoundary>

// ✅ ALWAYS: Loading states
if (isLoading) return <Skeleton />;

// ✅ ALWAYS: Accessibility attributes
<button 
  onClick={handleClick}
  aria-label="Start game"
  disabled={!isReady}
>

// ✅ ALWAYS: Constants for magic numbers
const REFLECTION_GATE_THRESHOLD = 3;
const PLANNING_TIME_MIN_MS = 5000;
```

---

# 8. AGE-SPECIFIC DESIGN RULES

## Quick Reference Table

| Age | Working Memory | Planning | Feedback Timing | Retry Model | Leaderboard |
|-----|----------------|----------|-----------------|-------------|-------------|
| 3-5 | 2-3 items | 1 step | < 2 sec | Unlimited, instant | ❌ Never |
| 5-7 | 3-4 items | 2 steps | < 3 sec | Unlimited, instant | ❌ Never |
| 8-10 | 4-5 items | 3-4 steps | Immediate + Pattern | Reflection-gated | ❌ Never |
| 11-13 | 5-6 items | Multi-episode | Multi-level | Resource-based | ⚠️ Self only |
| 14-17 | 6-7 items | Long campaigns | Long-horizon | Self-managed | ⚠️ Opt-in, delayed |

## Age-Specific Implementation Checklist

### Ages 3-5 (Explorers)
- [ ] Max 2 choices per decision
- [ ] Feedback in < 2 seconds
- [ ] No failure states
- [ ] Bright colors, large touch targets (min 48x48px)
- [ ] No text-heavy UI
- [ ] Immediate visual consequences
- [ ] 🔊 **TTS MANDATORY** — scenario text auto-plays on screen load. Child cannot proceed until audio finishes.
- [ ] 🔊 If TTS fails → block gameplay. Show parent alert: *"Audio is required. Please check your device volume."*
- [ ] 🔊 Choice labels are spoken when the child taps them (before selection confirms)
- [ ] Reflection responses: emotion-face taps only. No typing required.

### Ages 5-7 (Causal Thinkers)
- [ ] "Arrange-before-go" UI pattern
- [ ] Single variable introduction at a time
- [ ] Visual fuel/resource gauges
- [ ] Supportive narration
- [ ] Unlimited retries with quick reset
- [ ] 🔊 **TTS MANDATORY** — auto-plays after a 3-second pause (lets child absorb visuals first)
- [ ] 🔊 If TTS fails → block gameplay. Same parent alert as ages 3-5.
- [ ] 🔊 Reflection prompt spoken by character voice. Child can tap-to-record voice OR tap emotion faces.
- [ ] Skill pillars FIN, LIFE, CIVIC available at this age — all scenarios must be concrete and visual

### Ages 8-10 (Strategic Planners)
- [ ] Reflection gate after 3 failed attempts
- [ ] Pattern summaries ("You've rushed 3 times...")
- [ ] Planning time tracking
- [ ] Multiple strategy options visible
- [ ] Trade-offs made explicit
- [ ] 🔊 TTS optional — tap the 💬 icon to hear any on-screen text. Text always visible.
- [ ] All 6 skill pillars available. TECH and CIVIC scenarios unlock at this age.
- [ ] Suggestion engine may recommend next challenge or remediation for this child

### Ages 11-13 (Systems Thinkers)
- [ ] Resource-based retry system ("Thinking Tokens")
- [ ] Multi-level feedback (local + session + trends)
- [ ] Hidden variables allowed
- [ ] Self-analysis dashboards
- [ ] ⚠️ No public leaderboards
- [ ] 🔊 TTS optional — text-first design. Tap 💬 to hear on demand.
- [ ] Advanced sub-skills unlock: FIN_BASIC_INVESTMENT, TECH_AI_LITERACY, CIVIC_VOTING_DECISIONS
- [ ] AI-generated conversation starters visible to parent on dashboard (Premium only)

### Ages 14-17 (Mastery & Meta-Cognition)
- [ ] Self-managed challenge settings
- [ ] Long-horizon consequence tracking
- [ ] Meta-statistics ("Your planning improved 40%")
- [ ] Portfolio building explicit
- [ ] Root-cause analysis after failures
- [ ] 🔊 TTS optional — text-first. Child controls audio entirely.
- [ ] Expert sub-skills: LOGIC_METACOGNITION, LOGIC_FORMAL, FIN_TRADE_OFFS at highest difficulty
- [ ] AI insights available in parent dashboard; child's portfolio may include AI-summarised growth (Premium)

---

# 9. UI/UX GUIDELINES

## Visual Design Principles

### Color Usage
```css
/* Age 3-7: Bright, saturated, high contrast */
--primary: hsl(210, 100%, 50%);   /* Bright blue */
--success: hsl(120, 70%, 45%);    /* Green - not for correct/wrong */
--warning: hsl(45, 100%, 50%);    /* Yellow */

/* Age 8+: More sophisticated, less saturated */
--primary: hsl(220, 60%, 50%);
--secondary: hsl(260, 40%, 55%);
```

### Touch Targets
- **Ages 3-7:** Minimum 56x56px
- **Ages 8-10:** Minimum 48x48px
- **Ages 11+:** Minimum 44x44px (standard)

### Animation Guidelines
- **Ages 3-7:** Bouncy, playful (spring: `stiffness: 100, damping: 10`)
- **Ages 8-10:** Smooth, satisfying (duration: 300ms, ease-out)
- **Ages 11+:** Subtle, professional (duration: 200ms)

## Feedback Language

### ❌ DON'T SAY (Evaluative)
- "Great job!"
- "Correct!"
- "Wrong!"
- "Try again!"
- "You failed"

### ✅ DO SAY (Informative)
- "The penguin reached the ice shelf!" — 🔊 auto-plays ages 3-7
- "That path used 30% less fuel" — 🔊 auto-plays ages 3-7
- "Let's see what happens..." — 🔊 auto-plays ages 3-7
- "The bridge wasn't strong enough this time" — 🔊 auto-plays ages 3-7
- "You planned for 23 seconds before starting" — 🔊 tap-to-hear ages 8+

> **Locale Rule:** Every string that appears on a game screen MUST exist in all 5 locale files (en, es, hi, ar, de). Every string shown to ages ≤ 7 MUST trigger TTS. No exceptions.

## Required UI States

Every interactive element must have:
1. **Default** state
2. **Hover** state (desktop)
3. **Active/Pressed** state
4. **Disabled** state
5. **Focus** state (keyboard navigation)
6. **Loading** state (if async)
7. **Error** state (if applicable)

---

# 10. DATA MODELS & STORAGE

## Core Schemas

### User Profile
```typescript
interface UserProfile {
  id: string;
  firebaseUid: string;
  emailOrPhone?: string;
  displayName?: string;
  role: 'anonymous' | 'freePlayer' | 'premiumPlayer' | 'admin';
  userType: 'player' | 'parent-admin' | 'teacher-admin';
  age?: number;
  ageGroup?: AgeGroup;
  subscriptionStatus: 'active' | 'trial' | 'inactive' | 'expired';
  createdAt: string;
  // Geolocation (one-time capture for fraud prevention)
  country?: string;
  countryCode?: string;
  city?: string;
}
```

### Progress Data
```typescript
interface ProgressData {
  userId: string;
  games: Record<string, GameProgress>;
  skills: Record<string, SkillProgress>;
  thinkingProfile: ThinkingProfile;
  milestones: Milestone[];
  lastSyncedAt: string;
}

interface GameProgress {
  highestLevel: number;
  totalTimeMinutes: number;
  lastPlayed: string;
  personalBests: Record<string, number>; // e.g., "3-disks": 7
}

interface ThinkingProfile {
  avgPlanningTimeMs: number;
  reflectionEngagement: number; // 0-1
  strategyVariety: number;      // 0-1
  patterns: string[];           // ["checks-fuel-first", "compares-options"]
}
```

### Skill Progress
```typescript
type SkillPillar = 'EQ' | 'LOGIC' | 'CREATIVITY' | 'EXEC' | 'FIN' | 'LIFE' | 'TECH' | 'CIVIC';

interface SkillProgress {
  pillar: SkillPillar;
  subSkillId: string;                       // e.g. 'FIN_SAVING_VS_SPENDING'
  masteryLevel: 'struggling' | 'learning' | 'proficient' | 'mastered';
  lastSessionScore: number;                 // 0-1
  sessionCount: number;
  firstSeenAt: string;
  lastUpdatedAt: string;
}
```

### Suggestion Record
```typescript
type SuggestionType =
  | 'next-challenge'
  | 'remedial-focus'
  | 'real-world-activity'
  | 'conversation-starter';

interface SuggestionRecord {
  id: string;
  childProfileId: string;
  type: SuggestionType;
  confidence: number;                       // 0-1, from Rule Engine
  message: string;                          // Localised display text
  action?: { gameId: string; level: number };
  dismissed: boolean;
  actedOn: boolean;
  createdAt: string;
  expiresAt: string;                        // Suggestions expire after 48 h
  generatedBy: 'rule-engine' | 'ai';        // AI path is Premium only
}
```

### TTS Cache Record
```typescript
interface TTSCacheRecord {
  key: string;                              // hash(text + language + voiceId)
  audioBlob: Blob;                          // Cached audio for offline play
  language: string;
  durationMs: number;
  createdAt: string;
  // Eviction: LRU, max 50 entries per child profile
}
```

### AI Output Log
```typescript
interface AIOutputLog {
  id: string;
  childProfileId: string;
  promptType: 'suggestion' | 'narration' | 'insight';
  inputSummary: string;                     // NOT the full prompt (privacy)
  rawOutput: string;                        // What the AI returned
  filteredOutput: string;                   // After childSafetyFilter()
  confidenceScore: number;
  usedInProduct: boolean;                   // Did it pass the filter and get displayed?
  createdAt: string;
  // Auto-purge after 30 days — COPPA compliance
}
```

### Analytics Event
```typescript
interface AnalyticsEvent {
  event: string;
  userId: string;
  timestamp: number;
  details: Record<string, unknown>;
  meta: {
    deviceType: 'Mobile' | 'Desktop';
    platform: string;
    language: string;
    screen: string;
  };
}
```

## Storage Strategy

| Data Type | Primary Storage | Cache | Sync Frequency |
|-----------|-----------------|-------|----------------|
| User Profile | MariaDB | localStorage | On change |
| Game Progress | MariaDB | localStorage | On game complete |
| Session Analytics | MariaDB | — | On session end |
| Suggestions | MariaDB | localStorage | On dashboard open |
| AI Output Logs | MariaDB | — | Real-time (write-through) |
| TTS Audio Cache | localStorage | — | No sync (regenerate on demand) |
| Preferences | MariaDB | localStorage | On change |

---

# 11. SECURITY & COMPLIANCE

## COPPA/FERPA Requirements

- [ ] No personal data collection without parental consent (ages < 13)
- [ ] No third-party trackers for child data
- [ ] Data deletion available on request
- [ ] No behavioral advertising
- [ ] Parental controls for all settings

## Authentication Requirements

```typescript
// Required for all authenticated endpoints
interface AuthRequirements {
  jwt: string;           // Firebase ID token
  refreshToken: string;  // For token renewal
  rateLimit: '100/min';  // Per user
}
```

## Input Validation
- All user inputs validated with Zod
- Sanitize before Firestore writes
- Rate limiting on all API endpoints

## AI Security Rules
- [ ] Anthropic API key stored ONLY in Express backend `.env` — never in any `VITE_*` variable
- [ ] Every AI output passes through `childSafetyFilter()` before it is stored or displayed
- [ ] AI output logs (`AIOutputLog`) auto-purge after 30 days — COPPA compliance
- [ ] AI is never called for ages < 8 unless the parent has explicitly enabled AI insights in dashboard settings
- [ ] Prompt injection defence: all child/user input is sanitised before being included in any AI prompt
- [ ] Fallback rule: if the AI call fails or returns `confidenceScore < 0.6`, the Rule Engine output is used silently. The child never sees an error.

## TTS Security Rules
- [ ] TTS reads ONLY strings that exist in the locale JSON files — never raw user input, never unfiltered AI output
- [ ] Premium TTS (ElevenLabs) key is stored server-side only; audio is fetched via a signed proxy endpoint
- [ ] TTS audio cache is per child profile and is cleared on profile deletion

## Environment Variables
```bash
# Never commit these
VITE_FIREBASE_API_KEY=
VITE_STRIPE_PUBLIC_KEY=
STRIPE_SECRET_KEY=              # Server-side only
FIREBASE_SERVICE_ACCOUNT=       # Server-side only
ANTHROPIC_API_KEY=              # Server-side only — AI calls
ELEVENLABS_API_KEY=             # Server-side only — Premium TTS
ELEVENLABS_PROXY_SECRET=        # Signs TTS audio download URLs
```

---

# 12. TESTING REQUIREMENTS

## Test Coverage Requirements

| Type | Minimum Coverage | Tools |
|------|------------------|-------|
| Unit Tests | 80% for services | Vitest |
| Component Tests | 70% for game components | Vitest + Testing Library |
| E2E Tests | Critical paths only | Playwright |
| Accessibility | All interactive elements | axe-core |

## Required Test Cases per Feature

### Game Component Tests
```typescript
describe('HanoiGame', () => {
  // 1. Renders correctly
  it('renders initial state with correct number of disks');
  
  // 2. User interactions
  it('allows valid moves between rods');
  it('prevents invalid moves (larger on smaller)');
  
  // 3. Win condition
  it('detects win when all disks on target rod');
  
  // 4. Age-appropriate feedback
  it('shows reflection gate after 3 failures for ages 8+');
  it('does NOT show reflection gate for ages 5-7');
  
  // 5. Accessibility
  it('is keyboard navigable');
  it('has proper ARIA labels');
  
  // 6. Analytics
  it('tracks planning time on first move');
});
```

### Real-Life Skill Scenario Tests (template for FIN / LIFE / TECH / CIVIC)
```typescript
describe('MoneyMattersScenario', () => {
  // 1. TTS behaviour matches age
  it('auto-plays scenario text for ages 3-7');
  it('does NOT auto-play for ages 8+; requires tap');
  it('blocks gameplay and alerts parent if TTS fails for ages 3-7');

  // 2. Consequence chain — no "correct/wrong"
  it('shows the correct consequence for each decision path');
  it('never renders the words "correct" or "wrong"');

  // 3. Skill tracking
  it('records the correct sub-skill ID (e.g. FIN_SAVING_VS_SPENDING) on completion');
  it('updates SkillProgress.masteryLevel after 3 sessions at proficient+');

  // 4. Localisation completeness
  it('renders without text overflow in all 5 languages');
  it('selects the TTS voice that matches the active language');
});
```

### TTS Service Tests
```typescript
describe('TTSService', () => {
  it('uses Web Speech API by default');
  it('falls back to ElevenLabs when Web Speech is unavailable');
  it('enters visual-only mode when both engines fail (ages 8+)');
  it('blocks gameplay and triggers parent alert when both engines fail (ages 3-7)');
  it('applies the correct speed from TTS_SPEED_BY_AGE config');
  it('never reads raw user input — only localised strings from locale files');
  it('selects the child voice for ages ≤ 10 and the adult voice for ages 11+');
});
```

### Suggestion Engine Tests
```typescript
describe('SuggestionEngine', () => {
  it('triggers "next-challenge" when mastery ≥ 80% for 3 consecutive sessions');
  it('triggers "remedial-focus" when attempt count rises AND planning time drops');
  it('generates a "real-world-activity" from SKILL_TO_REALLIFE_MAP for the active sub-skill');
  it('generates a "conversation-starter" after the child completes a new pillar scenario');
  it('respects anti-spam cap: max 3 suggestions per day to parents');
  it('expires suggestions after 48 hours');
  it('never generates suggestions for sub-skills the child has not yet played');
});
```

---

# 13. PERFORMANCE & ACCESSIBILITY

## Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| First Contentful Paint | < 1.5s | Lighthouse |
| Time to Interactive | < 3s | Lighthouse |
| Bundle Size (gzipped) | < 200KB initial | Build output |
| Animation FPS | 60fps | DevTools |
| TTS first-word latency | < 500ms (Web Speech API) / < 1.5s (ElevenLabs) | `performance.now()` |
| AI suggestion generation | < 2s (Rule Engine) / < 4s (AI layer, Premium) | API response timer |
| Suggestion card render | < 300ms after data arrives | React Profiler |

## Accessibility Requirements (WCAG 2.1 AA)

- [ ] Color contrast ratio ≥ 4.5:1 (text) / 3:1 (large text)
- [ ] All images have alt text
- [ ] Keyboard navigation for all interactions
- [ ] Screen reader compatibility
- [ ] Focus indicators visible
- [ ] No content relies on color alone
- [ ] Reduced motion option available

## Accessibility Testing Commands
```bash
# Run axe-core accessibility audit
npm run test:a11y

# Check color contrast
npx lighthouse --only-categories=accessibility
```

---

# 14. DEPLOYMENT & INFRASTRUCTURE

## Environments

| Environment | URL | Purpose |
|-------------|-----|---------|
| Development | localhost:8080 | Local development |
| Preview | *.netlify.app | PR previews |
| Production | pequemente.com | Live site |

## Deployment Checklist

- [ ] All tests passing
- [ ] No TypeScript errors
- [ ] No console.log statements (except debug mode)
- [ ] Environment variables set
- [ ] Firebase rules deployed
- [ ] Lighthouse score > 90

## CI/CD Pipeline
```yaml
# .github/workflows/deploy.yml
on: [push]
jobs:
  test:
    - npm run lint
    - npm run test
    - npm run build
  deploy:
    - netlify deploy --prod (main branch only)
```

---

# 15. PRE-CODING CHECKLIST

Before writing ANY code, answer these questions:

## 1. Framework Alignment
- [ ] Which framework files does this feature relate to?
- [ ] Does it follow the Ten Commandments?
- [ ] Which age group is this for?

## 2. Technical Planning
- [ ] What files need to be created/modified?
- [ ] What types/interfaces are needed?
- [ ] What existing patterns can be reused?

## 3. User Impact
- [ ] What "wow moment" does this create?
- [ ] How does this make thinking visible?
- [ ] What does the parent dashboard show?
- [ ] Which of the 6 skill pillars does this feature serve? (EQ / LOGIC / FIN / LIFE / TECH / CIVIC)
- [ ] Does the suggestion engine need to know about this feature? If so, is it registered in `SKILL_TO_REALLIFE_MAP`?

## 4. TTS & Multilingual
- [ ] Does this screen show text to ages 3-7? → TTS must fire automatically.
- [ ] Does this screen show text to ages 8+? → Add a tap-to-hear 💬 button.
- [ ] Are all new strings added to ALL 5 locale files (en, es, hi, ar, de)?
- [ ] If the active language is Arabic → is the RTL layout correct?

## 5. Quality Checks
- [ ] What tests are needed? (Include a TTS-trigger test if the screen targets ages ≤ 7)
- [ ] What accessibility requirements apply?
- [ ] What are the performance implications? (TTS latency? AI latency?)

---

# 16. CODE REVIEW CHECKLIST

Every PR must pass these checks:

## Mandatory (All PRs)
- [ ] No TypeScript errors
- [ ] No `any` types
- [ ] No console.log (except intentional debugging)
- [ ] No hardcoded strings (use translations)
- [ ] Follows naming conventions
- [ ] Has JSDoc comments for public APIs

## Framework Compliance
- [ ] Does not violate Ten Commandments
- [ ] Uses "Thinking Tokens" not "XP" or "Points"
- [ ] No MCQ patterns
- [ ] Age-appropriate for target audience
- [ ] No public leaderboards for < 11
- [ ] 🔊 TTS: mandatory auto-play verified for ages 3-7; tap-to-hear button present for ages 8+
- [ ] 🌐 All new strings present in all 5 locale files (en, es, hi, ar, de)
- [ ] 🤖 AI: every AI output is filtered through `childSafetyFilter()` before display
- [ ] 💡 Suggestion Engine: any new skill or game is registered in `SKILL_TO_REALLIFE_MAP` if it maps to a real-world activity

## Quality
- [ ] Has unit tests for new functions
- [ ] Accessible (keyboard, screen reader)
- [ ] Mobile responsive
- [ ] Handles loading/error states

## Security
- [ ] No sensitive data in logs
- [ ] Input validation present
- [ ] No direct DOM manipulation

---

# 17. FRAMEWORK FILES REFERENCE

These 18 files are the **Single Source of Truth**. Always check them before coding.

### Layer 0 — Binding Law (read first, non-negotiable)
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 1 | `ARCHITECT.md` ← **this file** | Tech stack, coding standards, Ten Commandments, age rules, security, testing | Every PR |
| 2 | `MASTER_DESIGN_FRAMEWORK.md` | Product philosophy, age design bible, monetisation, error states, FTUE | Every feature decision |

### Layer 1 — Skill & Progress Engine
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 3 | `SKILL_BASED_QUESTION_SYSTEM.md` | 24 sub-skills taxonomy, question-set architecture, coverage tracking | Any question or skill work |
| 4 | `SELF_COMPARISON_SYSTEM.md` | Week-over-week progress calc, growth charts, mastery timeline | Any progress or dashboard work |

### Layer 2 — Real-Life Skills Expansion
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 5 | `REAL_LIFE_SKILLS_TAXONOMY.md` | 4 new pillars (FIN, LIFE, TECH, CIVIC), all sub-skill IDs, age bands | New game or new skill |
| 6 | `REAL_LIFE_QUESTION_BANK_SPEC.md` | Scenario blueprints for every new sub-skill | Writing scenario content |
| 7 | `SKILL_TAXONOMY_MASTER_CONFIG.ts` | Single config: all IDs, age eligibility, difficulty caps | Any code that imports skill data |

### Layer 3 — AI Integration
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 8 | `AI_INTEGRATION_BLUEPRINT.md` | Where AI is allowed / banned, architecture, safety constraints | Any AI feature |
| 9 | `AI_SAFETY_AND_GUARDRAILS.md` | Hard safety rules, prompt injection defence, child-safe filter spec | Before shipping any AI code |

### Layer 4 — Pedagogy & Psychology
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 10 | `PEDAGOGY_REFERENCE.md` | Singapore + Finland principles mapped to product rules | Game design decisions |
| 11 | `AGE_COGNITIVE_PROFILES.md` | Developmental psychology per age band | Feedback timing, UI complexity, retry behaviour |

### Layer 5 — Dashboards
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 12 | `PARENT_DASHBOARD_SPEC.md` | Cards, suggestion widgets, wow-moment triggers | Any parent dashboard work |
| 13 | `TEACHER_DASHBOARD_SPEC.md` | Heatmaps, teacher alerts, IEP exports | Any teacher dashboard work |

### Layer 6 — Data & Backend
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 14 | `DATA_MODELS_V2.md` | Updated TypeScript interfaces + MariaDB schema | Any DB or type work |
| 15 | `API_ENDPOINTS_V2.md` | All new / modified API routes | Any API work |

### Layer 7 — Quality Gates
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 16 | `TEST_STRATEGY.md` | Required test cases per pillar per age band | Before writing tests |
| 17 | `ACCESSIBILITY_AND_PERFORMANCE_CHECKLIST.md` | WCAG checks + perf budgets for new UIs | Before shipping |

### Layer 8 — Deployment & Rollout
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 18 | `ROLLOUT_PLAN.md` | Feature-flag strategy, A/B testing, AI kill-switch | Before deploying new skills or AI |

### Layer 9 — Platform Engines & Refactoring
| # | File | Contains | When to Reference |
|---|------|----------|-------------------|
| 19 | `REFACTORING_PLAN_V2.md` | Full hexagonal refactoring plan (Phases 0-6) | Any structural change |
| 20 | `ARCHITECT.md` §21-26 | Adaptive Engine, Session Engine, Content, Analytics, Multi-Tenant | Building any game/session/dashboard feature |

### Quick Decision Tree
```
NEW GAME or NEW SKILL?   → Read: 5, 6, 7, then 1, 2
AI-related?              → Read: 8, 9, then 1
DASHBOARD change?        → Read: 12 or 13, then 4, 14 — analytics: §25
DATABASE or API change?  → Read: 14, 15, then 3
TEST or DEPLOY task?     → Read: 16, 17, or 18
SESSION or QUESTION?     → Read: §22 (Adaptive Engine), §23 (Session Engine), §24 (Content)
ANALYTICS or METRICS?    → Read: §25 (Analytics Pipeline)
MULTI-TENANT or SaaS?    → Read: §26, REFACTORING_PLAN_V2.md Phase 4
STRUCTURAL / REFACTOR?   → Read: REFACTORING_PLAN_V2.md
Not sure?                → Start here (doc 1). It points you everywhere.
```

---

# TODO / Backlog (Architecture)

- **Completed (v4.0)**
    - [x] Hexagonal monorepo with 7 packages
    - [x] Adaptive Engine (ZPD + Spaced Repetition + Patterns)
    - [x] Session Engine (full lifecycle orchestrator)
    - [x] Content System (ContentRegistry + Generator + Zod validators)
    - [x] Analytics Pipeline (collectors + analyzers + event subscriber)
    - [x] DI Container + composition roots (web + api)
    - [x] RuleEngine refactored to thin Facade
    - [x] app.ts refactored to composable middleware
    - [x] TenantConfigService + TenantScopeMixin

- **Remaining**
    - [ ] Write concrete `IMasteryStore` adapter (localStorage + MariaDB)
    - [ ] Wire `SessionEngine` into game components (replace direct QuestionSelector calls)
    - [ ] Wire `AnalyticsSubscriber` in bootstrap.ts
    - [ ] Write `IAnalyticsSink` MariaDB adapter
    - [ ] Write `IMetricsReader` MariaDB adapter
    - [ ] Merge 3 duplicate Auth contexts into single `AuthContext` using `IAuthPort`
    - [ ] Migrate top-10 coupled services to accept ports via DI constructor
    - [ ] Backend: migrate remaining 5 bounded contexts to repository pattern
    - [ ] Backend: create application services (ProfileService, SessionService)
    - [ ] Backend: domain events + worker subscribers
    - [ ] Backend: tenant middleware (resolve tenant from JWT/subdomain)
    - [ ] Add `tenant_id` column to all MariaDB tables via migration
    - [ ] `dependency-cruiser` config for architecture boundary enforcement
    - [ ] Move remaining static questions to `@pq/content` ContentRegistry


---

# 18. OUTPUT FORMAT FOR AI ASSISTANTS

When generating code, use this format:

```markdown
=== FRAMEWORK ALIGNMENT ===
• Files referenced: [list relevant framework files by # from the 18-doc map]
• Commandments verified: [which of the 10 apply]
• Age group: [target age band]
• Skill pillar(s): [EQ | LOGIC | FIN | LIFE | TECH | CIVIC]
• TTS behaviour: [auto-play | tap-to-hear | not applicable] — mandatory check for ages ≤ 7
• AI involved?: [yes — output filtered | no]

=== IMPLEMENTATION ===

[filepath: src/components/game/MyComponent.tsx]
Purpose: [one-line description]
Depends on: [imports]
Used by: [consumers]

```typescript
// Code here
```

=== TESTS REQUIRED ===
• [list key test cases]

=== ACCESSIBILITY ===
• [list a11y considerations]
```

---

---

# 19. THE 8 SKILL PILLARS QUICK REFERENCE

> **Source of truth:** `doc/skill-taxonomy.master.json` v1.2 → `packages/config/src/skills/ids.ts`

| Pillar | Name | Game Mode | Sub-skills | Min Age | Tier |
|--------|------|-----------|------------|---------|------|
| `EQ` | Emotional Intelligence | Think & Feel | 10 (EQ_EMOTION_AWARENESS … EQ_RESILIENCE) | 3 | Free |
| `LOGIC` | Logical Reasoning | Logic Detectives | 18 (LOGIC_SORTING … LOGIC_ARGUMENTATION) | 3 | Free |
| `CREATIVITY` | Creativity | Creative Lab | 6 (CREATE_DIVERGENT … CREATE_AESTHETIC) | 3 | Free |
| `EXEC` | Executive Function | Focus Arena | 8 (EXEC_INITIATION … EXEC_PRESENTATION) | 4 | Free |
| `FIN` | Financial Literacy | Money Matters | 8 | 3 | **Premium** |
| `LIFE` | Life Mastery | Real World | 8 | 3 | **Premium** |
| `TECH` | Digital & Tech Thinking | Tech Detectives | 8 | 5 | **Premium** |
| `CIVIC` | Social & Civic Responsibility | Community Builder | 8 | 3 | **Premium** |

> **Import rule:** All IDs live in `@pequemente/config/skills`. Never hard-code them.

---

# 20. TTS ENGINEERING RULES

TTS is a first-class architectural system, not an add-on. These rules are binding.

## Engine Fallback Chain
```
1. Web Speech API          → Free. Browser-native. All 5 languages. Primary for ALL tiers.
2. ElevenLabs (proxy)      → Premium only. Better child voices. Audio fetched via signed backend proxy.
3. Visual-only fallback    → Ages 8+: show enlarged text, disable audio silently.
   Ages 3-7: BLOCKED — see Mandatory table below.
```

## Mandatory vs Optional by Age
| Age Band | TTS Behaviour | If TTS Fails |
|----------|---------------|--------------|
| 3-5 | 🔊 **Auto-play on screen load.** Child cannot proceed until audio finishes. | Block gameplay. Show parent alert: *"Audio is required. Please check device volume."* |
| 5-7 | 🔊 **Auto-play after 3 s pause.** Gives child time to absorb visuals first. | Block gameplay. Same parent alert as above. |
| 8-10 | Tap 💬 icon to hear. Text always visible. | Continue silently. No alert. |
| 11-13 | Tap 💬 icon. Text-first design. | Continue silently. |
| 14-17 | Tap 💬 icon. Child controls audio entirely. | Continue silently. |

## Speed Configuration
```typescript
// src/config/ttsConfig.ts
const TTS_SPEED_BY_AGE: Record<string, number> = {
  '3-5':  0.75,   // Slower — young children need processing time
  '5-7':  0.85,
  '8-10': 1.0,
  '11-13':1.0,
  '14-17':1.0,
};
```

## What TTS Is Allowed to Read
| ✅ Allowed | ❌ Forbidden |
|------------|--------------|
| Localised strings from locale JSON files | Raw user input (anything the child typed) |
| Scenario setup text | Unfiltered AI output (must pass `childSafetyFilter` first) |
| Choice-option labels | Any string not present in a locale file |
| Consequence narration | Parent or teacher names |
| Hint text | Debug or error messages |
| Suggestion text on parent dashboard | |

## Voice Map
```typescript
// src/config/ttsConfig.ts
// Child voice for ages ≤ 10; adult voice for ages 11+ and all dashboard text
const VOICE_MAP: Record<string, { child: string; adult: string }> = {
  en: { child: 'en-GB-Female-Child', adult: 'en-GB-Female' },
  es: { child: 'es-ES-Female-Child', adult: 'es-ES-Female' },
  hi: { child: 'hi-IN-Female-Child', adult: 'hi-IN-Female' },
  ar: { child: 'ar-SA-Female-Child', adult: 'ar-SA-Female' },
  de: { child: 'de-DE-Female-Child', adult: 'de-DE-Female' },
};
```

## Hook Usage Pattern
```typescript
// Every game screen that displays text to a child must use this hook:
const { speak, isSpeaking, ttsAvailable } = useTTS();

// On scenario load — ages 3-7 auto-trigger; ages 8+ wait for user tap
useEffect(() => {
  if (child.ageGroup === '3-5') {
    speak(scenarioText, { lang: activeLanguage });
  } else if (child.ageGroup === '5-7') {
    const timer = setTimeout(() => speak(scenarioText, { lang: activeLanguage }), 3000);
    return () => clearTimeout(timer);
  }
  // ages 8+: speak() is called from the 💬 button's onClick
}, [scenarioText]);
```

---

## §27: Question Set Management System (April 2026)

### 27.1 Overview

The Question Set Management system provides **session continuity**, **non-repetition**, and **scaffolded progression** for all game modules. Questions are grouped into themed sets of 5 per sub-skill per age band.

**Design Philosophy — Teacher/Psychologist/Brain-Trainer Lens:**
- **Primary Teacher**: Sets within a sub-skill increase in complexity (scaffolded learning)
- **Child Psychologist**: Sessions resume from last active set (emotional safety — no lost progress)
- **Brain Trainer**: Sub-skills rotate across sessions for breadth (spaced exposure)

### 27.2 Architecture

```
┌─────────────────────────────────────────────────────┐
│                  SessionEngine                       │
│  (unchanged — calls getQuestion() on provider)       │
└──────────────────┬──────────────────────────────────┘
                   │
        ┌──────────▼──────────┐
        │ SetAwareContent-    │   ← Decorator pattern
        │ Provider             │   Constrains content to
        │ (implements          │   active set's 5 question IDs
        │  IContentProvider)   │
        └──────────┬──────────┘
                   │
        ┌──────────▼──────────┐
        │ Inner Content-      │   ← Original provider
        │ Provider             │   Fetches actual question
        │ (unchanged)          │   content by ID
        └─────────────────────┘

┌─────────────────────────────────────────────────────┐
│           QuestionSetSelector                        │
│  (pure functions — no I/O)                           │
│                                                      │
│  selectNextSet()     → picks next unattempted set    │
│  resumeOrAssign()    → session continuity            │
│  advanceSetProgress() → tracks answered questions    │
│  filterEligibleSets() → age-band + sub-skill gating │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│           ISetProgressStore (Port)                    │
│  (persists set progress and assignments)             │
│                                                      │
│  Adapters: LocalStorage, Firestore, InMemory(test)   │
└─────────────────────────────────────────────────────┘
```

### 27.3 Domain Types

| Type | Purpose | Location |
|------|---------|----------|
| `QuestionSetDefinition` | 5 themed questions for a sub-skill + age band | `@pequemente/pedagogy/question-set/types` |
| `SetProgress` | Child's progress through a set | `@pequemente/pedagogy/question-set/types` |
| `SetAssignment` | Active set + completed set IDs per child | `@pequemente/pedagogy/question-set/types` |
| `ISetProgressStore` | Persistence port | `@pequemente/shared/ports/ISetProgressStore` |

### 27.4 Set Selection Algorithm

```
1. Filter eligible sets:
   - ageBand must match child's current band (resolveAgeBand())
   - Sub-skill min age must be ≤ child's age (SUBSKILL_MIN_AGE)
   - Set must have exactly 5 questions (QUESTIONS_PER_SET)

2. Exclude completed sets (non-repetition guarantee)

3. If session has covered sub-skills → prefer uncovered ones (breadth)

4. Within candidates → pick lowest setIndex (scaffolded progression)
```

### 27.5 Session Continuity Flow

```
Child logs in:
  1. getActiveSetProgress(profileId, moduleId) → SetProgress | null
  2. If in-progress → resumeOrAssign() returns same set
  3. If null → selectNextSet() picks next unattempted set
  4. SetAwareContentProvider.activateSet(set, progress)
  5. SessionEngine.startSession() proceeds normally

Child answers a question:
  1. SessionEngine.submitAnswer() → AnswerEvaluation
  2. advanceSetProgress(progress, questionId) → updated progress
  3. saveSetProgress(updated)
  4. If set complete → markSetCompleted() + publish SET_COMPLETED event

Child leaves mid-set:
  1. SessionEngine.pause() → saveSetProgress(current)
  2. Next login → step 1 above (resume from currentIndex)
```

### 27.6 Non-Repetition Guarantees

| Level | Mechanism |
|-------|-----------|
| Within-session | SessionEngine.history.excludeIds (existing) |
| Within-set | SetProgress.attemptedQuestionIds |
| Across-sets | SetAssignment.completedSetIds excludes already-finished sets |
| Global (cross-module) | IQuestionHistoryRepository.getRecentQuestionIds (existing) |

### 27.7 Module Requirements

Every game module MUST:
1. Define `QUESTION_SET_DEFINITIONS` in `<module>/data/sets/index.ts`
2. Export `SUBSKILL_MIN_AGE` map in engine/levelAgeGating.ts
3. Have `questionSetContinuity.integration.test.ts` in `__tests__/`
4. Each set has exactly 5 questions, a theme, and a cognitiveObjective

### 27.8 Cognitive Development Integration

The set system enforces cognitive-development principles at the data layer:

| Principle | Implementation |
|-----------|---------------|
| Scaffolded discovery | setIndex 0 = introductory; higher = more nuanced |
| Zone of Proximal Development | AdaptiveEngine adjusts difficulty within set bounds |
| Spaced repetition | Completed sets excluded; mastered skills reviewed via spacing strategy |
| Concrete → Abstract | Ages 3-7 sets use tangible themes; 8+ use abstract/logical themes |
| Cognitive load management | Max 3 choices ages 3-5, max 4 ages 5-7 (enforced in UI, validated in compliance tests) |

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Jan 2026 | — | Initial template |
| 2.0 | Jan 17, 2026 | Co-Founder Team | Complete redesign with concrete standards |
| 3.0 | Feb 1, 2026 | Co-Founder + Child Psychologist + Education Specialist | Major update — 48 gaps closed. MariaDB primary DB. TTS + AI layer. 6 pillars. 18-doc framework. |
| **4.0** | **Apr 9, 2026** | **Architecture Team** | **Hexagonal monorepo refactoring. Added 7 new packages (@pq/pedagogy, @pq/content, @pq/analytics, @pq/config, @pq/db, @pq/firebase, @pq/shared expanded). New core engines: Adaptive Engine (ZPD + Spaced Repetition + Pattern Detection), Session Engine (full lifecycle orchestrator), Content System (ContentRegistry + Generator + Validator), Analytics Pipeline (event-driven collectors + analyzers), Multi-Tenant readiness (TenantConfigService + TenantScopeMixin). DI container (ServiceContainer + composition roots for web/api). GoF patterns applied: Strategy, Facade, Factory, Singleton, Observer, Adapter, Decorator, Template Method, Chain of Responsibility, Command. RuleEngine God Class (821 lines) split into 4 Strategy classes + thin Facade. app.ts God Class (280 lines) split into 5 composable modules. ESLint complexity gates enforced. Architecture boundary rules. New sections 21-26 added.** |
| **4.1** | **Apr 14, 2026** | **Architecture Team** | **Added §27: Question Set Management System. QuestionSetSelector (pure logic), SetAwareContentProvider (decorator), ISetProgressStore (port). Session continuity, non-repetition, age-band gating. Teacher/Psychologist/Brain-Trainer lens integrated into all set design rules.** |

---

# 21. MONOREPO PACKAGE ARCHITECTURE

## Package Map

| Package | npm Name | Contains | Depends On |
|---------|----------|----------|------------|
| `packages/shared` | `@pequemente/shared` | Ports, repository interfaces, DI container, tenant types, decorators | Nothing |
| `packages/pedagogy` | `@pequemente/pedagogy` | Adaptive Engine, Session Engine, strategies, ZPD, spacing | `@pq/shared` (types only) |
| `packages/content` | `@pequemente/content` | ContentRegistry, QuestionGenerator, validators | `zod` |
| `packages/analytics` | `@pequemente/analytics` | Collectors, analyzers, event subscriber, sink/reader ports | `@pq/shared` (types only) |
| `packages/config` | `@pequemente/config` | Age bands, feature flags, game config | Nothing |
| `packages/db` | `@pequemente/db` | Sequelize connection factory | `sequelize` |
| `packages/firebase` | `@pequemente/firebase` | Auth adapter factory (admin + client) | `firebase`, `firebase-admin` |

## DI Container

No external library. Lightweight symbol-based container in `@pq/shared/di/ServiceContainer.ts`.

```typescript
// Register in bootstrap.ts (composition root):
ServiceContainer.singleton(TOKENS.Auth, () => new FirebaseAuthAdapter());
ServiceContainer.singleton(TOKENS.TTS, () => new TTSFallbackChainAdapter([new WebSpeechTTSAdapter()]));

// Resolve in components via React hook:
const tts = useService<ITTSPort>(TOKENS.TTS);
```

Each app (web, api, worker) has its own `bootstrap.ts` + `tokens.ts`.

---

# 22. ADAPTIVE ENGINE

> **Location:** `packages/pedagogy/src/adaptive-engine/`

The brain of the platform. Decides WHAT to teach next. Pure logic — no I/O.

## Decision Priority (checked in order)

| Priority | Strategy | Trigger | Output |
|----------|----------|---------|--------|
| 1 | **Spaced Repetition** | Mastered skill is overdue for review | Review that skill |
| 2 | **Weakness Focus** | Accuracy < 60% on a skill | Drill the weak skill at ZPD difficulty |
| 3 | **Coverage** | Skills not yet touched this session | Rotate to uncovered skill |
| 4 | **ZPD (default)** | None of above triggered | Continue current skill, adjust difficulty |

## ZPD Configuration

```
Comfort zone:     accuracy > 85%  → increase challenge
ZPD sweet spot:   accuracy 55-85% → maintain challenge (optimal learning)
Frustration zone: accuracy < 55%  → decrease challenge
```

Target accuracy: **70%** (Vygotsky's Zone of Proximal Development).

## Spaced Repetition

Modified SM-2: exponential intervals. On correct review → interval × 2.0. On lapse → interval × 0.5. Minimum 1 minute, maximum 7 days.

## API

```typescript
const engine = new AdaptiveEngine();
const decision = engine.decide({
  user: { profileId, age, ageGroup, ... },
  skills: { masteryMap, weakSkills, strongSkills },
  session: { moduleId, questionsAnswered, currentDifficulty, ... },
  history: [{ subSkillId, correct, difficulty, responseTimeMs, timestamp }],
});
// → { nextSubSkillId, nextDifficulty, questionType, reason, strategy, confidence }
```

---

# 23. SESSION ENGINE

> **Location:** `packages/pedagogy/src/session-engine/`

The orchestrator. Owns the complete learning session lifecycle.

## Lifecycle

```
startSession(config) → SessionState
    ↓
nextQuestion() → QuestionDelivery     (calls AdaptiveEngine.decide())
    ↓
submitAnswer(submission) → AnswerEvaluation  (updates mastery, publishes events)
    ↓
... repeat ...
    ↓
endSession() → SessionSummary         (publishes session:completed)
```

## Dependencies (injected via constructor — DIP)

| Port | Purpose | Web Adapter | API Adapter |
|------|---------|-------------|-------------|
| `IContentProvider` | Fetch questions | `ContentProviderAdapter` | Same |
| `IMasteryStore` | Read/write mastery | `LocalMasteryStore` | `SequelizeMasteryStore` |
| `IEventSink` | Publish domain events | `InMemoryEventBus` | `DomainEventBus` |

## Events Published

| Event | When | Payload |
|-------|------|---------|
| `session:started` | `startSession()` | sessionId, profileId, moduleId |
| `session:question-served` | `nextQuestion()` | questionId, subSkillId, difficulty, strategy |
| `session:answer-submitted` | `submitAnswer()` | all AnswerRecord fields |
| `session:mastery-updated` | Mastery level changes | profileId, subSkillId, from, to |
| `session:completed` | `endSession()` | accuracy, totalQuestions, durationMs |

---

# 23.5. ELITE ADAPTIVE ARCHITECTURE (v2)

> **Location:** `packages/pedagogy/src/` (10 new sub-modules)
> **Full spec:** `doc/ADAPTIVE_LOGIC_ELITE.md`

Transforms the adaptive engine from rule-based → predictive + personalized + self-improving.

## New Modules

| Module | Path | One-Line Responsibility |
|--------|------|------------------------|
| **Micro-Skill Graph** | `micro-skill-graph/` | Decomposes sub-skills into atomic capabilities |
| **Confidence Scoring** | `confidence-scoring/` | Classifies HOW the child answered (not just WHAT) |
| **Learner Profile** | `learner-profile/` | Cognitive/behavioral/emotional style per child |
| **Adaptive Zones** | `adaptive-zones/` | Dynamic 4-zone model (comfort/learning/struggle/frustration) |
| **NBQ Engine** | `nbq-engine/` | Multi-factor "Next Best Question" scoring |
| **Intervention** | `intervention/` | Situation → action mapping with rate limiting |
| **Engagement Intelligence** | `engagement-intelligence/` | Real-time rage-tap/pause/exit detection |
| **Predictive Promotion** | `predictive-promotion/` | Early band readiness prediction |
| **Data Feedback Loop** | `data-loop/` | Self-learning from aggregate data |
| **Explainability** | `explainability/` | Human-readable parent insights |
| **Mission Engine** | `mission-engine/` | Content generation spec (AI, UGC, infinite content) |

## Data Flow

```
Child Interaction → Signal Capture → Learner Profile → Micro-Skill Graph
→ Adaptive Zone Engine → NBQ Engine → Intervention Engine → Question Delivery
→ Data Feedback Loop (async)
```

## Key Design Rules

1. All new fields are **optional** (backward compatible)
2. All engines are **pure functions** (no I/O, no side effects)
3. Feature flags control activation: `useNBQ`, `useEngagementIntelligence`
4. **Intervention limit:** max 4 per session, 60s cooldown per type
5. **Predictive promotion guard:** min 3 sets + 3 sessions before early promote

---

# 24. CONTENT SYSTEM

> **Location:** `packages/content/`

Canonical content layer. All questions from any source conform to `QuestionDefinition`.

## Three Content Sources

| Source | Where | Validation |
|--------|-------|-----------|
| **Static** | Bundled in `@pq/content` + `apps/web/src/data/` | Zod at build time |
| **Teacher-created** | MariaDB via API | Zod at write time |
| **AI-generated** | `QuestionGenerator` from templates | Zod at generation time |

## ContentRegistry

In-memory indexed store. O(1) lookup by `subSkillId:difficulty`.

```typescript
const registry = new ContentRegistry();
registry.addBatch(staticQuestions);

const question = registry.findOne({
  subSkillId: 'EQ_EMPATHY',
  difficulty: 'medium',
  excludeIds: alreadyAnswered,
});
```

## QuestionDefinition Shape

Every question MUST have:
- `id`, `version`, `source` (static | teacher | ai-generated)
- `pillar`, `subSkillId`, `ageBand`, `difficulty`, `questionType`
- `scenario` (title + description)
- `choices[]` with `qualityRank` (0 = best, NOT "correct/wrong" — per Commandment #1)
- `reflection?` (prompt for ages 8+)
- `translations?` (base languages only: `en | es | fr | ar | hi | de`; regional overrides resolve via fallback chain)

## Localization Ownership (Binding)

### App-level i18n
- Owns: language registry, locale metadata, direction, app chrome, shared shell labels
- Path: `apps/web/src/i18n/` + `apps/web/src/locales/`
- Example: language picker labels, parent dashboard chrome, shared buttons

### Module-level i18n
- Owns: question content, feedback packs, scenario packs, module-only static UI
- Path: `apps/web/src/components/game/<module>/i18n/`
- Example: Think-Feel consequence translations, Logic Detectives UI strings

### Fallback Strategy
Use **base-language fallback** only at the registry level:

```typescript
fr-CA -> fr -> en
es-MX -> es -> en
ar-AE -> ar -> en
```

Do not duplicate complete content trees for country variants unless there is a real pedagogical, cultural, or compliance reason.

### Future i18n Rules
1. Add new base languages to the central registry first.
2. Add regional variants only as overrides, not full copies.
3. Keep module translations co-located with module content.
4. Validate localized content in module tests, not only app-level tests.
5. Never import module translation packs into unrelated modules.

## Zod Validation

```typescript
import { validateQuestion } from '@pequemente/content';
const result = validateQuestion(data);  // → { success, data | error }
```

---

# 25. ANALYTICS PIPELINE

> **Location:** `packages/analytics/`

Event-driven. Subscribes to session events, produces structured metrics.

## Architecture

```
SessionEngine publishes events
        │
        ▼
AnalyticsSubscriber (listens on IEventBusPort)
        │
        ├──► SessionCollector   → session.completed, engagement.session_count
        ├──► MasteryCollector   → mastery.changed (direction: up/down/stable)
        └──► EngagementCollector → engagement.session_start, engagement.session_abandon
                    │
                    ▼
            IAnalyticsSink.write()  → MariaDB / queue / file
                    │
                    ▼
            IMetricsReader.read()  → Dashboards
                    │
                    ├──► RetentionAnalyzer    → forgetting curves, optimal review intervals
                    └──► GrowthTrajectoryAnalyzer → week-over-week growth, "wow moments"
```

## Wow Moments (Parent Dashboard)

Generated by `GrowthTrajectoryAnalyzer`:
- `"🎉 3 skills improved this week! EQ_EMPATHY grew 15%."`
- `"🌟 Amazing growth in LOGIC_PATTERNS — up 20% this week!"`

---

# 26. MULTI-TENANT / SaaS READINESS

## Tenant Config Layering

```
System Defaults → Plan Defaults → Tenant Overrides → User Preferences
```

| Layer | Example |
|-------|---------|
| System | `maxQuestionsPerSession: 10` |
| Plan (premium) | `maxQuestionsPerSession: 20, enabledPillars: all 6` |
| Tenant (School A) | `maxDifficulty: 'hard'` (disable expert for younger classrooms) |

## Key Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `TenantContext` | `@pq/shared/tenant/` | Type + DEFAULT_TENANT |
| `TenantConfigService` | `@pq/shared/tenant/` | Resolve merged config per tenant |
| `TenantScopeMixin` | `@pq/shared/tenant/` | Adds `tenant_id` WHERE clause to repos |
| `TenantScopedStorageAdapter` | `@pq/shared/decorators/` | Key namespacing for localStorage |

## Feature Flags per Tenant

```typescript
const configService = new TenantConfigService();
configService.isFeatureEnabled(tenant, 'languageBee');   // → true/false
configService.isPillarEnabled(tenant, 'FIN');             // → true/false
```

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Jan 2026 | — | Initial template |
| 2.0 | Jan 17, 2026 | Co-Founder Team | Complete redesign with concrete standards |
| 3.0 | Feb 1, 2026 | Co-Founder + Child Psychologist + Education Specialist | Major update — 48 gaps closed. MariaDB primary DB. TTS + AI layer. 6 pillars. 18-doc framework. |
| **4.0** | **Apr 9, 2026** | **Architecture Team** | **Hexagonal monorepo refactoring. Added 7 new packages (@pq/pedagogy, @pq/content, @pq/analytics, @pq/config, @pq/db, @pq/firebase, @pq/shared expanded). New core engines: Adaptive Engine (ZPD + Spaced Repetition + Pattern Detection), Session Engine (full lifecycle orchestrator), Content System (ContentRegistry + Generator + Validator), Analytics Pipeline (event-driven collectors + analyzers), Multi-Tenant readiness (TenantConfigService + TenantScopeMixin). DI container (ServiceContainer + composition roots for web/api). GoF patterns applied: Strategy, Facade, Factory, Singleton, Observer, Adapter, Decorator, Template Method, Chain of Responsibility, Command. RuleEngine God Class (821 lines) split into 4 Strategy classes + thin Facade. app.ts God Class (280 lines) split into 5 composable modules. ESLint complexity gates enforced. Architecture boundary rules. New sections 21-26 added.** |

---

**This document is binding. When in doubt, reference this. When this is insufficient, reference MASTER_DESIGN_FRAMEWORK.md.**

---

## 27. MODULE REFERENCE TABLE (Added April 2026)

For per-module functional + technical architecture, see `doc/modules/`:

| Module | ID | Primary Doc | Status |
|--------|----|-------------|--------|
| Think-Feel (EQ) | `think-feel` | `doc/modules/THINK_FEEL_MODULE.md` | ✅ Active |
| Logic Detectives | `logic-detectives` | `doc/modules/LOGIC_DETECTIVES_MODULE.md` | 🟡 Content in progress |
| LanguageBee | `languagebee` | `doc/modules/LANGUAGEBEE_MODULE.md` | ✅ Active |
| Clock Master | `clock-master` | `doc/modules/CLOCK_MASTER_AND_HORA_ESPANOLA_MODULE.md` | ✅ Reference implementation |
| Hora Española | `hora-espanola` | `doc/modules/CLOCK_MASTER_AND_HORA_ESPANOLA_MODULE.md` | 🟡 Phases 1-4 |
| Time Quest | `time-quest` | Reference: `doc/UNIFIED_SESSION_ARCHITECTURE.md` | ✅ Active |

**Full documentation navigation:** `doc/INDEX.md`

**Question Set Architecture (all modules):** `doc/QUESTION_SET_ARCHITECTURE.md`

**Now go build something magical. 🚀**
