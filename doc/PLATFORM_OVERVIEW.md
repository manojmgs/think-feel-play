# PequeMente — Platform Overview & Product Architecture
**Version:** 2.0 — April 2026  
**Status:** Active — Binding for All Decisions  
**Owner:** Co-Founder Team + Child Psychologist + Education Specialist

---

## 1. What We Are Building

**The world's first Thinking Operating System for children.**

A platform that makes cognitive development **visible, measurable, and magical** for children ages 3-17.

### For Whom

| Stakeholder | Primary Value |
|-------------|--------------|
| **Children (3-17)** | Fun games that make them "thinkers", not "users" |
| **Parents** | Visibility into invisible thinking; conversation starters |
| **Teachers** | Class-level cognitive insights; IEP/SEND evidence |
| **Schools** | 21st-century skill measurement; curriculum alignment |

### Global Positioning
Multilingual from day 1. Five languages. One platform. Not an afterthought.  
Singapore's structured mastery + Finland's intrinsic motivation + India's scale.

---

## 2. The Three Pillars

```
┌─────────────────────────────────────────────────────────┐
│  1. MAKE THINKING VISIBLE                               │
│     Every decision leaves a trace                       │
│     Patterns emerge over time                           │
├─────────────────────────────────────────────────────────┤
│  2. MEET THE CHILD WHERE THEY ARE                       │
│     Neurological readiness, not birthday                │
│     Adaptive: forward (mastery) and backward (struggle) │
├─────────────────────────────────────────────────────────┤
│  3. NEVER SHAME, ALWAYS GROW                            │
│     No "wrong", no scores shown to child                │
│     Consequence-based feedback only                     │
└─────────────────────────────────────────────────────────┘
```

---

## 3. The Six Skill Pillars

| Pillar | Module | Status |
|--------|--------|--------|
| **Emotional Intelligence (EQ)** | Think-Feel | ✅ Active |
| **Logical & Critical Thinking** | Logic Detectives | 🟡 Content in progress |
| **Language Acquisition** | LanguageBee | ✅ Active |
| **Time Literacy** | Clock Master | ✅ Reference implementation |
| **Spanish Time** | Hora Española | 🟡 Phases 1-4 |
| **Real-Life Skills** | Time Quest + others | 🟡 Active |

---

## 4. Age Bands

All modules use these canonical bands. They are string literals — never enums.

| Band | Ages | Piaget Stage | Cognitive Capacity |
|------|------|--------------|--------------------|
| `'3-5'` | 3–5 | Pre-operational | Concrete, visual, max 3 choices |
| `'5-7'` | 5–7 | Early Concrete | Cause-effect, max 4 choices |
| `'8-10'` | 8–10 | Concrete Operational | Hypothesis, systems thinking |
| `'11-13'` | 11–13 | Early Formal | Deductive, multi-step logic |
| `'14-17'` | 14–17 | Formal Operational | Abstract, ethical, expert reasoning |

→ **Reference:** `doc/AGE_COGNITIVE_PROFILES.md`

---

## 5. The Ten Commandments (Non-Negotiable)

1. **NEVER** show a score to a child during a session
2. **NEVER** use "wrong", "incorrect", "failed", "game over" in any UI string
3. **NEVER** use `isCorrect: boolean` — always `qualityRank: 0|1|2|3`
4. **NEVER** allow text input for ages < 8
5. **NEVER** show > 3 choices for ages 3-5, > 4 for ages 5-7
6. **ALWAYS** use age-banded feedback text
7. **ALWAYS** implement the Reflection Gate (3-exit, consequence language)
8. **ALWAYS** use `LocalizedString { en, hi, es }` for ALL user-facing text
9. **ALWAYS** auto-play TTS for ages 3-7
10. **ALWAYS** use `SessionEngine` — never build custom session logic

→ **Reference:** `.github/MODULE_BIBLE.md`, `doc/ARCHITECT.md §3`

---

## 6. Platform Architecture

