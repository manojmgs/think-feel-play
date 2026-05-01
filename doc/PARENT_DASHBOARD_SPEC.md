# 📊 PARENT DASHBOARD SPECIFICATION

**Version:** 2.0 | **Updated:** April 2026 | **Layer 5 — Doc #12**  
**Status:** Complete — binding for all parent-facing UI and API development

> Design principle: The dashboard is a **parent's window into their child's mind** — framed as wonder and discovery, never as scoring, ranking, or judgment. Parents see growth, not grades.

---

## Table of Contents

1. [3-Layer Layout](#1-3-layer-layout)
2. [Module Dashboard Card Spec](#2-module-dashboard-card-spec)
3. [API Endpoint Registry](#3-api-endpoint-registry)
4. [Band Journey Language Guide](#4-band-journey-language-guide)
5. [Wow Moment Trigger Table](#5-wow-moment-trigger-table)
6. [Suggestion Engine Rules](#6-suggestion-engine-rules)
7. [Data Models](#7-data-models)
8. [Conversation Starter Widget](#8-conversation-starter-widget)

---

## 1. 3-Layer Layout

The parent dashboard is organized into three temporal layers, each answering a different parent question:

| Layer | Parent Question | Time Scope | Primary Components |
|-------|----------------|------------|--------------------|
| **Today** | "What did my child do just now?" | Last session | Session Summary Card per module played |
| **This Week** | "How is my child growing overall?" | Last 7 days | 6 Pillar Cards (LOGIC, EQ, CREATIVITY, EXEC + premium slots) |
| **Long-Term** | "Where are they headed?" | Last 4 weeks | Quality Trend Sparklines, Milestone Timeline |

### 1.1 Today Layer

Shown immediately when parent opens dashboard. For each module played in the last session:

- **Module name + icon**
- **What they practised:** Sub-skills covered (e.g., "Empathy · Conflict Resolution")
- **How they engaged:** Effort description (NOT score) — "Stayed with every challenge" / "Explored 3 new ideas"
- **A reflection moment:** One insight from the session (e.g., "Chose to involve a friend rather than solving alone")
- **Wow Moment badge** (if triggered) — see §5

### 1.2 This Week Layer

One card per active module. Six cards total — EQ, LOGIC, CREATIVITY, EXEC are free tier; FIN/LIFE/TECH/CIVIC are premium (shown as locked with preview copy).

**Each card contains:**
- Module icon + pillar label
- Sub-skill coverage bar (e.g., "4 of 10 EQ skills practised this week")
- Teaching band description (e.g., "Exploring emotional intelligence through peer situations") — NEVER the raw band string
- Last played timestamp
- Wow Moment indicator (if applicable)
- "See Full Report" → opens module detail view

### 1.3 Long-Term Layer

- **4-week quality trend:** Line chart per module — Y-axis is "thoughtfulness" not score (framed as narrative: "Brilliant → Thoughtful → Learning → Exploring")
- **Milestone timeline:** Key moments — first module completed, first quest finished, first self-regulation moment
- **Growth narrative card:** Auto-generated 2-sentence summary: "This week [name] deepened their empathy skills and started connecting emotions to actions. Each session shows more thoughtful choices."

---

## 2. Module Dashboard Card Spec

### 2.1 Think-Feel (EQ)

| Field | Content |
|-------|---------|
| Title | 💜 Emotional Intelligence |
| Color | `#9333EA` (purple) |
| Data source | `GET /api/v1/dashboard/:profileId/eq` |
| Sub-skill coverage | 10 EQ skills — which were practised this week |
| Quality trend | 4-week avgQualityRank sparkline (labelled "thoughtfulness", not rank) |
| Reflection moments | Count of constructive gate exits this week |
| Band journey | Human-readable description (see §4) — never raw band string |
| Wow moments | `new_subskill`, `quality_leap`, `promoted`, `streak` (see §5) |
| Conversation starter | Rule-based (free) or AI-generated (premium) — see §8 |

### 2.2 Creative Lab

| Field | Content |
|-------|---------|
| Title | 💡 Creative Thinking |
| Color | `#F59E0B` (amber) |
| Data source | `GET /api/v1/dashboard/:profileId/creativity` |
| Sub-skill coverage | 6 CREATE skills — which were practised this week |
| Fluency trend | 4-week avg ideas-per-prompt sparkline |
| Scaffold usage | Ages 3-7: how often scaffold was needed (shown as "used the hints" not negatively) |
| Band journey | Human-readable (see §4) |
| Wow moments | `new_subskill`, `fluency_leap`, `first_reframe`, `promoted`, `streak` |
| Conversation starter | "Ask your child to give you 5 uses for a sock right now" |

### 2.3 Focus Arena

| Field | Content |
|-------|---------|
| Title | 🎯 Focus & Finishing |
| Color | `#10B981` (emerald) |
| Data source | `GET /api/v1/dashboard/:profileId/exec` |
| Sub-skill coverage | 8 EXEC skills — which were practised this week |
| Completion trend | 4-week avg completionRate sparkline |
| Focus duration | Longest sustained focus session this month |
| Time estimate accuracy | Ages 8+: estimate vs. actual comparison (framed as "how well they know their own pace") |
| Band journey | Human-readable (see §4) |
| Wow moments | `new_subskill`, `first_ontime_finish`, `attention_record`, `promoted`, `streak` |
| Conversation starter | "Next time they start a task, ask them: 'How long do you think this will take?'" |

### 2.4 Quest Builder

| Field | Content |
|-------|---------|
| Title | 🗺️ Multi-Skill Adventures |
| Color | `#6366F1` (indigo) |
| Data source | `GET /api/v1/dashboard/:profileId/quests` |
| Quests completed | Count of fully completed quests this month |
| Pillars covered | Which of EQ / LOGIC / CREATIVITY / EXEC appeared this month |
| Phase completion trend | 4-week avg phaseCompletionRate |
| Cross-pillar moments | Sessions where child switched thinking styles mid-quest |
| Band journey | Human-readable quest tier description (see §4) |
| Wow moments | `first_quest_complete`, `all_pillars_touched`, `multi_phase_streak`, `promoted` |
| Conversation starter | "Ask what the hardest part of their quest was — and what skill they used to get through it" |

### 2.5 Logic Detectives

| Field | Content |
|-------|---------|
| Title | 🔍 Logical Thinking |
| Color | `#3B82F6` (blue) |
| Data source | `GET /api/v1/dashboard/:profileId/logic` *(planned)* |
| Sub-skill coverage | 18 LOGIC skills |
| Quality trend | 4-week sparkline |
| Reflection moments | Count |
| Band journey | Human-readable |
| Wow moments | `new_subskill`, `deduction_chain`, `promoted`, `streak` |

### 2.6 Clock Master / Time Quest

| Field | Content |
|-------|---------|
| Title | 🕐 Time Thinking |
| Color | `#0891B2` (cyan) |
| Data source | `GET /api/v1/dashboard/:profileId/time` *(planned)* |
| World coverage | Which time worlds completed |
| Accuracy trend | 4-week time-reading accuracy |
| Wow moments | `new_world`, `accuracy_record`, `promoted` |

---

## 3. API Endpoint Registry

| Endpoint | Response Type | Update Frequency | Service Class |
|----------|--------------|-----------------|---------------|
| `GET /api/v1/dashboard/:profileId/eq` | `EQDashboardSummary` | After every Think-Feel session | `EQDashboardService` ✅ |
| `GET /api/v1/dashboard/:profileId/creativity` | `CreativityDashboardSummary` | After every Creative Lab session | `CreativityDashboardService` *(planned)* |
| `GET /api/v1/dashboard/:profileId/exec` | `ExecDashboardSummary` | After every Focus Arena session | `ExecDashboardService` *(planned)* |
| `GET /api/v1/dashboard/:profileId/quests` | `QuestDashboardSummary` | After every Quest Builder session | `QuestDashboardService` *(planned)* |
| `GET /api/v1/dashboard/:profileId/logic` | `LogicDashboardSummary` | After every Logic Detectives session | *(planned)* |
| `GET /api/v1/dashboard/:profileId/time` | `TimeDashboardSummary` | After every Clock Master session | *(planned)* |

All endpoints share:
- Query param: `?days=7` (default 7, max 30)
- Auth: parent JWT required; `req.user.uid` must own `profileId`
- Response always includes `period: { from: number, to: number }` epoch ms

---

## 4. Band Journey Language Guide

The raw teaching band string (e.g., `'8-10'`) is **NEVER shown to parents**. The dashboard translates band actions into affirming growth narratives.

### Per-Module Band Language

#### Think-Feel (EQ)

| Band | Description Shown |
|------|------------------|
| `3-5` | "Exploring the language of feelings" |
| `5-7` | "Connecting feelings to moments and actions" |
| `8-10` | "Understanding others' emotions in social situations" |
| `11-13` | "Reasoning through complex emotional dilemmas" |
| `14-17` | "Navigating advanced empathy and ethical questions" |

| Action | Parent Message |
|--------|---------------|
| Promote | "Their emotional thinking is ready for deeper, more complex situations!" |
| Demote | "Sofia is deepening her emotional foundations with perfectly pitched scenarios" |

#### Creative Lab

| Action | Parent Message |
|--------|---------------|
| Promote | "Their imagination is expanding — ready for more complex creative challenges!" |
| Demote | "Building deeper creative foundations so every future idea grows stronger" |

#### Focus Arena

| Action | Parent Message |
|--------|---------------|
| Promote | "Their 'finishing power' is growing — ready for more complex challenges!" |
| Demote | "Strengthening the follow-through foundations that make everything else possible" |

#### Quest Builder

| Action | Parent Message |
|--------|---------------|
| Promote | "Ready for bigger, more complex adventures with more twists and turns!" |
| Demote | "Mastering each quest step carefully so the next challenge is even better" |

### General Rules

- **DO**: Use warmth, wonder, growth language
- **DO**: Name the SKILL evolving ("emotional thinking", "creative muscle", "follow-through")
- **NEVER**: Use "level", "band", "age", "demoted", "failed", "scored", "ranked"
- **NEVER**: Compare to other children or averages

---

## 5. Wow Moment Trigger Table

Wow moments are parent-facing highlight cards that surface organically — not on every session.

| Trigger ID | Module | Condition | Display Copy |
|-----------|--------|-----------|-------------|
| `new_subskill` | Think-Feel | First set of a new EQ sub-skill completed | "✨ [Name] explored a brand-new area of emotional thinking today — [sub-skill label]" |
| `quality_leap` | Think-Feel | avgQualityRank improved ≥0.8 vs. previous 3 sessions | "💡 The choices are getting genuinely more thoughtful — you can see it session to session" |
| `eq_streak` | Think-Feel | 3 consecutive constructive reflection exits | "⭐ Three sessions in a row of choosing to grow — that's character building in real time" |
| `new_subskill` | Creative Lab | First set of a new CREATE sub-skill | "🌱 [Name] just tried a completely new type of creative thinking today" |
| `fluency_leap` | Creative Lab | Avg ideas-per-prompt improved ≥40% vs. previous 3 | "💥 The ideas are really flowing — the creative muscle is visibly growing" |
| `first_reframe` | Creative Lab | First `CREATE_REFRAMING` set completed | "🔄 They just saw a problem from both sides. Empathy AND creativity in action" |
| `creative_streak` | Creative Lab | 3 consecutive sessions exceeding `minIdeas` | "✨ Three times in a row they went beyond what was asked — intrinsic motivation at work" |
| `first_ontime_finish` | Focus Arena | First challenge completed within `timeBoxMs` × 1.0 | "🕐 They finished right on time. Real time awareness is developing" |
| `attention_record` | Focus Arena | Longest sustained focus session this month | "🔥 [Name] stayed focused for [X] minutes straight — a personal best this month!" |
| `exec_streak` | Focus Arena | 3 consecutive sessions with completionRate ≥ 0.9 | "💪 Three sessions in a row where they finished everything they started" |
| `first_quest_complete` | Quest Builder | First quest fully completed (all phases) | "🗺️ They just finished their very first multi-step quest — start to finish!" |
| `all_pillars_touched` | Quest Builder | Quest covered all 4 pillars | "🧠 In one quest they used emotional, logical, creative AND planning skills. That's full-brain thinking" |
| `multi_phase_streak` | Quest Builder | 3 consecutive quests with phaseCompletion ≥ 0.8 | "💪 Three quests completed cover to cover — the persistence muscle is strong" |
| `promoted` | All modules | Band promotion triggered | Module-specific message (see §4) |

**Display rules:**
- Maximum 2 wow moments shown per dashboard visit (show most recent)
- Wow moments expire after 72h (don't accumulate indefinitely)
- Each trigger has a 7-day cooldown (same trigger won't repeat in a week)
- Wow moments are parent-only — NEVER shown to the child

---

## 6. Suggestion Engine Rules

The suggestion engine provides **actionable next steps** for the parent — framed as opportunities, not deficiencies.

### Rule Types

| Rule Type | Trigger | Example Suggestion |
|-----------|---------|-------------------|
| `next_challenge` | Sub-skill practised 3+ sessions at high quality | "They've mastered basic empathy scenarios — the next level brings peer pressure situations" |
| `remedial` | Sub-skill with avgQualityRank > 2.0 for 3+ sessions | "Conflict resolution seems challenging right now — try the 'Fix It Together' activity in real life (see below)" |
| `real_world_activity` | Session completed with any result | Module-specific real-world bridge activity (see §6.1) |
| `conversation_starter` | Last session had ≥ 1 reflection moment | Personalised prompt based on what the child reflected on (see §8) |

### 6.1 Real-World Bridge Activities (Free Tier)

| Module | Activity |
|--------|---------|
| Think-Feel | **Feelings Forecast:** At bedtime, ask "What feelings visited you today? Were any of them surprising?" |
| Creative Lab | **5-Ideas Challenge:** "Give me 5 completely different uses for this [random object]" — no judging, just naming |
| Focus Arena | **Smallest Step:** Before a task your child resists, ask "What's the ONE tiny thing you could do right now?" |
| Quest Builder | **Real Quest:** "Let's plan something together — we have 2 hours and we want to [goal]. What do we do first?" |
| Logic Detectives | **Spot the Pattern:** "Look at the tiles in this room — what rule describes the pattern?" |

---

## 7. Data Models

```typescript
// ── Shared types ──────────────────────────────────────────────────────────────

export interface SubskillCoverageItem {
  subSkillId: string;
  subSkillLabel: string;            // e.g., "Empathy"
  practicedThisPeriod: boolean;
  lastPracticedAt: number | null;   // epoch ms
  avgQualityRank: number;           // 0.0-3.0 (internal use only — never show raw number)
}

export interface QualityTrendPoint {
  weekLabel: string;                // e.g., "Apr 22"
  avgQualityRank: number;           // 0.0-3.0
}

export interface ReflectionSummary {
  count: number;                    // Total gate firings
  constructiveExits: number;        // 'micro' | 'course' exits
  lastAt: number | null;            // epoch ms
}

export interface BandJourneyEntry {
  /** Human-readable description — NEVER raw band string */
  teachingBandDescription: string;
  promotions: Array<{ at: number; message: string }>;
  demotions: Array<{ at: number; message: string }>;
}

export type WowMomentType =
  | 'new_subskill' | 'quality_leap' | 'eq_streak'
  | 'fluency_leap' | 'first_reframe' | 'creative_streak'
  | 'first_ontime_finish' | 'attention_record' | 'exec_streak'
  | 'first_quest_complete' | 'all_pillars_touched' | 'multi_phase_streak'
  | 'promoted';

export interface WowMoment {
  type: WowMomentType;
  message: string;          // Parent-facing, positive, affirming
  triggeredAt: number;      // epoch ms
  expiresAt: number;        // triggeredAt + 72h
}

// ── Module-specific summary types ────────────────────────────────────────────

export interface EQDashboardSummary {
  profileId: string;
  period: { from: number; to: number };
  subskillCoverage: SubskillCoverageItem[];
  qualityTrend: QualityTrendPoint[];
  reflectionMoments: ReflectionSummary;
  bandJourney: BandJourneyEntry;
  wowMoments: WowMoment[];
}

export interface CreativityDashboardSummary {
  profileId: string;
  period: { from: number; to: number };
  subskillCoverage: SubskillCoverageItem[];      // 6 CREATE sub-skills
  ideaFluencyTrend: QualityTrendPoint[];         // avg fluencyScore per week
  scaffoldUsageRate: number | null;              // null if child is 8+
  reflectionMoments: ReflectionSummary;
  bandJourney: BandJourneyEntry;
  wowMoments: WowMoment[];
}

export interface ExecDashboardSummary {
  profileId: string;
  period: { from: number; to: number };
  subskillCoverage: SubskillCoverageItem[];          // 8 EXEC sub-skills
  completionRateTrend: QualityTrendPoint[];
  focusDurationTrend: Array<{ weekLabel: string; avgFocusMinutes: number }>;
  timeEstimateAccuracyTrend: Array<{ weekLabel: string; accuracyRatio: number }> | null;
  reflectionMoments: ReflectionSummary;
  bandJourney: BandJourneyEntry;
  wowMoments: WowMoment[];
}

export interface QuestDashboardSummary {
  profileId: string;
  period: { from: number; to: number };
  questsCompleted: number;
  pillarsCovered: Array<'EQ' | 'LOGIC' | 'CREATIVITY' | 'EXEC'>;
  phaseCompletionTrend: QualityTrendPoint[];
  crossPillarMoments: Array<{
    questTitle: string;
    pillarsUsed: string[];
    at: number;
  }>;
  bandJourney: BandJourneyEntry;
  wowMoments: WowMoment[];
}

// ── Union type for all module summaries ───────────────────────────────────────

export type ModuleDashboardSummary =
  | EQDashboardSummary
  | CreativityDashboardSummary
  | ExecDashboardSummary
  | QuestDashboardSummary;
```

---

## 8. Conversation Starter Widget

The most powerful parent tool in the dashboard — personalised talking points that bridge the digital learning to real family conversation.

### 8.1 Rule-Based (Free Tier)

Triggers after every session that had ≥1 reflection moment. Prompt is chosen from a static library filtered by:
- Module played
- Sub-skill practised
- Child's age band

**Example prompt library (per module):**

| Module | Sub-skill | Age Band | Prompt |
|--------|-----------|---------|--------|
| Think-Feel | EQ_EMPATHY | 5-7 | "What do you think makes a friend feel really seen and understood?" |
| Think-Feel | EQ_SELF_REGULATION | 8-10 | "What's one thing you do that helps you calm down when you're upset?" |
| Think-Feel | EQ_CONFLICT_RESOLUTION | 11-13 | "If you and a friend disagree about something, what's one way to find the middle?" |
| Creative Lab | CREATE_DIVERGENT | 3-5 | "Right now — how many different ways can we use this [cup]? You go first!" |
| Creative Lab | CREATE_REFRAMING | 8-10 | "Tell me about a time something went wrong. What good thing came out of it?" |
| Focus Arena | EXEC_INITIATION | 5-7 | "Tomorrow morning — what's the very first tiny thing you'll do to get started on your homework?" |
| Focus Arena | EXEC_PLANNING | 8-10 | "If you had to plan our Saturday — what order would you put things, and why?" |
| Quest Builder | any | 8-10 | "In your quest, which part needed the most different kind of thinking?" |

### 8.2 AI-Generated (Premium Tier)

When Premium is active, the conversation starter is generated by the AI port (`IAIPort`) using:

```typescript
interface SuggestionInput {
  profileId: string;
  modulePlayed: string;
  subSkillsPractised: string[];  // ['EQ_EMPATHY', 'EQ_CONFLICT_RESOLUTION']
  reflectionMoments: ReflectionSummary;
  childAge: number;
  sessionDate: number;  // epoch ms
  childName: string;
  parentLanguage: SupportedLanguage;
}
```

**Output:** One personalised, contextual conversation prompt — personalised by name, specific to what happened in THIS session, with a suggested follow-up if the child says "I don't know."

**Example AI output:**
> "Ask [Name]: 'In the story today, why do you think Mia felt left out even though everyone was being nice?' If they say 'I don't know', try: 'When have YOU felt left out even when people were being nice?'"

**Privacy note:** AI generation uses anonymised session metadata only — never personal identifiers or raw session content. Compliant with COPPA/GDPR (§CHILD_SAFETY_POLICY).
