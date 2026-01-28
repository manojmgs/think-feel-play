# 🏗️ ARCHITECT: The Definitive Engineering & Design Bible
## Think-Feel-Play — "The Thinking Operating System"

**Version:** 2.0  
**Last Updated:** January 17, 2026  
**Status:** Active — Binding for All Development  
**Owner:** Co-Founder Team  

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

## Success Looks Like
- Child says: *"This game is fun!"*
- Parent says: *"I can finally see how my child thinks!"*
- Teacher says: *"This shows what tests cannot."*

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
| **Backend** | Firebase (Auth, Firestore) | Auth + real-time database |
| **Serverless** | Netlify Functions | Payment processing, webhooks |
| **Payments** | Stripe + Manual flows | Regional pricing support |
| **Hosting** | Netlify | Static site + edge functions |
| **Audio** | Howler.js | Cross-browser sound effects |
| **Forms** | React Hook Form + Zod | Typed forms with validation |
| **Testing** | Vitest + Playwright | Unit + E2E testing |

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

---

# 5. ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                            │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │    Pages    │  │  Components │  │   Contexts  │  │   Hooks     │ │
│  │  (Routes)   │  │  (UI + Game)│  │  (State)    │  │  (Logic)    │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘ │
│         └─────────────────┴─────────────────┴─────────────────┘     │
│                                    │                                │
│  ┌─────────────────────────────────▼────────────────────────────┐   │
│  │                        Services Layer                         │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │   │
│  │  │ Analytics    │  │ CloudSync    │  │ Payment      │        │   │
│  │  │ Service      │  │ Service      │  │ Service      │        │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘        │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         BACKEND (Firebase + Netlify)                │
├─────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐     │
│  │ Firebase Auth   │  │ Firestore DB    │  │ Netlify         │     │
│  │ (Google, Email, │  │ (Users,         │  │ Functions       │     │
│  │  Phone)         │  │  Progress,      │  │ (Payments,      │     │
│  │                 │  │  Analytics)     │  │  Webhooks)      │     │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘     │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow Principles

1. **Rule Engine First, AI Second**
   - Deterministic logic (win/lose, level unlock) → Rule Engine
   - Natural language summaries, recommendations → AI (optional)

2. **Offline-First**
   - localStorage as primary storage
   - Cloud sync as backup/cross-device
   - Queue operations when offline

3. **Privacy by Design**
   - Minimal data collection
   - Age-appropriate consent
   - No selling of child data (ever)

---

# 6. DIRECTORY STRUCTURE

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # shadcn/ui base components
│   ├── game/            # Game-specific components
│   │   ├── tower-hanoi/ # Tower of Hanoi game
│   │   ├── clock-quest/ # Clock Quest game
│   │   ├── lego/        # LEGO Builder game
│   │   └── [game-name]/ # Each game gets its own folder
│   ├── admin/           # Admin panel components
│   ├── auth/            # Authentication components
│   ├── dashboard/       # Child/Parent/Teacher dashboards
│   └── feedback/        # Feedback & reflection components
│
├── config/              # App configuration
│   ├── firebase.ts      # Firebase config
│   ├── featureFlags.ts  # Feature toggles
│   ├── pricing.ts       # Regional pricing
│   └── gameConfig.ts    # Game-wide settings
│
├── contexts/            # React Context providers
│   ├── AuthContext.tsx  # Authentication state
│   ├── LanguageContext.tsx
│   └── CloudSyncContext.tsx
│
├── data/                # Static data & content
│   ├── games/           # Game-specific questions/content
│   └── contentTemplates.ts
│
├── hooks/               # Custom React hooks
│   ├── useSoundEffects.ts
│   ├── usePlayerProfile.ts
│   └── useReflectionGate.ts  # (To implement)
│
├── lib/                 # Utility functions
│   ├── utils.ts         # General utilities
│   ├── hanoiEngine.ts   # Tower of Hanoi game logic
│   └── accessControl.ts # Permission checks
│
├── locales/             # i18n translations
│   ├── en.json
│   ├── es.json
│   └── hi.json
│
├── pages/               # Route pages
│   └── Index.tsx
│
├── services/            # External service integrations
│   ├── AnalyticsService.ts
│   ├── PaymentService.ts
│   ├── storage/         # Storage services
│   │   ├── cloudSyncService.ts
│   │   ├── storageService.ts
│   │   └── progressAggregator.ts
│   └── game/            # Game-specific services
│       └── QuestionSelector.ts
│
└── types/               # TypeScript type definitions
    ├── hanoi.ts
    └── index.ts