### 6.1 Monorepo Structure

```
pequeMente/
├── apps/
│   ├── web/          ← React + Vite frontend
│   ├── api/          ← Node.js REST API
│   └── worker/       ← Background jobs
├── packages/
│   ├── pedagogy/     ← SessionEngine, AdaptiveEngine, QuestionSetSelector
│   ├── shared/       ← Ports (interfaces), DI tokens, types
│   ├── content/      ← ContentRegistry, question validation
│   ├── analytics/    ← Event collectors
│   └── config/       ← Feature flags, skill IDs, age band config
└── doc/              ← THIS directory — all active documentation
```

### 6.2 Clean Architecture Layers

```
UI Components  →  Hooks (React state)
              →  Ports (interfaces)
              →  SessionEngine / AdaptiveEngine
              →  ContentRegistry / QuestionSetSelector
              →  Adapters (Firebase / LocalStorage)
              →  Storage
```

**Rule:** layers only depend downward. UI never touches storage directly.

→ **Reference:** `doc/ARCHITECT.md`, `doc/REPO_STRUCTURE_AND_CLEAN_ARCHITECTURE.md`

---

## 7. The Session Engine

Every learning session flows through the platform `SessionEngine`:

```
startSession(config)
  → AdaptiveEngine.decide()      ← what skill, what difficulty?
  → QuestionSetSelector          ← which set? which question?
  → SetAwareContentProvider      ← fetch question content
  → deliver QuestionDelivery     → UI renders

submitAnswer(submission)
  → evaluate                     ← qualityRank, efficiency
  → check reflectionGate        ← fires on qualityRank >= 2
  → update mastery               → ISetProgressStore
  → publish events               → Analytics pipeline

endSession()
  → SessionSummary               → parent dashboard
```

→ **Reference:** `doc/UNIFIED_SESSION_ARCHITECTURE.md`, `packages/pedagogy/src/session-engine/`

---

## 8. The Adaptive Engine

The `AdaptiveEngine` decides **what to teach next**, in priority order:

| Priority | Strategy | Trigger |
|----------|---------|---------|
| 1 | **Spacing** | Mastered skill due for review |
| 2 | **Weakness** | Struggling skill needs attention |
| 3 | **Coverage** | New skill not covered this session |
| 3.5 | **Age-Band** | Cross-band adjustment (advance or fallback) |
| 4 | **ZPD** | Continue current skill, adjust difficulty |

**Age-band movement:**
- **Advance:** all sets in band exhausted → `easy` sets from next band
- **Fallback:** failure rate ≥ 60% → `hard` sets from previous band
- UI NEVER reveals band changes to the child

> **Maturing capability — error-type-aware repair (honest status).** Today the adaptive engine reschedules *weak concepts* (it knows *that* a skill is weak). It does **not yet** classify *what kind* of error occurred. LanguageBee pioneers this in V1 via the Mistake Garden (`recall` / `meaning` / `pronunciation`), with richer error types (word-order, agreement) activating as production engines ship. The long-term Thinking-OS vision is platform-wide error-type-aware repair — see `doc/languagebee/LANGUAGE_BEE_GAME_CORE_PRD.md §10.1–10.2`.

> **Reusable pattern — Mistake-Repair Loop (cross-module).** The LanguageBee mistake model is deliberately built to be **module-agnostic** so other modules (Logic Detectives, Tower of Hanoi, Think-Feel, etc.) can adopt it where a "specific repairable error" exists. A module opts in by supplying four things; everything else is shared shape:
> 1. a module `MistakeType` set, each tagged with a `detectableFrom` engine so only deterministically-detectable types are emitted (no hollow detection);
> 2. a durable, **data-minimized** `MistakeEvent` log (offline-first: IndexedDB → SyncQueue → Cloud) — concept/skill IDs + type only, never child free text/audio;
> 3. the **anti-flood invariant** — one open event per `(item × mistakeType)`, repeats bump `failCount`, garden capped by the working-memory band;
> 4. **meaningful-only repair** — surfaced only when ≥1 open item exists, repaired in a *different format* than the one that failed, bloom earned (2 good repairs for 8+, 1 for 3–7).
>
> Reference implementation: `apps/web/src/components/game/languagebee/{types/mistakes.ts, domain/mistakeRepository.ts}` + `packages/shared/src/types/languagebee.ts` (`MistakeType`, `MISTAKE_TYPE_DETECTABLE_FROM`). **Do not** duplicate the SR mastery signal — the repair log records *what* went wrong; the adaptive engine still owns *which* item is weak.

