# 🧠 THE THINKING OPERATING SYSTEM
## Master Design Framework for Think-Feel-Play
### Version 4.0 — The Definitive Blueprint

**Last Updated:** February 1, 2026  
**Status:** Active — Single Source of Truth  
**Authors:** Manoj Singh (CEO) + Product Owner + QA + Technical Architect + Child Psychologist + Education Specialist

---

> **"We are building the world's first Thinking Operating System—a platform that makes cognitive development visible, measurable, and magical."**

---

## 📋 TABLE OF CONTENTS

### PART I: FOUNDATION
1. [Vision & Core Philosophy](#part-i-vision--core-philosophy)
2. [The Non-Negotiable Design Principles](#the-non-negotiable-design-principles)
3. [What We Are NOT Building](#what-we-are-not-building)
4. [Configuration Management](#configuration-management)
5. [Database Architecture](#database-architecture)

### PART II: AGE-SPECIFIC DESIGN BIBLE
4. [Ages 3-5: Explorers](#ages-3-5-explorers)
5. [Ages 5-7: Causal Thinkers](#ages-5-7-causal-thinkers)
6. [Ages 8-10: Strategic Planners](#ages-8-10-strategic-planners)

---

## 🔧 CONFIGURATION MANAGEMENT

**Added:** January 26, 2026  
**Implementation:** `src/config/questionConfig.ts`  
**Status:** Single Source of Truth for All Constants

### Purpose

All system constants, categories, age groups, difficulty levels, limits, and shared values are now managed from a **centralized configuration file**. This eliminates hard-coded values throughout the codebase and ensures consistency across all components.

### Core Principle

> **"Never hard-code what can be configured. One source of truth for all constants."**

### Configuration Structure

#### 1. Question Categories (Game Modes)

```typescript
QUESTION_CATEGORIES = {
  THINK_FEEL: 'think-feel',
  LOGIC_DETECTIVES: 'logic-detectives',
  LANGUAGE_GAMES: 'language-games',
  SPANISH_SUDOKU: 'spanish-sudoku',
  MATH_CHALLENGES: 'math-challenges',
  CREATIVE_THINKING: 'creative-thinking',
  CUSTOM: 'custom',
}
```

**Display Names & Colors:**
- Think & Feel (Purple)
- Logic Detectives (Blue)
- Language Games (Green)
- Spanish Sudoku (Yellow)
- Math Challenges (Red)
- Creative Thinking (Pink)
- Custom (Gray)

**Default Allowed Categories:**
- Ages 3-7: Think & Feel, Language Games
- Ages 8-10: Think & Feel, Logic Detectives, Language Games
- Ages 11+: Think & Feel, Logic Detectives, Math Challenges, Creative Thinking

#### 2. Age Groups

```typescript
AGE_GROUPS = {
  TINY_EXPLORERS: '3-5',
  EARLY_EXPLORERS: '5-7',
  YOUNG_THINKERS: '8-10',
  PRETEENS: '11-13',
  TEENS: '14-17',
}
```

**Helper Function:**
```typescript
getAgeGroupFromAge(7) → '5-7'
```

**Display Names:**
- Tiny Explorers (3-5)
- Early Explorers (5-7)
- Young Thinkers (8-10)
- Preteens (11-13)
- Teens (14-17)

#### 3. Difficulty Levels

```typescript
DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
  EXPERT: 'expert',
}
```

**Colors:** Green (easy), Yellow (medium), Orange (hard), Red (expert)

**Default Max Difficulty by Age:**
- Ages 3-5: Easy
- Ages 5-7: Medium
- Ages 8-10: Medium
- Ages 11-13: Hard
- Ages 14-17: Expert

#### 4. Parental Controls & Limits

```typescript
PARENTAL_CONTROLS = {
  MAX_CHILDREN_PER_PARENT: 10,
  MAX_STUDENTS_PER_TEACHER: 100,
  DEFAULT_DAILY_TIME_LIMIT: 30, // minutes
  MIN_DAILY_TIME_LIMIT: 10,
  MAX_DAILY_TIME_LIMIT: 120, // 2 hours
}
```

#### 5. Question Pool Requirements

```typescript
QUESTION_POOL_REQUIREMENTS = {
  MIN_QUESTIONS_PER_POOL: 10,
  RECOMMENDED_QUESTIONS_PER_POOL: 15,
  OPTIMAL_QUESTIONS_PER_POOL: 25,
  MIN_QUESTIONS_BEFORE_REPEAT: {
    '3-5': 5,
    '5-7': 5,
    '8-10': 10,
    '11-13': 10,
    '14-17': 20,
  },
}
```

**Anti-Repetition Gaps:**
- Ages 3-7: Minimum 5 questions before repeat
- Ages 8-13: Minimum 10 questions before repeat
- Ages 14+: Minimum 20 questions before repeat

#### 6. Avatar Options

```typescript
AVATAR_OPTIONS = [
  '👶', '👧', '👦', '🧒',
  '👨', '👩', '😊', '🌟',
  '🎨', '📚', '🚀', '⚽',
  '🎭', '🎮', '🎸', '🏀',
] // 16 options

DEFAULT_AVATAR = '👶'
```

#### 7. Supported Languages

```typescript
SUPPORTED_LANGUAGES = {
  ENGLISH: 'en',
  SPANISH: 'es',
  HINDI: 'hi',
  ARABIC: 'ar',
  GERMAN: 'de',
}

DEFAULT_LANGUAGE = 'en'
```

**Display Names & Flags:**
- 🇬🇧 English
- 🇪🇸 Spanish
- 🇮🇳 Hindi
- 🇸🇦 Arabic
- 🇩🇪 German

#### 8. Text-to-Speech (TTS) Configuration

> **Why this exists:** Ages 3-7 cannot read. Ages 8+ in non-native languages need audio support. Finland's model: every child hears the language before they read it. This is non-negotiable for a global product.

```typescript
TTS_CONFIG = {
  // Primary engine: Web Speech API (zero cost, browser-native)
  // Fallback engine: ElevenLabs or similar (premium voices, better quality)
  primaryEngine: 'web-speech-api',
  fallbackEngine: 'elevenlabs',           // Premium tier only

  // Voice selection per language
  voices: {
    'en': { child: 'en-GB-Female-Child', adult: 'en-GB-Female' },
    'es': { child: 'es-ES-Female-Child', adult: 'es-ES-Female' },
    'hi': { child: 'hi-IN-Female-Child', adult: 'hi-IN-Female' },
    'ar': { child: 'ar-SA-Female-Child', adult: 'ar-SA-Female' },
    'de': { child: 'de-DE-Female-Child', adult: 'de-DE-Female' },
  },

  // When TTS is MANDATORY vs optional (by age)
  mandatoryForAges: ['3-5', '5-7'],       // Cannot play without audio
  optionalForAges: ['8-10', '11-13', '14-17'],

  // Speed by age
  speedByAge: {
    '3-5': 0.75,    // Slower — processing time
    '5-7': 0.85,
    '8-10': 1.0,
    '11-13': 1.0,
    '14-17': 1.0,
  },

  // Parent dashboard: TTS reads insights aloud (accessibility)
  parentDashboardTTS: true,
  teacherDashboardTTS: true,
}
```

**TTS Trigger Rules:**
| Screen | Ages 3-5 | Ages 5-7 | Ages 8-10 | Ages 11+ |
|--------|----------|----------|-----------|----------|
| Scenario setup text | 🔊 Auto-play | 🔊 Auto-play | 🔊 Tap-to-play | 🔊 Tap-to-play |
| Choice options | 🔊 Auto-play on hover | 🔊 Tap-to-play | 🔊 Tap-to-play | Optional |
| Consequence narration | 🔊 Auto-play | 🔊 Auto-play | 🔊 Auto-play | 🔊 Tap-to-play |
| Reflection prompt | 🔊 Auto-play | 🔊 Auto-play | 🔊 Tap-to-play | Optional |
| Parent dashboard insights | — | — | 🔊 Tap-to-play | 🔊 Tap-to-play |
| Teacher dashboard alerts | — | — | 🔊 Tap-to-play | 🔊 Tap-to-play |

**Fallback Chain (if TTS fails):**
```
1. Try primary engine (Web Speech API)
2. If fails → try fallback engine (ElevenLabs, Premium only)
3. If fails → show large-text + visual-only mode
4. If ages 3-7 → block gameplay, show parent alert (audio is critical)
5. If ages 8+ → continue in silent mode with captions enabled
```

### Usage Rules

#### ✅ DO:
1. **Always import from configuration:**
   ```typescript
   import { QUESTION_CATEGORIES, AGE_GROUPS } from '@/config/questionConfig';
   ```

2. **Use constants instead of strings:**
   ```typescript
   // ✅ CORRECT
   if (category === QUESTION_CATEGORIES.THINK_FEEL) { ... }
   
   // ❌ WRONG
   if (category === 'think-feel') { ... }
   ```

3. **Use helper functions for derived values:**
   ```typescript
   // ✅ CORRECT
   const ageGroup = getAgeGroupFromAge(7); // '5-7'
   
   // ❌ WRONG
   const ageGroup = age <= 5 ? '3-5' : age <= 7 ? '5-7' : '8-10';
   ```

4. **Use display name maps for UI text:**
   ```typescript
   // ✅ CORRECT
   <span>{CATEGORY_DISPLAY_NAMES[category]}</span>
   
   // ❌ WRONG
   <span>{category === 'think-feel' ? 'Think & Feel' : 'Other'}</span>
   ```

5. **Use validation functions:**
   ```typescript
   if (isValidCategory(userInput)) {
     // Safe to use
   }
   ```

#### ❌ DON'T:
1. Hard-code category names (`'think-feel'`, `'logic-detectives'`)
2. Hard-code age groups (`'3-5'`, `'5-7'`)
3. Hard-code limits (`10`, `100`)
4. Hard-code colors (`'bg-purple-500/10'`)
5. Duplicate constant definitions
6. Create manual age group detection logic

### Benefits

1. **Single Source of Truth:** One file to change values
2. **Type Safety:** Full TypeScript autocomplete and compile-time checks
3. **Easy Extensibility:** Add new category by updating one file
4. **Consistency:** Same values used everywhere
5. **Maintainability:** Clear structure, well-documented
6. **Age-Appropriate Defaults:** Smart helper functions

### Example: Before vs After

**❌ BEFORE (Hard-Coded):**
```typescript
// Scattered throughout codebase
const categories = ['think-feel', 'logic-detectives', 'language-games'];
const maxChildren = 10;
const avatar = '👶';
const ageGroup = age <= 5 ? '3-5' : age <= 7 ? '5-7' : '8-10';
```

**✅ AFTER (Configuration-Driven):**
```typescript
import {
  DEFAULT_ALLOWED_CATEGORIES,
  PARENTAL_CONTROLS,
  DEFAULT_AVATAR,
  getAgeGroupFromAge,
} from '@/config/questionConfig';

const categories = DEFAULT_ALLOWED_CATEGORIES;
const maxChildren = PARENTAL_CONTROLS.MAX_CHILDREN_PER_PARENT;
const avatar = DEFAULT_AVATAR;
const ageGroup = getAgeGroupFromAge(age);
```

### Implementation Status

**Completed:**
- ✅ Configuration file created (`src/config/questionConfig.ts`)
- ✅ Parent dashboard fully migrated
- ✅ Parent service fully migrated
- ✅ Parent types fully migrated

**In Progress:**
- ⏳ Teacher dashboard migration
- ⏳ Game component migration
- ⏳ Question data file migration

**Documentation:**
- ✅ `CONFIGURATION_MANAGEMENT.md` - Detailed guide
- ✅ `CONFIGURATION_CENTRALIZATION_COMPLETE.md` - Implementation summary
- ✅ Inline JSDoc comments in `questionConfig.ts`

### Future Enhancements

1. **Admin UI for Configuration:**
    - Change limits without code deployment
    - Add/remove categories
    - Modify colors and display names
    - Adjust requirements

2. **Multi-Tenant Configuration:**
    - School-specific limits
    - Custom categories per institution
    - Branded colors

3. **A/B Testing:**
    - Test different limits
    - Measure engagement impact
    - Optimize settings based on data

---

## 🗄️ DATABASE ARCHITECTURE

**Added:** January 26, 2026  
**Status:** Production Ready  
**Implementation:** `backend/` folder + Docker

### Architecture Overview

PequeMente uses a **hybrid database architecture**:

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Primary Database** | MariaDB 10.11 | Relational data (users, profiles, sessions, questions) |
| **Authentication** | Firebase Auth | OAuth, Email/Password, Phone auth |
| **Push Notifications** | Firebase Cloud Messaging | Real-time notifications to parents/teachers |
| **Offline Cache** | localStorage | Immediate access, sync when online |

### Why MariaDB?

1. **Relational Power:** SQL queries for analytics, aggregations, joins
2. **Data Integrity:** Foreign keys, constraints, transactions
3. **Cost-Effective:** Self-hosted or managed (~$10-20/month)
4. **Scalability:** Proven for millions of records
5. **Flexibility:** JSON columns for flexible data (skills, settings)

### Database Schema

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│   users     │◄────│  profiles   │◄────│  game_sessions  │
│ (firebase)  │     │ (kids)      │     │  (plays)        │
└─────────────┘     └─────────────┘     └─────────────────┘
      │                   │                     │
      │                   │                     │
      ▼                   ▼                     ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│ assignments │     │teacher_     │     │question_history │
│ (tasks)     │     │students     │     │(anti-repeat)    │
└─────────────┘     └─────────────┘     └─────────────────┘
```

#### Core Tables

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `users` | Parent/Teacher accounts (linked to Firebase) | firebase_uid, email, role, fcm_token |
| `profiles` | Kid profiles (up to 10 per parent) | name, age, age_group, parental_controls JSON |
| `game_sessions` | Individual game plays | profile_id, game_type, difficulty, score, skills JSON |
| `question_history` | Anti-repetition tracking | profile_id, question_id, is_correct, played_at |
| `teacher_students` | Teacher-student relationships | teacher_user_id, student_profile_id, status |
| `assignments` | Teacher assignments | title, target_profiles, game_type, due_date |
| `custom_questions` | Teacher/parent created questions | question_data JSON, content_hash, translations JSON |
| `analytics_events` | Event tracking | event_type, details JSON, created_at |
| `notifications` | Push notification logs | title, body, is_read, sent_at |

### Backend API

**Technology Stack:**
- Express.js + TypeScript
- Sequelize ORM
- Firebase Admin SDK
- Docker for containerization

**API Endpoints (v1):**
```
/api/v1/users          - User management
/api/v1/profiles       - Kid profiles CRUD
/api/v1/sessions       - Game session tracking
/api/v1/assignments    - Teacher assignments
/api/v1/questions      - Custom questions + history
/api/v1/analytics      - Event tracking + reports
/api/v1/notifications  - Push notifications
```

### Authentication Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Frontend   │────►│ Firebase    │────►│  Backend    │
│  (React)    │     │ Auth        │     │  API        │
└─────────────┘     └─────────────┘     └─────────────┘
      │                   │                     │
      │ 1. Login          │ 2. ID Token         │ 3. Verify Token
      │                   │                     │    (firebase-admin)
      ▼                   ▼                     ▼
    User ◄───────── Auth State ──────────► Protected Data
```

1. User authenticates via Firebase (Google, Email, Phone)
2. Frontend gets Firebase ID token
3. Frontend sends token in `Authorization: Bearer <token>` header
4. Backend verifies token using `firebase-admin.auth().verifyIdToken()`
5. Request proceeds with verified user context

### Data Sync Strategy

**Online-First with Graceful Degradation:**

1. **Primary:** API calls to backend (source of truth)
2. **Fallback:** localStorage cache for offline access
3. **Sync:** Background sync when connection restored

```typescript
// src/services/api/ApiClient.ts handles this
async function apiRequest(endpoint, options) {
  try {
    return await fetch(API_URL + endpoint, options);
  } catch (error) {
    // Fall back to localStorage cache
    return getFromCache(endpoint);
  }
}
```

### Docker Setup

**Local Development:**
```bash
# Start all services (MariaDB, Backend, Adminer)
docker-compose up -d

# Access:
# - API: http://localhost:3001
# - Database Admin: http://localhost:8081
# - Frontend: http://localhost:8080 (separate npm run dev)
```

**Production (Hostinger VPS):**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Files Reference

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Local development stack |
| `backend/Dockerfile` | Backend container |
| `backend/src/app.ts` | Express entry point |
| `backend/src/config/database.ts` | Sequelize config |
| `backend/src/models/` | Sequelize models |
| `backend/src/routes/` | API routes |
| `backend/sql/init/` | Schema + seed data |
| `src/services/api/ApiClient.ts` | Frontend API client |
| `docs/HOSTINGER_DEPLOYMENT.md` | Deployment guide |

### Security Considerations

1. **Firebase token verification** on every protected endpoint
2. **Rate limiting** (100 requests/15 min per IP)
3. **CORS** configured for allowed origins only
4. **Helmet.js** for security headers
5. **Input validation** via Sequelize validators
6. **SQL injection prevention** via parameterized queries (ORM)

---

## ScenarioQuestions — ageBand (8–12 | 12–15) — Rules & UX

### Purpose
- Precisely target Logic Detectives content to developmental bands ("8–12" and "12–15") without changing existing `AgeGroup` fields used elsewhere.
- `ageBand` is a content/design parameter only (ScenarioQuestions-only) and is additive to `AgeGroup`.

### Canonical Rules (ScenarioQuestions-only)
- `ageBand` values: `"8-12" | "12-15"`. All ScenarioQuestions must include `ageBand`.
- Attempt storage: attempts are tracked **per question instance** (reset whenever the scenario changes).

#### Reflection Gate (canonical)
- Attempts 1–3 are free instant retries.
- Attempt 4+ requires completing the reflection gate to unlock additional retries.
    - `reflectionGate.triggersAfter = 3` (gate opens on attempt 4)
    - Gate responses are tracked for analytics.

#### One-sentence rationale UX (soft)
- After each choice, show a **non-blocking** prompt: “One sentence (optional): Why do you think this helps most?”
- Applies to both `ageBand: "8-12"` and `ageBand: "12-15"`.

#### Post-solution analysis (12–15)
- Required for `ageBand === "12-15"`.
- Show **brief positive summary** by default + **optional deep-dive** CTA (“Tap for full breakdown”).
- Never show metrics during active play—only after completion.

#### Tokens & multipliers
- Planning tokens are **session-scoped** and apply **only** to ScenarioQuestions with `ageBand === "12-15"`.
- Retry spend rule (ScenarioQuestions 12–15): retries after the reflection gate cost tokens (attempt 4+).
- All multipliers use floor rounding.
    - Engine constant: `MULTIPLIER_ROUNDING = 'floor'`

##### Token Calculation: Worked Examples

**Example 1: Math Domain, Thoughtful Planning**
```javascript
{
  baseReward: 1,
  domainMultiplier: 1.2,  // Math
  languageBonus: null,
  applyMultiplier: true
}
// Calculation: floor(1 × 1.2) = floor(1.2) = 1 token ✅
```

**Example 2: Language Domain, Efficient Solution**
```javascript
{
  baseReward: 1,
  domainMultiplier: 0.9,  // Language
  languageBonus: null,
  applyMultiplier: true
}
// Calculation: floor(1 × 0.9) = floor(0.9) = 0 tokens ✅
// (Encourages trying even if not perfect)
```

**Example 3: Math Domain + Spanish Mode, Thoughtful Planning**
```javascript
{
  baseReward: 1,
  domainMultiplier: 1.2,  // Math
  languageBonus: 0.1,     // Spanish mode
  applyMultiplier: true
}
// Step 1: Effective multiplier = 1.2 × (1 + 0.1) = 1.2 × 1.1 = 1.32
// Step 2: floor(1 × 1.32) = floor(1.32) = 1 token ✅
```

**Example 4: Novel Strategy (ANY Domain)**
```javascript
{
  baseReward: 2,
  domainMultiplier: 1.2,  // Math (doesn't matter)
  languageBonus: null,
  applyMultiplier: false  // Innovation bypasses multiplier
}
// Calculation: 2 tokens (no multiplier applied) ✅
// (Creativity always rewarded at base rate)
```

##### Edge Cases & Safety Net

**Case 1: Calculation Error**
```javascript
if (result === NaN || result === undefined || result < 0) {
  return 0; // Fail gracefully, never negative tokens
}
```

**Case 2: Retry When tokens < 3 (Safety Net)**
```javascript
if (currentTokens < 3) {
  retryCost = 0; // FREE retry to prevent lockout
  showMessage("Free retry (learning mode)");
}
```

#### Foreign language mode interaction
- If `foreignLanguageMode=true`, default `domain.primary = "language"` unless explicitly overridden.
- Consequence-phase text is **single-language only** (no full-translation toggle during consequence playback).

#### Backwards compatibility
- Do NOT change or remove the existing `AgeGroup` field used by other games/systems.
- Do NOT retrofit ScenarioQuestions `ageBand` rules into other game modes unless explicitly specified.

### Rationale (brief)
- Keeps developmental guidance in PART II (closest to designers).
- Enables precise banding + UX tuning while preserving legacy buckets and analytics.

---

## Ages 11-13: Systems Thinkers

### Cognitive Reality
| Factor | Capability |
|--------|------------|
| Working Memory | 5-6 items |
| Planning Horizon | Multiple episodes (can plan across levels) |
| Attention Span | 30-45 minutes |
| Impulse Control | Strong cognitively, but socially/emotionally vulnerable |

### ⚠️ Critical Warning
> **Reward sensitivity PEAKS at this age. Vulnerable to extrinsic motivation traps.**

### Design Rules

**✅ DO:**
- Provide multi-level feedback: Local (immediate) + Session + Cross-session trends
- Show systemic consequences: Early decisions affect later possibilities
- Use **resource-based retry systems** where appropriate (see ScenarioQuestions 12–15 token rules)
- Introduce hidden variables and uncertainty
- Provide dashboards and logs for self-analysis
- Frame challenges as puzzles, not performance tests

**❌ DON'T:**
- Over-gamify with badges for basic engagement
- Use single global leaderboards
- Show punitive failure messages ("You failed!")
- Saturate every action with reward pop-ups
- Make all feedback instant

### Resource-Based Retry System

> Note: The canonical implementation for Planning Tokens is defined in the ScenarioQuestions section above (ageBand 12–15). Avoid introducing conflicting retry thresholds in other sections.

```
"Planning Tokens": Meta-resource for strategic thinking

EARNING tokens:
+ Thoughtful planning (took 30+ seconds)
+ Efficient solution (90%+ optimal)
+ Novel approach discovered
+ Improved from last attempt

USING tokens:
- Each retry after the reflection gate (attempt 4+) costs 1 token
- Spend 2 tokens to see "strategy hint" (not solution)
- Spend 3 tokens to unlock "challenge mode"

Why this works:
- Retries aren't punished—they're strategic choices
- Encourages planning over trial-and-error
- Meta-game: Managing meta-resources IS strategic thinking
```

### Game Concepts for 11-13

| Game | Feedback Layers | Hidden Variables | Parent Insight |
|------|-----------------|------------------|----------------|
| **City Transit Architect** | Immediate + Daily + Weekly + Campaign | Population growth, random events | "Aisha optimizes across 5 variables" |
| **Lab Experiment Designer** | Results + Statistical summary + Theory-building | Lab variables | "Ethan uses scientific method" |
| **Resource Network Strategist** | Flow rates + Efficiency + Sustainability | Seasons, disasters | "Mia anticipates cascading effects" |

---

## Ages 14-17: Mastery & Meta-Cognition

### Cognitive Reality
| Factor | Capability |
|--------|------------|
| Working Memory | 6-7 items (approaching adult) |
| Planning Horizon | Weeks, long campaigns |
| Attention Span | 45+ minutes when intrinsically motivated |
| Impulse Control | Strong when reflective |

### The Critical Rule
> **Identity formation is key. Wants autonomy and meaningful challenge.**

### Design Rules

**✅ DO:**
- Treat players as co-designers: Allow goal customization, difficulty selection
- Provide long-horizon consequences: Early decisions matter sessions later
- Use structured debriefs after complex failures with root-cause analysis
- Show meta-statistics: "Your planning efficiency improved 40% over 3 months"
- Enable self-managed challenge modes: "Set your own constraints"
- Integrate abstract concepts: Ethics, fairness, systems dynamics
- Make portfolio-building explicit: "This represents your thinking style"

**❌ DON'T:**
- Use purely instant reward loops
- Over-monetize with variable reward schedules
- Skip structured reflection after strategic failures
- Treat as children (patronizing) or adults (unrealistic)

### Self-Managed Challenge System

```
"Create Your Challenge" mode:

Before starting campaign, player chooses:
- Retry budget: Unlimited / 10 / 5 / 1 attempt
- Time pressure: None / Moderate / Extreme
- Hidden variables: Visible / Partially hidden / Fully hidden
- Feedback frequency: Constant / Periodic / End-only

Game tracks:
- Which settings they choose
- How choices relate to success
- Progression in challenge tolerance

Insight to player:
"You've been choosing 'visible variables' for 8 sessions. 
Ready to try 'partially hidden'? This develops hypothesis-testing skills."
```

### Game Concepts for 14-17

| Game | Ethical Dimension | Portfolio Value |
|------|-------------------|-----------------|
| **Civilization Strategy Architect** | Prosperity vs equality, growth vs sustainability | "Jordan maintains 5-session strategic plans" |
| **Systems Debugger** | Multiple valid solutions; compare efficiency | "Sofia uses systematic hypothesis testing" |
| **Policy Simulator** | Every decision has trade-offs; no perfect solutions | "Liam considers long-term consequences and diverse perspectives" |

---


---

# PART II-B: REAL-LIFE SKILLS EXPANSION

> **Why this exists:** EQ and Logic are the thinking foundation. But a child who can solve abstract puzzles but cannot handle money, navigate social pressure, or think about tomorrow is incomplete. Singapore's model demands "real-world application" at every stage. Finland says learning must connect to life. This part adds 4 new skill pillars that ground the Thinking OS in actual life.

> **Co-founder note:** This is also our global product moat. Every country has math curricula. Nobody has a system that teaches kids to handle real life *while* developing thinking. This is what parents in Singapore, Finland, India, Spain, UAE, and Germany will pay for — and what teachers will fight to get into schools.

---

## The 6 Skill Pillars (Complete System)

| # | Pillar | Game Mode | What It Teaches | Why It Matters |
|---|--------|-----------|-----------------|----------------|
| 1 | **Emotional Intelligence (EQ)** | Think & Feel | Feelings, empathy, relationships | Already built |
| 2 | **Logical Reasoning** | Logic Detectives | Critical thinking, patterns | Already built |
| 3 | **Financial Literacy** | Money Matters | Earning, saving, spending, trade-offs | Kids handle money by age 6 in Singapore |
| 4 | **Life Mastery** | Real World | Planning, cooking, time, health, safety | Finland: life skills = school subject |
| 5 | **Digital & Tech Thinking** | Tech Detectives | Online safety, how tech works, data | Every child is online by age 8 |
| 6 | **Social & Civic Responsibility** | Community Builder | Teamwork, fairness, citizenship | Singapore: social harmony is a national priority |

---

## Pillar 3: Financial Literacy — "Money Matters"

### Why kids need this NOW
- Singapore teaches financial literacy from age 6 (mandatory in schools)
- Finland integrates money math into real-world problem sets by age 8
- 70% of adults globally are financially illiterate — this starts in childhood
- Parents everywhere say: "Nobody taught me money. I don't want that for my child."

### Sub-Skills by Age

| Sub-Skill ID | Name | Ages | What the child actually does |
|-------------|------|------|------------------------------|
| `FIN_COUNTING_MONEY` | Counting & Recognizing Money | 3-7 | Identifies coins/notes, counts to buy a toy |
| `FIN_EARNING_CONCEPT` | Understanding Earning | 5-10 | "You did a chore → you earned this. How will you use it?" |
| `FIN_SAVING_VS_SPENDING` | Save or Spend? | 5-12 | Chooses: buy now vs save for something bigger |
| `FIN_BUDGETING` | Simple Budgeting | 8-14 | Plans a week with a fixed amount — what fits? |
| `FIN_TRADE_OFFS` | Trade-off Decisions | 8-17 | "You can have A or B. Which gives more value? Why?" |
| `FIN_NEEDS_VS_WANTS` | Needs vs Wants | 5-13 | Sorts items: "The family needs milk. Do we need candy?" |
| `FIN_GIVING_SHARING` | Giving & Sharing Money | 8-17 | Decides how to split money for a group gift — fairness |
| `FIN_BASIC_INVESTMENT` | Where Money Grows | 11-17 | Simulates: save in jar vs put in bank — which wins after 1 year? |

### Scenario Examples (not MCQ — consequence-based)

**Age 5-7: "The Toy Shop"**
```
Setup: You have 5 coins. The toy costs 3 coins. The snack costs 2 coins.
Decision: What do you buy first?
→ If toy first: You have 2 coins left. The snack costs 2. You can have both! 🎉
→ If snack first: You eat it. Now you have 3 coins. You buy the toy. Same result! 🎉
→ Twist (next round): Now you have 5 coins. Toy costs 4, snack costs 3. What now?
   → This time you CANNOT have both. The child discovers scarcity.
Reflection: "What changed? Why couldn't you have both this time?"
```

**Age 11-13: "School Trip Budget"**
```
Setup: Your class has €200 for a trip. Bus costs €80. Museum entry: €60. Lunch: €40. 
       But 5 kids can't afford their share. The class needs to decide.
Decision: Do you (a) skip lunch to include everyone, (b) ask the school for more money, 
          (c) find a free museum, (d) do a fundraiser first?
→ Each choice has a 3-step consequence chain showing real outcomes.
→ No "right" answer — trade-offs are the learning.
```

**Age 14-17: "Your First 100€"**
```
Setup: You earned €100 from tutoring. Inflation is 3% this year.
       Option A: Keep under your bed. Option B: Put in savings (1.5% interest).
       Option C: Buy crypto (could double OR lose everything).
Decision: The child allocates across options.
→ Fast-forward 1 year: see what each €1 became.
→ Reflection: "What risk did you take? Was it worth it? What would you change?"
```

---

## Pillar 4: Life Mastery — "Real World"

### Why kids need this NOW
- Finland: "Life skills" (kotitalous) is a mandatory school subject for ALL genders from age 7
- Singapore: Practical skills are part of the holistic education model
- Parents globally report: "My teenager cannot cook, plan their day, or handle basic emergencies"
- This pillar makes abstract planning concrete — kids plan real things

### Sub-Skills by Age

| Sub-Skill ID | Name | Ages | What the child actually does |
|-------------|------|------|------------------------------|
| `LIFE_DAILY_PLANNING` | Planning Your Day | 5-14 | Arranges activities in a realistic schedule with time limits |
| `LIFE_SIMPLE_COOKING` | Cooking & Nutrition | 5-17 | Follows recipe steps, understands healthy choices |
| `LIFE_TIME_MANAGEMENT` | Time Management | 7-17 | Estimates how long tasks take — then sees if they were right |
| `LIFE_SAFETY_AWARENESS` | Safety & Emergencies | 5-14 | "What do you do if...?" — fire, lost, stranger, injury |
| `LIFE_HEALTH_DECISIONS` | Health & Wellbeing | 8-17 | Sleep, exercise, screen time — sees consequences of choices |
| `LIFE_HOUSEHOLD_TASKS` | Helping at Home | 3-10 | Sorts laundry, sets table — sequence and responsibility |
| `LIFE_GOAL_SETTING` | Setting & Tracking Goals | 10-17 | Sets a 2-week goal, breaks it down, tracks progress |
| `LIFE_PROBLEM_SOLVING_REAL` | Real-World Problem Solving | 8-17 | "The car broke down. It's raining. You have 30 minutes." |

### Scenario Examples

**Age 3-5: "Help Teddy Get Ready"**
```
Setup: Teddy needs to get dressed for school. Here are 6 items.
       [Shoes] [Socks] [Shirt] [Pants] [Jacket] [Hat]
Decision: Drag items in the right order.
→ If shoes before socks: Shoes slide on over bare feet! Teddy's feet hurt. 😢
→ Correct order: Each item clicks into place with a happy sound. ✨
→ This teaches sequencing through real-life consequence, not abstract logic.
```

**Age 8-10: "Plan Saturday"**
```
Setup: You have 6 hours. Tasks: homework (1.5h), lunch (30min), 
       play with friend (2h), help mom clean (1h). 
       Friend arrives at 2pm. You wake at 10am.
Decision: Arrange tasks on a timeline.
→ If homework last: Friend is waiting, you feel rushed, homework is bad.
→ If homework first: You finish, play guilt-free, help mom after.
→ The system shows the FEELING at each time slot, not just "correct/wrong."
```

---

## Pillar 5: Digital & Tech Thinking — "Tech Detectives"

### Why kids need this NOW
- 93% of children aged 3-17 are online (WHO 2024 estimate)
- Singapore: "Media Literacy" is mandatory from age 6
- Finland: Digital citizenship taught from age 7
- Parents' #1 fear: "Is my child safe online?" — we can teach them to protect themselves

### Sub-Skills by Age

| Sub-Skill ID | Name | Ages | What the child actually does |
|-------------|------|------|------------------------------|
| `TECH_ONLINE_SAFETY` | Online Safety | 5-14 | Identifies safe vs unsafe situations in scenarios |
| `TECH_STRANGER_DANGER` | Talking to Strangers Online | 5-12 | "This person asked for your address. What do you do?" |
| `TECH_SCREEN_TIME` | Screen Time Awareness | 7-14 | Sees how time passes — plans screen vs non-screen |
| `TECH_HOW_APPS_WORK` | How Apps & Websites Work | 8-14 | Simple mental model: input → processing → output |
| `TECH_DATA_PRIVACY` | My Data, My Choice | 10-17 | "This app wants your birthday. Should you give it?" |
| `TECH_FAKE_NEWS` | Real vs Fake Information | 10-17 | Evaluates a "news headline" — is it trustworthy? |
| `TECH_CODING_THINKING` | Computational Thinking | 8-17 | Breaks problems into steps — the thinking behind code |
| `TECH_AI_LITERACY` | Understanding AI | 11-17 | "AI wrote this. Can you tell? Is it always right?" |

### Scenario Example

**Age 10-12: "The New Friend"**
```
Setup: Someone online says "Hey! I'm 11 too. Want to be friends?" 
       They know your name. They ask where you go to school.
Decision: What do you do?
→ A) Tell them your school (consequence: stranger knows where you are)
→ B) Ask a parent first (consequence: safe, parent helps you decide)
→ C) Say nothing and block (consequence: safe, but maybe they were real?)
→ D) Ask THEM questions back (consequence: they get suspicious and disappear)
→ Reflection: "How do you know if someone online is telling the truth?"
```

---

## Pillar 6: Social & Civic Responsibility — "Community Builder"

### Why kids need this NOW
- Singapore: Social harmony education is a national priority from age 5
- Finland: Collaborative learning and civic responsibility from age 7
- The world needs kids who think about others, not just themselves
- This is also our school sales story: "21st century skills" always includes citizenship

### Sub-Skills by Age

| Sub-Skill ID | Name | Ages | What the child actually does |
|-------------|------|------|------------------------------|
| `CIVIC_FAIRNESS` | Understanding Fairness | 3-10 | "Is this fair? Why or why not?" — resource distribution |
| `CIVIC_TEAMWORK` | Working as a Team | 5-14 | Collaborative puzzles where individual success = team failure |
| `CIVIC_HELPING_OTHERS` | Helping & Volunteering | 5-13 | Chooses how to help — sees the impact |
| `CIVIC_ENVIRONMENT` | Caring for the Environment | 7-17 | Sees long-term impact of small daily choices |
| `CIVIC_CULTURAL_RESPECT` | Respecting Differences | 7-17 | Scenarios with diverse characters — perspective-taking |
| `CIVIC_LEADERSHIP` | Simple Leadership | 10-17 | "Your group needs a plan. You're in charge. What do you do?" |
| `CIVIC_VOTING_DECISIONS` | How Decisions Are Made Together | 11-17 | Simulates group decision-making — majority, consensus, trade-offs |
| `CIVIC_GLOBAL_AWARENESS` | Understanding the World | 11-17 | "A drought in country X affects your food prices. Why?" |

---

## How New Skills Map to Existing Architecture

| New Pillar | Main Skill ID | Game Mode | Question Type Pattern | Integrates With |
|------------|---------------|-----------|----------------------|-----------------|
| Financial Literacy | `FIN` | Money Matters | consequence-based (same as Think & Feel) | SKILL_BASED_QUESTION_SYSTEM coverage tracker |
| Life Mastery | `LIFE` | Real World | sequence + consequence | Tower of Hanoi engine (planning) |
| Digital & Tech | `TECH` | Tech Detectives | scenario-choice + what-would-you-do | Logic Detectives engine |
| Social & Civic | `CIVIC` | Community Builder | consequence + collaborative | Think & Feel engine |

> **Key principle:** New skills use the SAME game engines and question-serving infrastructure. We add content and sub-skill definitions — we do NOT rebuild the platform.


---

# PART III: GAME DESIGN FRAMEWORK

## Puzzle Design Framework

### Universal Elements (All Ages)

| Element | Description |
|---------|-------------|
| **Clear Goal** | Visual representation of end state, not just "win" |
| **Visible Constraints** | Resources, boundaries, rules shown upfront |
| **Multiple Valid Solutions** | No single "right answer"; creativity rewarded |
| **Discoverability** | Secrets reward exploration; "I wonder what happens if..." |
| **Scalable Difficulty** | Same structure, layered complexity |

### Age-Specific Puzzle Complexity

| Age | Structure | Variables | Options | Feedback |
|-----|-----------|-----------|---------|----------|
| **3-5** | Pure discovery | 1 at a time | 2-3 | Instant, no failure |
| **5-7** | Sequential logic | 2 (introduced separately) | 3-5 steps | Instant visual |
| **8-10** | Trade-off puzzles | 3 interacting | 5-8 options | Explicit trade-offs |
| **11-13** | Systems puzzles | 4-5 interacting | 10+ approaches | Patterns from interaction |
| **14-17** | Emergent strategy | 5+ (many hidden) | Nearly infinite | Emergent behaviors |

### Puzzle Progression Within a Set (Example: Levels 1-20)

| Levels | Purpose | What Happens |
|--------|---------|--------------|
| 1-3 | Core mechanic intro | Teach interaction, no constraints |
| 4-6 | Single constraint | Introduce fuel, simple planning |
| 7-9 | Constraint mastery | Same constraint, tighter resources |
| **10** | **Breather** | Easier, consolidate skills |
| 11-13 | Second constraint | Add time, balance both |
| 14-16 | Trade-off exploration | Multiple valid strategies emerge |
| **17** | **Challenge** | Significantly harder, optional |
| 18-20 | Synthesis | All skills integrated |

---

## The WOW Moment Architecture

### What Creates "Wow" at Each Age

| Age | Child's Wow | Parent's Wow | School's Wow |
|-----|-------------|--------------|--------------|
| **3-5** | "The bunny does what I tell it!" (agency) | "She's learning cause-effect without frustration" | "Spatial reasoning developing in real-time" |
| **5-7** | "I can plan the WHOLE path!" (mastery) | "He checks resources before choosing!" | "Sequential thinking is measurable" |
| **8-10** | "I found a strategy no one else thought of!" (creativity) | "She reflects on failures" | "Hypothesis-testing naturally" |
| **11-13** | "My city is unique and mine!" (identity) | "He's optimizing across 5 variables!" | "Computational thinking in action" |
| **14-17** | "This reveals who I am as a thinker" (self-knowledge) | "Portfolio-ready for college" | "Complex reasoning we can't get from tests" |

### Wow Moments From the New Real-Life Pillars

| Pillar | Child's Wow | Parent's Wow | Teacher's Wow |
|--------|-------------|--------------|---------------|
| **Financial Literacy** | "I figured out I can't have BOTH!" (scarcity discovery) | "She planned the grocery list herself!" | "He applied budgeting to a class project" |
| **Life Mastery** | "I planned the WHOLE day and it worked!" (agency) | "He cooked breakfast without help!" | "She broke a project into real steps" |
| **Digital & Tech** | "I caught the fake news!" (detective feeling) | "He knows what to do if a stranger messages" | "They understand how algorithms work" |
| **Social & Civic** | "We ALL agreed — that's fair!" (collective win) | "She volunteered to help without being asked" | "The class solved it together without fighting" |

### Universal Wow Elements

1. **Visual Magic**: Professional animations, particle effects, expressive characters
2. **Personal Growth Visualization**: Progress visible, not just numerical
3. **Narrative Integration**: Real storytelling, decisions shape outcomes
4. **Surprise & Discovery**: Hidden shortcuts, Easter eggs, "aha!" moments
5. **Shareability**: Moments worth showing, portfolio-building, parent highlights
6. **Real-Life Transfer**: Parent sees child apply game learning in actual life — this is the deepest wow

---

## Hint & Reflection Systems

### Philosophy
> **Hints reveal thinking process, not answers**
> **All hints are TTS-readable.** Ages 3-7: auto-spoken. Ages 8+: tap-to-hear. This is not optional — a child who cannot read must still receive hints.

### Age-Specific Hint Approaches

| Age | Hint Type | Example | TTS Behavior |
|-----|-----------|---------|--------------|
| **3-5** | Visual + Audio | Character says: "Hmm, which one is bigger?" | 🔊 Auto-plays with character voice |
| **5-7** | Scaffolding | "See these two paths? What's different?" | 🔊 Auto-plays after 3-second pause |
| **8-10** | Guiding Questions | "Did you check fuel before choosing?" | 🔊 Tap the 💬 icon to hear |
| **11-13** | Strategic Prompts | "What if speed isn't the only goal?" | 🔊 Tap to hear. Text always visible. |
| **14-17** | Meta-Cognitive | "What assumptions are you making?" | 🔊 Optional. Text-first design. |

### Reflection Gate — TTS Integration
- Ages 3-5: Reflection prompt is **spoken by the character** with simple words. Child responds by tapping an emotion face (no typing needed).
- Ages 5-7: Prompt spoken + shown as simple text. Child can tap-to-record a voice response OR tap emotion faces.
- Ages 8-10: Prompt shown as text with tap-to-hear. Child types or voice-records response.
- Ages 11+: Text-first. Optional TTS. Child types response.

---

# PART IV: STAKEHOLDER EXPERIENCE

## Child Dashboard (Ages 8+)

**Purpose:** Self-awareness and motivation, NOT comparison

```
MY THINKING JOURNEY

This Week:
🎯 Planning time: 35 seconds (up from 20 last week!)
🧠 Strategies discovered: 2 new approaches
🔄 Pattern detected: You check fuel before distance now
📈 Improvement: 40% more efficient than last month

Unlocked Skills:
✓ Two-step planner (mastered)
✓ Trade-off evaluator (developing)
⏳ Systems thinker (next milestone)

Your Thinking Style:
You're a "careful planner" who likes to explore different options
```

**Design Principle:** Information, never judgment. Growth, never comparison.

---

## Parent Dashboard

**Purpose:** Visibility into invisible thinking + actionable insights

```
OLIVIA'S COGNITIVE DEVELOPMENT

Executive Functions:
- Working Memory: Manages 3-4 items (grade-appropriate) ↗
- Planning: Consistently 2-3 steps ahead (strong growth) ↗↗
- Inhibition: Pauses before acting 80% of time (excellent) ✓
- Flexibility: Adapts strategy after feedback (developing) →

Thinking Patterns:
- Checks resources before committing (emerged 3 weeks ago)
- Compares 3+ options systematically (new this week!)
- Reflects on failures before retrying (still needs prompting)

This Month's Highlight:
[VIDEO CLIP] "Watch how Olivia discovered the balanced strategy"

Conversation Starters:
"I noticed you've been planning more carefully. What helps you decide?"
"You found a really clever solution today! How did you think of that?"

Suggested Next Challenge:
Olivia is ready for multi-variable problems. Consider unlocking "City Transit."
```

**Design Principle:** Make invisible thinking visible. Translate game actions to real-world skills.

---

## Teacher/School Dashboard

### 🎯 PHASE 1: VIEW-ONLY ANALYTICS (MVP)
**Launch Target:** Q2 2026  
**Purpose:** Enable teachers to SEE student thinking patterns without managing content

**Status:** ✅ Core infrastructure built (100%) | ⚠️ Phase 1 features need refinement

#### Features (Must-Have for MVP)

**1. Class Overview Dashboard**
```
📊 CLASS THINKING PROFILE - 5th Grade, Ms. Chen
🌐 [Language Switcher - Top Right]

This Week:
- 24/28 students active (86%)
- Avg 3.2 sessions per student
- Avg 18 minutes per session

Domain Performance Heatmap:
Critical Thinking: ████████░░ 8/10
Social-Emotional: ██████████ 10/10
Math:             ██████░░░░ 6/10

Planning Skills Distribution:
Advanced:    6 students (24%)  ████████
Developing: 15 students (60%) ████████████████████████████
Emerging:    4 students (16%)   █████████

Thinking Patterns Across Class:
✓ 80% now plan before acting (up from 45% in September) ↗
✓ 60% demonstrate systematic comparison (up from 30%) ↗
✓ 40% show flexible strategy adaptation (up from 15%) ↗

Curriculum Alignment:
✓ Sequential reasoning (Math: algorithms)
✓ Trade-off evaluation (Social Studies: decision-making)
✓ Systems thinking (Science: ecosystems)
```

**2. Individual Student Insights**
```
👤 Sofia Martinez (Age 9)
🌐 [Language Switcher Available]

This Month:
✓ Planning time increased 40% (8s → 12s avg)
✓ Novel strategies discovered: 3
✓ Reflection quality: High (85th percentile)

Strengths: Empathy, Strategic Planning
Growth Areas: Time Management, Multi-Variable Reasoning

Recent Reflection (Logic Detective):
"I learned that checking all clues first saves time later.
I used to rush and had to start over."

Individual Alerts:
🟡 Aiden: Struggling with multi-step planning; recommend scaffolding
🟢 Maya: Exceptional growth in optimization; ready for advanced
🔵 Class-wide: Ready for probabilistic reasoning introduction
```

**3. Export Capabilities**
- CSV export (all students, all metrics)
- Printable 1-page "Thinking Profile" per student (PDF)
- Screenshot-friendly dashboards (share with parents)
- IEP Evidence reports
- Gifted program recommendations

**Features (Nice-to-Have - Phase 2):**
- Content assignment (teacher creates playlists)
- Differentiation tools (assign different levels to different students)
- Parent-teacher messaging (in-app)

**Out of Scope (Phase 1):**
- ❌ Custom scenario creation
- ❌ Grading/scoring features
- ❌ Class leaderboards (anti-pattern)
- ❌ Real-time gameplay monitoring (privacy concern)

---

### 🔮 PHASE 2: CONTENT ASSIGNMENT (Post-Launch)
**Target:** Q3 2026  
**Purpose:** Enable teachers to ASSIGN specific content

**Planned Features:**
- Curated collections ("Week 5 Logic Puzzles")
- Assign to class or individuals
- Track completion rates
- Suggest content based on analytics patterns
- Differentiation tools

---

### 🌟 PHASE 3: CUSTOM CONTENT CREATION (Future)
**Target:** 2027  
**Purpose:** Enable teachers to CREATE scenarios

**Planned Features:**
- Template-based scenario builder
- Community sharing marketplace
- Admin approval workflow for public scenarios

---


---

# PART IV-C: INTELLIGENT SUGGESTION ENGINE

> **Why this exists:** Today the dashboards SHOW data. But parents and teachers don't know what to DO with it. A parent sees "Planning time: 12 seconds" — so what? A teacher sees "Aiden struggles with multi-step" — now what? This engine answers both questions automatically. It is the difference between a product that impresses once and a product that becomes indispensable every week.

> **Co-founder note:** This is our retention weapon. Parents who get a useful suggestion on Monday and see their child act on it by Wednesday will NEVER cancel. Teachers who get a "this student needs X" alert and see it work will fight to keep us in their school. Singapore and Finland both do this in teacher training — we automate it.

---

## What the Engine Suggests (4 categories)

| Category | Who sees it | Example |
|----------|-------------|---------|
| **Next Challenge** | Parent + Teacher | "Sofia mastered 2-step planning. She's ready for trade-off puzzles. Try: Santa Delivery Level 7" |
| **Remedial Focus** | Parent + Teacher | "Liam keeps rushing. His planning time dropped 30%. Suggested: 3 sessions of Clock Quest before moving forward" |
| **Real-World Activity** | Parent only | "This week Sofia learned about saving vs spending. Tonight's dinner idea: Let her plan the grocery list with a €10 budget" |
| **Conversation Starter** | Parent only | "Sofia discovered that checking fuel first saves time. Ask her: 'Have you ever noticed that planning ahead helps in real life too?'" |

---

## Architecture: How Suggestions Are Generated

```
┌─────────────────────────────────────────────────────────────┐
│                    DATA INPUTS                              │
│  • Child's last 5 sessions (what they played, how)         │
│  • Sub-skill coverage status (what's pending)              │
│  • Mastery levels per sub-skill                            │
│  • Thinking patterns detected by Rule Engine               │
│  • Age + difficulty current level                          │
│  • Parent's previous suggestion acceptance rate            │
└──────────────────────────┬──────────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                RULE ENGINE (deterministic)                  │
│  → Mastery check: sub-skill score ≥ 80% for 3 sessions?   │
│  → Struggle check: attempts increasing, planning time ↓?  │
│  → Coverage check: which sub-skills are pending?           │
│  → Readiness check: is child ready for next difficulty?    │
│  → Real-life mapping: what life scenario matches today?    │
└──────────────────────────┬──────────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────┐
│         AI LAYER (optional, Premium only)                   │
│  → Generates natural-language suggestion text               │
│  → Personalizes conversation starters                       │
│  → Creates real-world activity ideas from game patterns     │
│  Input: Rule Engine output + child profile                  │
│  Output: 1-3 suggestions in parent's language              │
│  Guardrail: AI output filtered before display              │
└──────────────────────────┬──────────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────┐
│              DELIVERY (where suggestions appear)            │
│  Parent Dashboard: "💡 Suggested for Sofia today"          │
│  Teacher Dashboard: "🔔 3 students need attention"         │
│  Push Notification: Morning nudge (opt-in only)            │
│  Email Digest: Weekly summary (opt-in only)                │
└─────────────────────────────────────────────────────────────┘
```

---

## Suggestion Rules (Rule Engine — deterministic, no AI needed)

### Rule 1: "Ready to Level Up"
```typescript
function isReadyForNextLevel(child: ChildProfile): Suggestion | null {
  const recentSessions = getLastNSessions(child.id, 5);
  const currentSkill = getCurrentFocusSkill(child);
  
  // Child mastered current sub-skill (≥80% across 3+ sessions)
  const masteryScores = recentSessions
    .filter(s => s.subSkill === currentSkill)
    .map(s => s.score);
  
  const avgMastery = average(masteryScores);
  const sessionCount = masteryScores.length;
  
  if (avgMastery >= 0.80 && sessionCount >= 3) {
    const nextSkill = getNextSubSkillInSequence(child);
    const suggestedGame = mapSkillToGame(nextSkill, child.ageGroup);
    
    return {
      type: 'next-challenge',
      confidence: avgMastery,                    // Higher = stronger suggestion
      message: `${child.name} mastered "${currentSkill}". Ready for "${nextSkill}".`,
      action: { game: suggestedGame.id, level: suggestedGame.startLevel },
      priority: 'high',
      readableForAge: child.ageGroup             // TTS reads this to child if age ≤ 7
    };
  }
  return null;
}
```

### Rule 2: "Needs Support"
```typescript
function needsSupport(child: ChildProfile): Suggestion | null {
  const recentSessions = getLastNSessions(child.id, 5);
  
  // Struggle signal: attempts increasing AND planning time decreasing
  const avgAttempts = average(recentSessions.map(s => s.attempts));
  const planningTimeTrend = getTrend(recentSessions.map(s => s.planningTimeMs));
  
  if (avgAttempts > 3.5 && planningTimeTrend === 'decreasing') {
    const weakSkill = findWeakestSubSkill(child);
    const remediationGame = getRemediationGame(weakSkill, child.ageGroup);
    
    return {
      type: 'remedial-focus',
      confidence: 0.9,
      message: `${child.name} is rushing through decisions. Suggest 3 sessions of "${remediationGame.name}" to rebuild planning habits.`,
      action: { game: remediationGame.id, sessionTarget: 3 },
      priority: 'urgent',
      teacherAlert: true                         // Show in teacher dashboard too
    };
  }
  return null;
}
```

### Rule 3: "Real-World Activity" (Parent Only)
```typescript
function suggestRealWorldActivity(child: ChildProfile): Suggestion | null {
  const lastSession = getLastSession(child.id);
  if (!lastSession) return null;
  
  // Map what the child learned in-game → a real-life activity
  const realLifeMapping = SKILL_TO_REALLIFE_MAP[lastSession.subSkill];
  
  if (realLifeMapping) {
    const activity = selectActivityForAge(realLifeMapping, child.ageGroup);
    
    return {
      type: 'real-world-activity',
      confidence: 0.85,
      message: activity.parentInstruction,       // e.g., "Tonight: let Sofia plan dinner with a budget"
      context: activity.whyItMatters,            // e.g., "She just learned trade-offs in Money Matters"
      priority: 'normal',
      ttsReadable: true                          // Parent can listen to this
    };
  }
  return null;
}
```

### Rule 4: "Conversation Starter"
```typescript
// Triggered when child shows a NEW thinking pattern
function generateConversationStarter(child: ChildProfile): Suggestion | null {
  const newPattern = detectNewThinkingPattern(child);
  
  if (newPattern) {
    // Templates mapped to patterns — no AI needed for basic version
    const template = CONVERSATION_TEMPLATES[newPattern.type];
    const starter = template.replace('{name}', child.name)
                            .replace('{pattern}', newPattern.description);
    
    return {
      type: 'conversation-starter',
      confidence: 0.8,
      message: starter,
      suggestedTiming: 'evening',                // After dinner, relaxed
      priority: 'normal',
      ttsReadable: true
    };
  }
  return null;
}
```

---

## Real-Life Activity Mapping (Skill → Parent Activity)

| In-Game Skill Learned | Real-World Activity for Parent | Age |
|------------------------|-------------------------------|-----|
| Save vs Spend (FIN) | "Help me plan what to buy at the shop with €5" | 5-7 |
| Trade-offs (FIN) | "We can have pizza OR dessert tonight. You decide." | 8-10 |
| Budgeting (FIN) | "Here's €20 for the week. Plan your meals." | 11-13 |
| Planning a day (LIFE) | "Plan tomorrow's morning routine — write it down" | 7-10 |
| Cooking steps (LIFE) | "Help me make breakfast. I'll tell you the steps." | 5-8 |
| Goal setting (LIFE) | "Pick one thing to learn this month. How will you do it?" | 10-14 |
| Online safety (TECH) | "Show me what you'd do if a stranger messaged you" | 8-12 |
| Fairness (CIVIC) | "You and your sibling share 6 cookies. How?" | 3-7 |
| Teamwork (CIVIC) | "You and a friend plan a surprise party together" | 7-12 |
| Environment (CIVIC) | "Let's count how much water we use this morning" | 8-14 |
| Empathy (EQ) | "How do you think [sibling/friend] felt when...?" | 5-10 |
| Conflict resolution (EQ) | "Remember when you and [friend] disagreed? What worked?" | 8-14 |

---

## Teacher Suggestion Rules (Classroom-Level)

### Alert 1: "Student Needs Scaffolding"
```
Trigger: Student attempts > 5 on same sub-skill across 3 sessions
Display: 🟡 "[Name] is struggling with [sub-skill]. 
         Suggested: Use the scaffolding prompt in class:
         '{hint text for this sub-skill and age}'"
```

### Alert 2: "Student Ready for Advanced"
```
Trigger: Student mastery ≥ 90% on 3+ sub-skills, no new challenge in 5 sessions
Display: 🟢 "[Name] is ready for advanced content. 
         Suggested: Unlock [specific game + level] or assign [specific scenario]"
```

### Alert 3: "Class-Wide Pattern"
```
Trigger: >60% of class struggles with same sub-skill
Display: 🔵 "60% of your class struggles with [sub-skill]. 
         Suggested class activity: [linked lesson plan]
         Suggested game: [specific game assignment for whole class]"
```

### Alert 4: "Assignment Suggestion"
```
Trigger: Teacher views student who completed a skill cycle
Display: 💡 "[Name] just finished the Logic cycle. 
         Suggested homework: Assign 'Financial Trade-off' scenario 
         (connects logic to real life — Singapore model)"
```

---

## Suggestion Delivery: What Parents Actually See

```
┌──────────────────────────────────────────────────┐
│  🔊 [Tap to listen]                              │  ← TTS reads suggestions
│                                                  │
│  💡 SUGGESTED FOR SOFIA TODAY                    │
│                                                  │
│  ┌────────────────────────────────────────────┐  │
│  │ 🎯 She's ready for a new challenge!        │  │
│  │ Sofia mastered "checking resources first." │  │
│  │ Try: Santa Delivery Level 7                │  │  ← Tap to auto-start
│  │ [Start Now →]          [Maybe Later]       │  │
│  └────────────────────────────────────────────┘  │
│                                                  │
│  ┌────────────────────────────────────────────┐  │
│  │ 🏠 Tonight's Real-World Idea               │  │
│  │ Sofia just learned about trade-offs.       │  │
│  │ Try: "Let her pick tonight's dinner        │  │
│  │ from 3 options within a budget of €8."     │  │
│  │ [Why this works ▼]                         │  │  ← Expandable explanation
│  └────────────────────────────────────────────┘  │
│                                                  │
│  ┌────────────────────────────────────────────┐  │
│  │ 💬 Conversation Starter                    │  │
│  │ "Sofia, you got much better at planning   │  │
│  │  this week. What helped you think more    │  │
│  │  carefully before choosing?"              │  │
│  │ 💡 Best time: after dinner, relaxed       │  │
│  └────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

---

## Suggestion Delivery: What Teachers Actually See

```
┌──────────────────────────────────────────────────┐
│  📊 CLASS ALERTS — Ms. Chen's 5th Grade          │
│                                                  │
│  🟡 NEEDS ATTENTION (2 students)                 │
│  ├─ Aiden: Struggling with multi-step planning  │
│  │   → Suggested: 3 sessions of Clock Quest     │  ← Tap to assign
│  │   → Classroom prompt: "Before you start,     │
│  │     list all the steps. How many are there?" │
│  └─ Maya: Rushing through decisions (↓ 40%)     │
│      → Suggested: Slow-mode Santa Delivery      │
│                                                  │
│  🟢 READY TO ADVANCE (3 students)               │
│  ├─ Sofia: Mastered Logic basics → unlock Lvl 7 │  ← Tap to assign
│  ├─ James: Ready for Financial Literacy intro   │
│  └─ Priya: Suggest adding Tech Detectives       │
│                                                  │
│  🔵 CLASS-WIDE                                   │
│  └─ 65% struggle with time estimation           │
│      → Suggested class activity: [Link]         │  ← Links to lesson plan
│      → Suggested group assignment: [Link]       │
│                                                  │
│  💡 ASSIGNMENT IDEAS                             │
│  → 3 students finished EQ cycle this week       │
│    Suggested: Assign "Real World Planning"      │  ← Cross-pillar suggestion
│    (connects their EQ growth to life skills)   │
└──────────────────────────────────────────────────┘
```

---

## Suggestion Frequency & Anti-Spam Rules

| Rule | Why |
|------|-----|
| Max 3 suggestions per day per parent | Overwhelm kills engagement |
| Max 1 "urgent" alert per day | Urgent loses meaning if daily |
| Real-world activity: max 1 per day | Parent needs time to act |
| Conversation starter: max 3 per week | Forced conversations feel fake |
| If parent dismisses 3 in a row: reduce to 1/day | Respect their signal |
| If parent acts on suggestion: increase slightly next week | Reward engagement |
| Teacher alerts: max 5 per week | Teachers are busy |
| All suggestions respect language preference | TTS + text in chosen language |


---

# PART V: EXECUTION

## Current Implementation Status

### Games Built ✅

| Game | Age Range | Skill Cluster | Blueprint Compliance | Blueprint Alignment Details |
|------|-----------|---------------|---------------------|----------------------------|
| **Tower of Hanoi** | 5-17 | Critical Thinking, Planning | 95% | ✅ All ages aligned. Missing: Multiplayer for 12+ identity formation |
| **Think & Feel** | 5-17 | Critical Thinking, EQ | 90% | ✅ Ages 5-10 perfect. Missing: Meta-cognition prompts for 11+ |
| **Word Sudoku** | 8-17 | Logical Reasoning | 85% | ✅ Core mechanics aligned. Missing: Pattern-based reflection gates |
| **LEGO Builder** | 5-15 | Systems Thinking, Creativity | 80% | ✅ Scaffolding good. Missing: Constraint trade-offs for 11+ |
| **Logic Detectives** | 8-15 | Logical Reasoning, Patterns | 85% | ⚠️ Needs: Explanation requirement (no MCQ guessing) |
| **Yoga Champs** | 5-12 | EQ, Self-Regulation | 75% | ⚠️ Missing: Ages 3-5 scaffolding, breathing timer |
| **Clock Quest** | 5-10 | Practical Skills | 80% | ✅ Basic aligned. Missing: Scheduling challenges for 9+ |
| **Santa Delivery** | 5-13 | Planning, Optimization | 92% | ✅ Timer behavior fixed. Needs: Soft consequences (Phase 3) |

### Platform Features Built ✅

| Feature | Status | Notes |
|---------|--------|-------|
| Multi-Language (EN/ES/HI/DE/AR) | ✅ 100% | + RTL support |
| Firebase Auth | ✅ 95% | Email, Google, Phone |
| Admin Panel | ✅ 100% | CRUD, import/export |
| Difficulty Progression | ✅ 100% | Easy → Expert |
| Player Profiles | ✅ 100% | Avatar, name, progress |
| Skill Analysis | ✅ 100% | By category |
| Payment Metadata | ✅ 100% | IP, city, fraud prevention |
| **FTUE Onboarding** | ✅ 100% | **10-step COPPA-compliant flow** |
| **Privacy Compliance** | ✅ 100% | **COPPA, GDPR, UK AADC, India DPDP, UAE** |
| **Parent Dashboard** | ✅ 100% | **Analytics, WOW moments, conversation starters** |
| **Teacher Dashboard** | ✅ 100% | **Class pulse, bulk assignments, student grid** |
| **Game Library** | ✅ 100% | **Categorized menu, featured games** |
| **Thinking Island Home** | ✅ 100% | **Game world map, habits tracker** |
| **Library Control** | ✅ 100% | **Parent game manager with playlists** |
| **Skill Tree Component** | ✅ 100% | **4 age-adaptive variants** |

### FTUE (First-Time User Experience) ✅ NEW

Complete COPPA-compliant onboarding flow:

| Step | Component | Status |
|------|-----------|--------|
| 1 | Splash Screen | ✅ Complete |
| 2 | Role Selection | ✅ Complete |
| 3 | Parent Verification (Email) | ✅ Complete |
| 4 | Privacy Policy | ✅ Complete |
| 5 | Consent Checkboxes | ✅ Complete |
| 6 | Language Selection | ✅ Complete |
| 7 | Age Selection | ✅ Complete |
| 8 | Avatar Creation | ✅ Complete |
| 9 | Parent Setup | ✅ Complete |
| 10 | Tutorial Island | ✅ Complete |

### Privacy Compliance ✅ NEW

| Requirement | Region | Status |
|-------------|--------|--------|
| Verifiable parental consent | COPPA (US) | ✅ Firebase email verification |
| Plain language privacy policy | GDPR (EU) | ✅ Scrollable with acknowledgment |
| Granular consent checkboxes | GDPR (EU) | ✅ 4 opt-in options |
| Data portability (download) | GDPR (EU) | ✅ JSON export |
| Right to deletion | GDPR (EU) | ✅ Self-service with confirmation |
| Age-appropriate defaults | UK AADC | ✅ Most protective by default |
| Parental consent under 18 | India DPDP | ✅ Covered by parent verification |
| Consent required | UAE Law 45 | ✅ Covered by consent flow |

### What's Missing (Priority Order)

| Feature | Priority | Effort | Why Critical |
|---------|----------|--------|--------------|
| Cloud Sync | 🔴 P0 | 2 weeks | Progress across devices |
| Payment Integration | 🔴 P0 | 2 weeks | Revenue |
| Reflection Gates | 🔴 P0 | 1 week | Blueprint compliance |
| ~~Parent Dashboard~~ | ~~🟡 P1~~ | ~~2 weeks~~ | ✅ COMPLETE |
| ~~Teacher Dashboard UI~~ | ~~🟡 P1~~ | ~~3 weeks~~ | ✅ COMPLETE |
| Thinking Tokens (rename XP) | 🟡 P1 | 1 day | Blueprint compliance |
| PWA/Offline | 🟢 P2 | 2 weeks | Mobile experience |

---

## Development Roadmap

### Phase 1: Core Foundation ✅ COMPLETE (Months 1-3)

- [x] 7 core games built
- [x] Multi-language system
- [x] Firebase Auth integration
- [x] Basic analytics
- [x] Admin panel

### Phase 2: Blueprint Compliance + Revenue (Current — Weeks 1-4)

**Week 1-2: Cloud Sync**
- [ ] CloudSyncService with daily snapshots
- [ ] Offline queue with flush
- [ ] Migrate localStorage users

**Week 2-3: Payment Integration**
- [ ] Stripe checkout (test mode)
- [ ] Manual payment verification
- [ ] Subscription status management
- [ ] Regional pricing (EU/India)

**Week 3-4: Blueprint Compliance**
- [ ] Add reflection gates to Tower of Hanoi
- [ ] Rename XP → Thinking Tokens
- [ ] Add meta-cognition prompts for 11+
- [ ] Implement hint system by age

### Phase 3: Validation & Polish (Weeks 5-8)

- [ ] User testing: 20-30 families
- [ ] Teacher pilot: 2-3 classrooms
- [ ] Iterate based on feedback
- [ ] Animation/sound polish
- [ ] Parent dashboard enhancements

### Phase 4: Horizontal Expansion (Months 3-6)

- [ ] River Crossing game (new mechanic)
- [ ] Santa Smart Delivery (BFS/DFS)
- [ ] Cross-game analytics
- [ ] Thinking Journey timeline

### Phase 5: Scale (Year 2)

- [ ] All age bands fully covered
- [ ] 10+ game types
- [ ] School dashboard
- [ ] B2B sales motion

---

## Technical Architecture

### Stack Summary

| Layer | Technology | Cost |
|-------|------------|------|
| Frontend | React + Vite + Tailwind | Free |
| Backend | Firebase (Auth, Firestore) | Free tier |
| Serverless | Netlify Functions | Free tier |
| Payments | Stripe + Manual | 2.9%/txn |
| Hosting | Netlify | Free tier |

### Data Architecture

```
Firebase Collections:

/users/{userId}
├── profile: { name, email, role, ageGroup, country }
├── subscription: { status, tier, expiresAt, trialStartedAt }
└── preferences: { language, sound, theme }

/progress/{userId}
├── games: { [gameId]: { highestLevel, totalTime, lastPlayed } }
├── skills: { [skillId]: { level, score, history } }
├── thinkingProfile: { decisions[], patterns[], reflections[] }
└── milestones: [ { date, event, evidence } ]

/sessions/{sessionId}  // For detailed replay if needed
├── userId, gameId, startTime, endTime
├── actions: [ { type, timestamp, outcome } ]
└── reflection: { prompt, response }

/payment_logs/{logId}
├── userId, amount, currency, method, transactionId
├── status, ip, city, country, deviceType, userAgent
└── createdAt, updatedAt
```

### Analytics Pipeline

```
Raw Events (Rule Engine)
       ↓
Aggregation (Session summaries)
       ↓
Pattern Detection (Rule-based algorithms)
       ↓
Skill Assessment (Deterministic rubrics)
       ↓
[Optional] AI Interpretation (Natural language)
       ↓
Dashboard Display (Child/Parent/Teacher)
```

---

## Monetization Strategy

### Tiered Model

| Tier | Price | What's Included |
|------|-------|-----------------|
| **Free: Explorers** | €0 | EQ + Logic games, basic analytics, 10 levels/game, TTS (Web Speech API), basic suggestions |
| **Premium: Thinkers** | €14.99/mo or €143.90/yr | Unlimited levels, **all 6 skill pillars** (incl. Financial Literacy, Life Mastery, Digital & Tech, Social & Civic), AI insights, premium TTS voices, **full Suggestion Engine** (real-world activities + conversation starters), Thinking Journey, video replay |
| **Pro: Educators** | €29.99/mo | Everything in Premium + up to 30 students, class dashboard, export reports, **teacher suggestion alerts**, assignment recommendations, IEP evidence |
| **School** | Custom | Unlimited students, admin tools, white-label, **all pillars unlocked for all students**, dedicated TTS + AI support |

> **What's free vs paid (clear):**
> - TTS basic (Web Speech API): Free for all ages
> - TTS premium voices (ElevenLabs): Premium+
> - Real-Life Skills (pillars 3-6): Premium+
> - Basic suggestions (next challenge): Free
> - Full suggestion engine (real-world activities, conversation starters): Premium+
> - AI-generated insights: Premium+

### Regional Pricing

| Region | Monthly | Annual | Trial |
|--------|---------|--------|-------|
| Spain/EU | €14.99 | €143.90 | 7 days |
| India | ₹499 | ₹4,990 | 3 days |
| UAE | AED 54.99 | AED 549 | 7 days |
| USA | $14.99 | $143.90 | 7 days |

### Ethical Pricing Principles

1. **No pay-to-win**: Free tier has full learning value
2. **Transparent**: What you get is crystal clear
3. **No dark patterns**: Easy cancel, no hidden fees
4. **Scholarship program**: Free Premium for families in need

---

## Success Metrics & KPIs

### North Star Metric

> **Monthly Active Thinkers (MAT):** Users with 3+ sessions/week, tracked across skill clusters

### Business Metrics

| Metric | Month 1 | Month 3 | Month 6 |
|--------|---------|---------|---------|
| Registered Users | 200 | 1,000 | 5,000 |
| Paid Subscribers | 10 | 50 | 300 |
| MRR | €100 | €500 | €3,000 |

### Product Metrics

| Metric | Target |
|--------|--------|
| Session Length | 15+ min (age-appropriate) |
| 7-Day Retention | 40%+ |
| 30-Day Retention | 25%+ |
| Parent Dashboard Views/Week | 2+ |
| Reflection Engagement | 60%+ |

### Learning Outcome Metrics

| Metric | Month 3 | Month 12 |
|--------|---------|----------|
| Children showing planning behavior | 60% | 85% |
| Average planning time increase | +50% | +200% |
| Novel strategy discovery rate | 20% | 50% |
| Reflection engagement | 50% | 80% |

---

# PART VI: CHECKLISTS

## The Ten Commandments of Thinking Games

1. **Thou Shalt Not Use Multiple Choice**
    - Decisions must have visible consequences, not right/wrong labels

2. **Thou Shalt Make Feedback Age-Appropriate**
    - <3 sec for ages 5-7; layered for 8+; long-horizon for 14+

3. **Thou Shalt Not Reward Quantity Over Quality**
    - No points for actions; celebrate thinking patterns, not speed

4. **Thou Shalt Enable, Not Punish, Failure**
    - Failure is data; reflection is growth; shame is banned

5. **Thou Shalt Build Identity, Not Just Skills**
    - Children become "thinkers"; progress is personal; history matters

6. **Thou Shalt Compare Only to Past Self**
    - Growth charts, not rankings; personal bests, not leaderboards

7. **Thou Shalt Layer Complexity Gradually**
    - One variable at a time; master before adding

8. **Thou Shalt Make Thinking Visible**
    - Analytics reveal patterns; parents see what matters

9. **Thou Shalt Create Wow Moments**
    - For child (agency), parent (visible growth), school (measurable outcomes)

10. **Thou Shalt Be Ethical Always**
    - Privacy sacred, data secure, no exploitation

---

## Pre-Design Checklist

Before building ANY game or feature:

**1. Age Appropriateness**
- [ ] Which age band is this for?
- [ ] Is working memory load appropriate?
- [ ] Is planning horizon realistic?

**2. Thinking Skill Targeted**
- [ ] What specific cognitive skill does this develop?
- [ ] How will we detect if the skill is developing?
- [ ] What does mastery look like?

**3. Anti-Guessing Verification**
- [ ] Can a child succeed by random clicking? (Should be NO)
- [ ] Are consequences immediate enough for this age?
- [ ] Does failure provide information, not shame?

**4. Wow Moment Identification**
- [ ] What will make the child say "wow"?
- [ ] What will make the parent say "wow"?
- [ ] What will make the teacher say "wow"?

**5. Analytics Readiness**
- [ ] What data will the rule engine track?
- [ ] What patterns should trigger insights?
- [ ] Can we show growth over time?

---

## Design Review Checklist

After designing but before building:

**Visual & Interaction**
- [ ] Animations are smooth and satisfying
- [ ] Feedback is appropriate for age
- [ ] Characters are expressive
- [ ] UI is not cluttered

**Cognitive Appropriateness**
- [ ] Working memory load is correct
- [ ] Number of choices is appropriate
- [ ] Complexity layers gradually
- [ ] No over-reliance on reading (ages 5-7)

**Motivation & Engagement**
- [ ] Intrinsic motivation preserved
- [ ] NO extrinsic reward traps
- [ ] Feedback is informational, not evaluative
- [ ] Multiple paths to success exist

**Ethical & Safety**
- [ ] No social comparison or public rankings
- [ ] Failure is framed as information
- [ ] No dark patterns
- [ ] Privacy protected

---

## Post-Launch Checklist

After users have played for 2+ weeks:

**Validation**
- [ ] Are children returning? (weekly retention >60%)
- [ ] Are sessions long enough?
- [ ] Are parents viewing analytics?
- [ ] Is NPS positive? (>50)

**Learning**
- [ ] Are targeted skills improving?
- [ ] Are children showing planning behavior?
- [ ] Are reflection prompts effective?
- [ ] Are parents noticing real-world transfer?

**Iteration**
- [ ] Where do children get stuck repeatedly?
- [ ] Where do they lose interest?
- [ ] What do parents want but don't have?
- [ ] What do teachers request most?

---

# CONCLUSION: YOUR NORTH STAR

When in doubt during design, return to this question:

> **"Does this decision make thinking more visible, measurable, and magical?"**

| Test | Question |
|------|----------|
| **Visible** | Does this reveal cognitive patterns parents/teachers can't see elsewhere? |
| **Measurable** | Can we track improvement in a meaningful thinking skill over time? |
| **Magical** | Will this create a "wow" moment that feels impossible—yet is grounded in psychology? |

If the answer is **YES to all three**, you're building the right thing.

If the answer is **NO to any**, redesign until it's yes.

---

**You're not building games. You're building the world's first Thinking Operating System.**

**Now go make thinking visible, measurable, and magical. 🚀**

---

---

# PART VII: IMPLEMENTATION ACTION PLAN

## Current Question Pool Status (January 24, 2026)

### ConsequenceQuestions (Think & Feel - EQ Focus)

| Age Group | Count | Status | Target | Gap |
|-----------|-------|--------|--------|-----|
| **3-5** | TBD | ⚠️ Needs audit | 10-15 | - |
| **5-7** | 5 | ⚠️ Need more | 15-20 | -10 to -15 |
| **8-10** | 5 | ⚠️ Need more | 15-20 | -10 to -15 |
| **11-13** | 3 | ❌ Critical gap | 15-20 | -12 to -17 |
| **14-17** | 4 | ❌ Critical gap | 20-30 | -16 to -26 |

**Files**:
- `src/data/consequenceQuestions.ts` (base questions)
- `src/data/consequenceQuestionsExtended.ts` (additional 5-13)
- `src/data/consequenceQuestionsAge3to5.ts` (preschool)
- `src/data/consequenceQuestionsAge14to17.ts` (teens)

### ScenarioQuestions (Logic Detectives - Reasoning Focus)

| Age Band | Count | Status | Target |
|----------|-------|--------|--------|
| **8-12** | Multiple | ✅ Good | Maintain |
| **12-15** | Multiple | ✅ Good | Maintain |

**Files**:
- `src/data/scenarioQuestions/logicDetectives.ts`
- `src/data/scenarioQuestions/packs.ts`

### Legacy Questions (MCQ Format)

| File | Status | Action |
|------|--------|--------|
| `src/data/questions.ts` | ⚠️ Legacy | Keep as fallback, DO NOT add new |

---

## Immediate Action Items (Priority Order)

### 🔴 P0 - BLOCKING (This Week)

#### 1. Add More ConsequenceQuestions
**Target**: Bring each age group to minimum viable pool

**Ages 14-17** (CRITICAL):
- [ ] Add 16-26 more questions
- [ ] Topics: Identity, Ethics, Social media, Peer pressure, Future planning, Relationships
- [ ] Complexity: Multi-stakeholder, Long-term consequences, Abstract reasoning

**Ages 11-13** (HIGH):
- [ ] Add 12-17 more questions
- [ ] Topics: Group dynamics, Academic integrity, Social media, Leadership, Responsibility
- [ ] Complexity: Systems thinking, Hidden variables, Multi-step consequences

**Ages 8-10** (MEDIUM):
- [ ] Add 10-15 more questions
- [ ] Topics: Peer conflicts, Team projects, Family dynamics, Problem-solving
- [ ] Complexity: Trade-offs, Multiple stakeholders, Planning

**Ages 5-7** (MEDIUM):
- [ ] Add 10-15 more questions
- [ ] Topics: Sharing, Turn-taking, Emotion regulation, Simple conflicts
- [ ] Complexity: Simple cause-effect, 2-3 step chains

#### 2. Fix Browser Cache Issue
- [ ] Verify new ConsequenceCard layout appears (after cache clear)
- [ ] Add cache-busting to build process
- [ ] Update deployment script with version hash

#### 3. Add Language Switcher Component
- [ ] Create `LanguageSwitcherFloat.tsx` component
- [ ] Add to `ConsequenceCard.tsx`
- [ ] Add to `ScenarioCard.tsx`
- [ ] Add to `QuestionCard.tsx`
- [ ] Test all language switches work during gameplay

### 🟡 P1 - HIGH (Next 2 Weeks)

#### 4. Verify Translation Completeness
- [ ] Audit all consequence questions for translations
- [ ] Check German translations (missing consequenceQuestions.ts)
- [ ] Verify RTL support for Arabic
- [ ] Test language switching preserves game state

#### 5. Optimize Timing for Younger Ages
- [ ] Reduce setup phase from 8s to 5-6s for ages 5-7
- [ ] Add "Skip" button for all phases
- [ ] Make timing configurable per age group

#### 6. Update Age-Difficulty Mapping
- [ ] Implement `getDifficultyForAge()` logic
- [ ] Map age 14-17 to "expert" difficulty
- [ ] Update UI to show appropriate difficulty options per age
- [ ] Test routing works for all age groups

### 🟢 P2 - MEDIUM (Next Month)

#### 7. Add Meta-Statistics for Ages 14-17
- [ ] Track thinking patterns over time
- [ ] Show "Your thinking style" analysis
- [ ] Add portfolio-building features
- [ ] Implement "Create Your Challenge" mode

#### 8. Phase Out Legacy questions.ts
- [ ] Add deprecation warnings in code
- [ ] Monitor usage analytics
- [ ] Plan migration timeline (6 months)
- [ ] Create "Quick Quiz" mode as alternative

#### 9. Enhance Reflection System
- [ ] Add structured debriefs for 14-17
- [ ] Implement root-cause analysis prompts
- [ ] Track reflection quality metrics
- [ ] Show insight progression over time

---

## Question Creation Guidelines

### Template Structure

All new ConsequenceQuestions must follow this structure:

```typescript
{
  id: 'unique-id',
  scenario: {
    setup: "Rich, detailed context (2-3 sentences)",
    character: "Character name" OR "You" (for 14-17),
    emotion: "happy" | "sad" | "worried" | "conflicted" | etc.,
    otherCharacters: ["Character1", "Character2"], // optional
  },
  challenge: "Clear decision point question",
  choices: [
    {
      id: 'a',
      action: "Specific action the character can take",
      consequence: {
        immediate: "What happens right away (1-2 sentences)",
        characterReaction: "happy" | "sad" | "relieved" | etc.,
        situationChange: "improves" | "worsens" | "stays-same",
        longTermHint: "What might happen later (optional)", // For 11+
      },
      thinkingPattern: "Label the thinking strategy used",
      helpfulness: 1-5, // 5 = most helpful
      emoji: "🎯", // Visual indicator
    },
    // ... 3-4 total choices
  ],
  reflection: {
    prompt: "Open-ended question to promote metacognition",
    insightToReveal: "Key learning insight",
  },
  skill: "empathy" | "emotion" | "problem-solving" | "logic",
  ageGroup: "5-7" | "8-10" | "11-13" | "14-17",
  difficulty: "easy" | "medium" | "hard" | "expert",
  tags: ["tag1", "tag2"], // For filtering
}
```

### Age-Specific Requirements

**Ages 5-7 (Easy)**:
- Character names (not "You")
- Simple 1-2 step consequences
- Clear emotional reactions
- Visual emojis for choices
- 3-4 choices maximum

**Ages 8-10 (Medium)**:
- Character names or "You"
- 2-3 step consequence chains
- Trade-offs introduced
- 4 choices
- Planning elements

**Ages 11-13 (Hard)**:
- "You" or character names
- Multi-step consequences
- Systems thinking required
- Hidden variables
- Long-term hints
- 4-5 choices

**Ages 14-17 (Expert)**:
- Always use "You" (2nd person)
- Multi-stakeholder scenarios
- Ethical dilemmas (no clear "right" answer)
- Long-term consequence chains (weeks/months)
- Abstract reasoning required
- Meta-cognitive reflection prompts
- 4-5 nuanced choices

---

## Technical Debt & Cleanup

### Files to Review/Delete

**Review for Deletion**:
- [ ] `/pequeMente - Complete UI/` - Old UI reference folder
- [ ] `/mock-server/` - If not used in development
- [ ] Old game files if no longer used

**Keep**:
- [ ] `/scripts/` - Build and deployment scripts
- [ ] All test files
- [ ] Documentation files

### Code Quality

- [ ] Add TypeScript strict mode checks
- [ ] Fix all ESLint warnings
- [ ] Add JSDoc comments to key functions
- [ ] Improve error handling
- [ ] Add loading states
- [ ] Add error boundaries

---

## Testing Requirements

### Unit Tests

- [ ] Test age-difficulty mapping logic
- [ ] Test consequence question filtering
- [ ] Test language switching
- [ ] Test skip button functionality
- [ ] Maintain 90%+ coverage

### E2E Tests

- [ ] Update teacher dashboard tests (✅ 10/10 passing)
- [ ] Update parent dashboard tests (✅ 12/12 passing)
- [ ] Add FTUE flow tests for all roles
- [ ] Test gameplay for each age group
- [ ] Test language switching during gameplay

### Manual Testing Checklist

**For each age group (5-7, 8-10, 11-13, 14-17)**:
- [ ] Load appropriate questions
- [ ] Display correct UI elements
- [ ] Timing feels appropriate
- [ ] Reflection prompts match age
- [ ] Language switching works
- [ ] Progress saves correctly
- [ ] Analytics track properly

---

## Success Metrics

### Content Coverage

| Metric | Current | Target | Status |
|--------|---------|--------|--------|
| Total ConsequenceQuestions | ~17 | 60-80 | ❌ 26% |
| Ages 14-17 questions | 4 | 20-30 | ❌ 13-20% |
| Ages 11-13 questions | 3 | 15-20 | ❌ 15-20% |
| Ages 8-10 questions | 5 | 15-20 | ❌ 25-33% |
| Ages 5-7 questions | 5 | 15-20 | ❌ 25-33% |

### Implementation Milestones

- [ ] **Week 1**: Add 20 questions (ages 14-17)
- [ ] **Week 2**: Add 15 questions (ages 11-13)
- [ ] **Week 3**: Add 15 questions (ages 8-10, 5-7)
- [ ] **Week 4**: Language switcher + translations
- [ ] **Month 2**: Meta-statistics for teens
- [ ] **Month 3**: Full testing and polish

---

# PART VII-B: ERROR STATES & GRACEFUL DEGRADATION

## Missing Asset Handling

**Behavior when asset fails to load:**

| Asset Type | Fallback Behavior | User Experience |
|------------|------------------|-----------------|
| Character image | Show `character_silhouette.png` | No broken images |
| Background image | Show `gradient_blue.png` (theme color) | Clean placeholder |
| Sound file | Continue without audio, show 🔇 icon | Silent but functional |
| Animation | Show static placeholder | No animation crash |
| VFX particle | Skip effect, continue gameplay | Graceful skip |

**Implementation:**
- Log all missing assets to analytics (track content gaps)
- Show parent notification if > 5 assets missing in session
- Preload placeholders on app start (always available)

```typescript
class AssetManager {
  private placeholders = {
    'char': '/assets/placeholders/character_silhouette.png',
    'bg': '/assets/placeholders/gradient_blue.png',
    'obj': '/assets/placeholders/square_gray.png',
    'ui': '/assets/placeholders/button_wireframe.png',
    'sfx': '/assets/placeholders/silence.mp3',
    'vfx': '/assets/placeholders/no_effect.json',
    'music': '/assets/placeholders/silence_ambient.mp3'
  };

  get(path: string) {
    const fullPath = `/assets/${path}`;
    if (this.assetExists(fullPath)) return fullPath;
    
    const type = path.split('/')[0];
    return this.placeholders[type] || this.placeholders['obj'];
  }
}
```

---

## API & Network Failures

| Failure Type | Immediate Action | Recovery Strategy |
|--------------|-----------------|-------------------|
| Analytics upload fails | Queue locally in IndexedDB | Batch retry on next session |
| Question pool fetch fails | Use cached offline pool (10 scenarios minimum) | Show "Playing offline" indicator |
| Profile sync fails | Queue changes locally | Show offline indicator, retry on reconnect |
| Audio CDN down | Use Web Speech API (ages 8+) OR show alert (ages 3-7) | Fallback audio system |

---

## Audio Narration Fallbacks (AGE-CRITICAL)

### Ages 3-7 (Audio CRITICAL)

```typescript
if (audioFailsToLoad && ageGroup <= '5-7') {
  // Block gameplay
  showParentAlert({
    icon: '🔊',
    title: 'Audio Required',
    message: 'Audio is essential for this age group. Please check your connection.',
    actions: [
      { label: 'Try Again', action: 'retry' },
      { label: 'Skip to Silent Mode', action: 'silent', logsAs: 'degraded-experience' }
    ]
  });
}
```

### Ages 8+ (Audio OPTIONAL)

```typescript
if (audioFailsToLoad && ageGroup >= '8-10') {
  // Continue in text-only mode
  showNotification({
    icon: '🔇',
    message: 'Audio unavailable. Continuing in silent mode.',
    position: 'top-right'
  });
  enableCaptions();
  trackSession({ mode: 'silent' });
}
```

---

## Reflection Gate Edge Cases

| Scenario | Current Behavior | Expected Behavior |
|----------|-----------------|-------------------|
| Page refresh during gate | ❓ Undefined | Gate persists (localStorage) |
| Network loss during reflection | ❓ Undefined | Queue responses locally, submit on reconnect |
| Token calculation error | ❓ Undefined | Default to FREE retry (safety-first) |
| Multiple devices editing same profile | ❓ Undefined | Firebase conflict resolution (last-write-wins) |

**Implementation:**

```typescript
class ReflectionGateManager {
  private getKey(scenarioId: string, profileId: string): string {
    return `reflection-gate:${profileId}:${scenarioId}`;
  }
  
  saveAttemptCount(scenarioId: string, profileId: string, attempts: number) {
    localStorage.setItem(this.getKey(scenarioId, profileId), String(attempts));
  }
  
  getAttemptCount(scenarioId: string, profileId: string): number {
    const stored = localStorage.getItem(this.getKey(scenarioId, profileId));
    return stored ? parseInt(stored, 10) : 0;
  }
  
  shouldShowGate(scenarioId: string, profileId: string): boolean {
    const attempts = this.getAttemptCount(scenarioId, profileId);
    return attempts >= 3; // Gate appears on attempt 4
  }
}
```

---

## Token System Error Handling

**Safety-First Principle:**

```typescript
function calculateTokenReward(params: TokenParams): number {
  try {
    if (!params.applyMultiplier) {
      return params.baseReward; // Innovation always gets base
    }
    
    const effectiveMultiplier = params.languageBonus 
      ? params.domainMultiplier * (1 + params.languageBonus)
      : params.domainMultiplier;
    
    const result = Math.floor(params.baseReward * effectiveMultiplier);
    
    if (isNaN(result) || result < 0) {
      console.error('Token calculation error', params);
      return 0; // Fail gracefully
    }
    
    return result;
  } catch (error) {
    console.error('Token calculation exception', error);
    return 0; // Safety-first: default to free
  }
}

// Retry cost with safety net
function getRetryCost(currentTokens: number, attemptNumber: number): number {
  if (attemptNumber <= 3) return 0; // First 3 attempts free
  if (currentTokens < 3) return 0; // Safety net: prevent lockout
  return 1; // Standard retry cost
}
```

---

# PART IV-B: FTUE (FIRST-TIME USER EXPERIENCE)

## Universal Language Access Principle 🌐

**CRITICAL REQUIREMENT: Language switcher must be available at EVERY stage of the app**

### Implementation Rules

**1. Persistent Language Switcher Component**
```typescript
interface LanguageSwitcherProps {
  position: 'top-right' | 'top-left' | 'bottom-right' | 'floating';
  size: 'small' | 'medium' | 'large';
  disabled?: boolean; // Only during consequence playback
  tooltip?: string;
}

// Available at ALL times:
const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ position, disabled }) => {
  return (
    <div className={`language-switcher ${position} ${disabled ? 'disabled' : ''}`}>
      <button 
        onClick={toggleLanguage}
        disabled={disabled}
        title={disabled ? 'Finish consequence to change language' : 'Change language'}
      >
        🌐 {currentLanguage.toUpperCase()}
      </button>
      {/* Dropdown: EN | ES | HI | AR | DE */}
    </div>
  );
};
```

**2. Language Switcher Placement by Screen**

| Screen/Phase | Position | State | Notes |
|-------------|----------|-------|-------|
| Welcome Screen | Top-right | ✅ Enabled | First thing user sees |
| Role Selection | Top-right | ✅ Enabled | Parent/Teacher/Child choice |
| Parent Verification | Top-right | ✅ Enabled | Essential for non-English speakers |
| Privacy Policy | Top-right | ✅ Enabled | CRITICAL: Legal text must be readable |
| Age Selection | Top-right | ✅ Enabled | Age labels in chosen language |
| Avatar Creation | Top-right | ✅ Enabled | Character names/descriptions |
| Game Library | Top-right | ✅ Enabled | Game titles/descriptions |
| Scenario Setup | Top-right | ✅ Enabled | Scenario text toggleable |
| **Consequence Playing** | Top-right | ❌ **Disabled (grayed)** | **Immersion - no toggle during consequence** |
| Reflection Gate | Top-right | ✅ Enabled | Questions/responses in chosen language |
| Post-Game Review | Top-right | ✅ Enabled | Summary available in both languages |
| Parent Dashboard | Top-right | ✅ Enabled | Insights in parent's preferred language |
| Teacher Dashboard | Top-right | ✅ Enabled | Reports in teacher's preferred language |
| Settings | Built-in | ✅ Enabled | Primary language settings |

**3. Language Toggle UI States**

```typescript
type GamePhase = 
  | 'scenario-setup'
  | 'choice-selection'
  | 'consequence-playing'  // ONLY phase where toggle is disabled
  | 'reflection-gate'
  | 'post-game-review';

function getLanguageToggleState(phase: GamePhase): ToggleState {
  if (phase === 'consequence-playing') {
    return {
      enabled: false,
      visible: true,
      tooltip: 'Finish this consequence to change language',
      visualStyle: 'grayed-dimmed'
    };
  }
  
  return {
    enabled: true,
    visible: true,
    tooltip: 'Change language',
    visualStyle: 'active-blue'
  };
}
```

**4. Vocabulary Hover (Always Available)**

Even during consequence playback, vocabulary hover works:

```typescript
// Long-press or hover on ANY word
<span 
  className="translatable-word"
  onLongPress={() => showVocabularyPopup(word)}
  onMouseEnter={() => showVocabularyPopup(word)}
>
  {word}
</span>

// Vocabulary popup (non-blocking, doesn't pause game)
interface VocabularyPopup {
  primaryWord: string;      // e.g., "compartir"
  translation: string;       // e.g., "to share"
  audio: string;            // Native speaker pronunciation
  exampleSentence?: string; // Age 8+
  culturalNote?: string;    // Age 11+
  etymology?: string;       // Age 14+
}
```

---

## Parent Onboarding: 90 Seconds to "Aha!" 💡

**Goal:** Parent understands "This makes my child's thinking visible" in < 2 minutes

**Critical Success Metric:** 80% of parents who watch demo complete profile creation

### Flow

**Step 1: Welcome Screen (10 seconds)**

```
┌──────────────────────────────────────────┐
│  🌐 [Language Switcher - Top Right]      │
│                                          │
│     🧠 Think-Feel-Play                   │
│                                          │
│   The Thinking Operating System          │
│                                          │
│  "Watch your child's thinking come alive"│
│                                          │
│     [▶ Watch 60-Second Demo]             │
│     [ Skip to Setup → ]                  │
└──────────────────────────────────────────┘
```

**Step 2: Demo Video (60 seconds)**

**Script (Voiceover - Available in all 5 languages):**
```
0:00-0:10 → "This is Maya. She's 8 years old."
            [Show: Child looking at Santa Delivery scenario]

0:10-0:20 → "Watch what happens when she makes a choice..."
            [Show: Child clicks path, sleigh runs out of fuel]

0:20-0:30 → "Notice: Maya pauses. She's not frustrated—she's thinking."
            [Show: Child's face in "thinking" expression, 5 second pause]

0:30-0:40 → "She tries a different approach. This time, she checks fuel first."
            [Show: Child succeeds, celebration animation]

0:40-0:50 → "Over time, you'll see patterns emerge."
            [Show: Parent dashboard with graph "Planning time increased 40%"]

0:50-0:60 → "This isn't just a game. It's your child's thinking, made visible."
            [Show: App logo + CTA]
```

**Step 3: Profile Creation (20 seconds)**

```
┌──────────────────────────────────────────┐
│  🌐 [Language Switcher - Top Right]      │
│                                          │
│  Let's create your child's profile       │
│                                          │
│  Child's Name: [____________]            │
│  Age:          [▼ Select age]            │
│  Avatar:       [🐻 🦊 🐰 🦁 🐼 ...]      │
│  Language:     [▼ English (detected)]    │
│                                          │
│  📝 Note: You can change language        │
│      anytime using the 🌐 button         │
│                                          │
│     [ Start Thinking! ]                  │
└──────────────────────────────────────────┘
```

---

## Child Onboarding: Immediate Delight ✨

**Goal:** Child feels agency and joy in first 30 seconds

**Critical Success Metric:** 90% of children who create profile complete first scenario

### Flow

**Step 1: Avatar Selection (15 seconds)**

```
┌──────────────────────────────────────────┐
│  🌐 [Language Switcher - Top Right]      │
│                                          │
│  [No text - pure visual interface]       │
│                                          │
│  [🐻 Touch to see me dance!]             │
│  [🦊 Touch to see me play!]              │
│  [🐰 Touch to see me hop!]               │
│  [🦁 Touch to see me roar!]              │
│                                          │
│  [Each touch = full animation + sound]   │
└──────────────────────────────────────────┘
```

**Step 2: First Scenario (Auto-Selected by Age)**

| Age | First Scenario | Why This One | Language Note |
|-----|---------------|--------------|---------------|
| 3-5 | "Teddy has a cookie..." | Pure cause-effect, no failure | Text + audio narration |
| 5-7 | "Santa's path" (1 obstacle) | Immediate visual feedback | Simple sentences |
| 8-10 | "Detective Maya finds 3 clues" | Simple deduction, clear win | Vocabulary hover available |
| 11+ | "City water contamination" | Systems thinking sample | Full immersion mode |

**Step 3: First Wow Moment (30 seconds)**

- Consequence plays with FULL animation + sound
- Character reacts expressively (happy/sad/surprised)
- Celebration: "You're thinking!" (NOT "Great job!")
- Parent notification: "Sofia just completed her first scenario!"

---

## Language Persistence & Sync

**Cross-Device Language Preference:**

```typescript
interface UserLanguagePreference {
  userId: string;
  primaryLanguage: 'en' | 'es' | 'hi' | 'ar' | 'de';
  secondaryLanguage?: 'en' | 'es' | 'hi' | 'ar' | 'de';
  showBothLanguages: boolean; // Ages 3-7 default true
  lastUpdated: timestamp;
}

// Sync to Firebase
function saveLanguagePreference(pref: UserLanguagePreference) {
  db.collection('users').doc(pref.userId).update({
    'preferences.language': pref
  });
}

// Load on app start
function loadLanguagePreference(userId: string): UserLanguagePreference {
  const saved = db.collection('users').doc(userId).get();
  return saved.preferences?.language || getDeviceLanguage();
}
```

---

# PART V-B: VIRAL GROWTH STRATEGY

## "Share Thinking Moment" Feature 📤

**Goal:** Parent shares child's insight → drives organic growth via WhatsApp/social

**Success Metric:** 10% of parents share ≥1 Thinking Moment per month

### Trigger Logic

```typescript
function shouldOfferShare(session: GameSession): boolean {
  return (
    session.ageGroup >= "8-10" && // Reflection quality trackable
    session.reflectionQuality >= 0.8 && // High-quality response
    session.sessionCount >= 5 && // Not first session (avoid spam)
    session.novelStrategyDiscovered === true && // "Aha!" moment happened
    session.lastShareOffered > 7 // days (don't spam)
  );
}
```

### Shareable Asset (Auto-Generated in Parent's Language)

**Example:**

```
┌────────────────────────────────────────┐
│ 🧠 Sofia (Age 9) just discovered       │
│    a novel problem-solving strategy!   │
│                                        │
│ [Avatar] [Scenario Thumbnail]          │
│                                        │
│ "I learned that planning longer        │
│  actually saves time later."           │
│                                        │
│ Her planning time improved 40% this    │
│ month on Think-Feel-Play.              │
│                                        │
│ 👉 See how we make thinking visible    │
│    [Try Free →]                        │
└────────────────────────────────────────┘
```

**Share Channels:**
- ✅ WhatsApp (primary - used by 90% of target market)
- ✅ Instagram Stories (with link sticker)
- ✅ Facebook (auto-post option)
- ✅ Copy link (for SMS, email)

### Landing Page (Multi-Language)

**URL:** `thinkfeelplay.com/{lang}/shared/sofia-thinking-moment-abc123`

**Structure:**
1. Hero: Show shared thinking moment (full detail) in shared language
2. Language switcher: Detect visitor's language, offer switch
3. Video: 60-second product demo (auto-dubbed in visitor's language)
4. Social Proof: "Join 50,000 families making thinking visible"
5. CTA: "Start your 7-day free trial"

**Success Metric:** 15% of landing page visitors start trial

---

## Family Learning Loop (Multi-Child Households) 👨‍👩‍👧‍👦

**Goal:** Sibling influence drives adoption within household

### Parent Dashboard Feature: "Family Learning"

```
┌────────────────────────────────────────┐
│ 👨‍👩‍👧‍👦 FAMILY LEARNING                    │
│                                        │
│ Emma (7) and Liam (10) both love       │
│ Logic Detectives! 🔍                   │
│                                        │
│ Shared Vocabulary (Spanish):           │
│ • compartir (to share) - used 3×       │
│ • ayudar (to help) - used 2×           │
│ • pensar (to think) - used 5×          │
│                                        │
│ 💡 Try this: Use "compartir" at dinner │
│    tonight and celebrate together!     │
│                                        │
│ [View Full Family Stats →]             │
└────────────────────────────────────────┘
```

**Success Metric:** 30% of households with 2+ children activate both profiles

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Dec 2025 | Manoj Singh | Initial PRD |
| 2.0 | Jan 14, 2026 | Co-Founder Team | Blueprint alignment |
| 3.0 | Jan 16, 2026 | Co-Founder Team | Integrated Approach.txt framework, age-specific design bible, complete checklists |
| 3.1 | Jan 18, 2026 | Co-Founder Team | FTUE flow implementation, Privacy compliance (COPPA/GDPR/UK AADC/India DPDP/UAE), Main app architecture, Parent & Teacher dashboards |
| 3.2 | Jan 24, 2026 | Implementation Team | Added Part VII: Implementation Action Plan, Current question pool status, Immediate action items, Question creation guidelines, Technical debt tracking, Success metrics |
| **3.3** | **Jan 25, 2026** | **Product Owner + QA + Architect** | **🔴 MAJOR UPDATE: Added Part VII-B (Error States & Graceful Degradation), Part IV-B (FTUE with Universal Language Access), Part V-B (Viral Growth Strategy), Token calculation examples with safety nets, Language switcher requirements at EVERY app stage, Reflection gate persistence, Audio fallback strategies** |
| **4.0** | **Feb 1, 2026** | **Co-Founder + Child Psychologist + Education Specialist** | **🔴 MAJOR UPDATE: Added Part II-B (Real-Life Skills Expansion — 4 new pillars: Financial Literacy, Life Mastery, Digital & Tech Thinking, Social & Civic Responsibility with full sub-skill taxonomy and scenario examples). Added Part IV-C (Intelligent Suggestion Engine — parent real-world activities, conversation starters, teacher alerts, assignment recommendations, anti-spam rules). Added TTS Configuration (Section 8 under Languages — mandatory for ages 3-7, full trigger rules, fallback chain, speed by age). Updated Hint & Reflection Systems with TTS integration per age. Expanded WOW Moments to cover new pillars. Updated Monetization tiers to reflect new features. Singapore/Finland pedagogy principles embedded throughout.** |

---

*This document supersedes all previous versions. All design decisions must reference this blueprint.*

*Next Review: February 15, 2026*