```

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

### Ages 5-7 (Causal Thinkers)
- [ ] "Arrange-before-go" UI pattern
- [ ] Single variable introduction at a time
- [ ] Visual fuel/resource gauges
- [ ] Supportive narration
- [ ] Unlimited retries with quick reset

### Ages 8-10 (Strategic Planners)
- [ ] Reflection gate after 3 failed attempts
- [ ] Pattern summaries ("You've rushed 3 times...")
- [ ] Planning time tracking
- [ ] Multiple strategy options visible
- [ ] Trade-offs made explicit

### Ages 11-13 (Systems Thinkers)
- [ ] Resource-based retry system ("Thinking Tokens")
- [ ] Multi-level feedback (local + session + trends)
- [ ] Hidden variables allowed
- [ ] Self-analysis dashboards
- [ ] ⚠️ No public leaderboards

### Ages 14-17 (Mastery & Meta-Cognition)
- [ ] Self-managed challenge settings
- [ ] Long-horizon consequence tracking
- [ ] Meta-statistics ("Your planning improved 40%")
- [ ] Portfolio building explicit
- [ ] Root-cause analysis after failures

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
- "The penguin reached the ice shelf!"
- "That path used 30% less fuel"
- "Let's see what happens..."
- "The bridge wasn't strong enough this time"
- "You planned for 23 seconds before starting"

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

| Data Type | Primary Storage | Backup | Sync Frequency |
|-----------|-----------------|--------|----------------|
| User Profile | Firestore | — | On change |
| Game Progress | localStorage | Firestore | On game complete |
| Session Analytics | Firestore | — | Real-time |
| Preferences | localStorage | Firestore | On change |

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

## Environment Variables
```bash
# Never commit these
VITE_FIREBASE_API_KEY=
VITE_STRIPE_PUBLIC_KEY=
STRIPE_SECRET_KEY=          # Server-side only
FIREBASE_SERVICE_ACCOUNT=   # Server-side only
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

---

# 13. PERFORMANCE & ACCESSIBILITY

## Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| First Contentful Paint | < 1.5s | Lighthouse |
| Time to Interactive | < 3s | Lighthouse |
| Bundle Size (gzipped) | < 200KB initial | Build output |
| Animation FPS | 60fps | DevTools |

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

## 4. Quality Checks
- [ ] What tests are needed?
- [ ] What accessibility requirements apply?
- [ ] What are the performance implications?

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

These files are the **Single Source of Truth**. Always check them before coding:

| File | Contains | When to Reference |
|------|----------|-------------------|
| `MASTER_DESIGN_FRAMEWORK.md` | Complete design philosophy | Every feature decision |
| `Complete Age-Specific Design Rules` | Cognitive rules per age | Any UI/UX work |
| `FAQ for Your Team` | Quick answers + Ten Commandments | Daily reference |
| `Rule Engine Algorithms` | Pattern detection pseudocode | Analytics features |
| `Complete Technical Data Models` | All storage schemas | Any data work |
| `Monetization Strategy` | Tier definitions, ethics | Payment features |
| `Full Game Design Template` | Game design checklist | New game development |
| `DEVELOPMENT_PLAN_PHASE1.md` | Current sprint tasks | Daily prioritization |

---

# TODO / Backlog (Architecture)

- **Local-first persistence, modular adapters**
  - [ ] Review/decide whether to keep or defer `BrowserLocalStorageAdapter` unit tests (currently low priority).
  - [ ] Standardize a pattern for local caching to reduce Firebase reads/writes (TTL, idempotent writes, debounced flush).
  - [ ] Extract other local-first repositories (e.g., insights cache, leaderboard cache) behind `domain/ports/*` + `infra/*` adapters.


---

# 18. OUTPUT FORMAT FOR AI ASSISTANTS

When generating code, use this format:

```markdown
=== FRAMEWORK ALIGNMENT ===
• Files referenced: [list relevant framework files]
• Commandments verified: [which of the 10 apply]
• Age group: [target age band]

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

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Jan 2026 | — | Initial template |
| 2.0 | Jan 17, 2026 | Co-Founder Team | Complete redesign with concrete standards |

---

**This document is binding. When in doubt, reference this. When this is insufficient, reference MASTER_DESIGN_FRAMEWORK.md.**

**Now go build something magical. 🚀**