→ **Reference:** `doc/UNIFIED_SESSION_ARCHITECTURE.md`, `packages/pedagogy/src/adaptive-engine/`

---

## 9. The Question Set System

Every module organises questions into **sets of exactly 5**:

```
{moduleId}:{subSkillId}:{ageBand}:{setIndex}
e.g. think-feel:EQ_EMPATHY:5-7:2
```

**Rules:**
- 5 questions per set × 5 sets per sub-skill × age-band = 25 minimum
- Sets within a sub-skill use different themes (no repetition of scenarios)
- Completed sets tracked globally — never repeated per child
- Custom sets (teacher/parent) merge alongside system sets

→ **Reference:** `doc/QUESTION_SET_ARCHITECTURE.md`

---

## 10. The Reflection Gate

Fires when a child selects a low-quality choice (`qualityRank >= 2`):

```
Step 1 VALIDATE  →  "That's one way to see it..."
Step 2 REFRAME   →  "What happened was..." (consequence)
Step 3 INVITE    →  "What if we tried..." (curiosity)

Exit options:
  retry   → immediate retry
  micro   → 60s micro-lesson + retry
  course  → targeted course redirect (skill+subSkill, never generic)
```

→ **Reference:** `doc/REFLECTION_GATE_SPECIFICATION_V1.1.md`, `doc/THINKING_OS_DESIGN_MASTER.md §8`

---

## 11. User Roles

| Role | Access |
|------|--------|
| **Child** | Game play, session progress |
| **Parent** | Child profiles, progress dashboard, custom content (LanguageBee) |
| **Teacher** | Class view, student insights, custom question sets |
| **Admin** | Content management, compliance audit |

→ **Reference:** `doc/role.md`, `doc/PARENT_DASHBOARD_SPEC.md`, `doc/TEACHER_DASHBOARD_SPEC.md`

---

## 12. Multi-Tenant / SaaS Readiness

The platform is designed for school and family subscription tiers:
- **Family Plan:** 1-5 child profiles, parent dashboard
- **School Tier:** Class management, teacher dashboard, bulk profiles, GDPR/COPPA compliance
- **Enterprise:** White-label, custom skill configuration, API access

All storage access is tenant-scoped via `TenantConfigService`.

→ **Reference:** `doc/ARCHITECT.md §26`

---

## 13. Deployment

| Environment | Stack | Hosting |
|-------------|-------|---------|
| Production | React + Node.js + MariaDB + Firebase Auth | Hostinger VPS |
| Staging | Same stack, separate Firebase project | Hostinger |
| Local Dev | Docker Compose | Local |

→ **Reference:** `doc/DEPLOYMENT_CHECKLIST.md`, `doc/LOCAL_RUN_GUIDE.md`, `doc/VPS_MODULAR_ARCHITECTURE_AND_DEPLOYMENT.md`

---

## 14. i18n / Localisation

All user-facing text uses `LocalizedString { en, hi, es }`. All three are required for compliance.

```typescript
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
// Render: tField(field, lang)   — for question/scenario data
//         tUI('key', lang)      — for static UI labels (from module i18n.ts)
```

No inline `lang === 'hi' ? '...' : '...'` branching anywhere.

---

## 15. Key Reference Map (Full Doc Inventory)

→ See `doc/INDEX.md` for the complete navigable reference.

