# EQ & Logic — Adaptive Learning System Technical Reference

**Version:** 1.0 — April 2026  
**Scope:** Sub-skill coverage, age-band session design, reflection gates, adaptive promotion/demotion  
**Status:** Production-ready

---

## 1. Pillar & Sub-Skill Taxonomy

### 1.1 EQ Pillar — Emotional Intelligence (Think & Feel)

**10 canonical sub-skills**, all starting at `minAge: 3`:

| # | Sub-Skill ID | Friendly Name | Developmental Tier | Topics (per band) |
|---|---|---|---|---|
| 1 | `EQ_EMOTION_AWARENESS` | Emotion Awareness & Vocabulary | 1 (entry point) | Feelings recognition → emotion words → mixed emotions → nuanced vocabulary → affect labelling |
| 2 | `EQ_SELF_AWARENESS` | Self-Awareness & Identity | 2 | Gentle self-talk → confidence → comparison & self-image → identity → self-worth & values |
| 3 | `EQ_EMOTION_UNDERSTANDING` | Emotion Understanding & Cause-Effect | 2 | Basic cause-effect → mixed feelings → predicting reactions → triggers → long-term consequences |
| 4 | `EQ_SELF_REGULATION` | Self-Regulation & Impulse Control | 2 | Calm-down skills → basic self-control → frustration tolerance → trigger coping → stress regulation |
| 5 | `EQ_EMPATHY` | Empathy & Perspective-Taking | 3 | Kindness, inclusion → perspective-taking → peer/digital empathy → social inclusion → cross-cultural empathy |
| 6 | `EQ_SOCIAL_SKILLS` | Social Skills & Communication | 3 | Sharing, turn-taking → gratitude, friend dynamics → peer pressure → leadership → advocacy |
| 7 | `EQ_CONFLICT_RESOLUTION` | Conflict Resolution & Repair | 3 | Apology & repair → I-statements → peer disputes → mediation → serious repair |
| 8 | `EQ_RELATIONSHIPS` | Relationships & Boundaries | 3 | Friendship, basic boundaries → friend groups → trust, belonging → digital boundaries → consent |
| 9 | `EQ_ETHICS` | Ethics, Fairness & Values | 4 | Fairness → responsibility, honesty → integrity → digital ethics → values advocacy |
| 10 | `EQ_RESILIENCE` | Resilience & Mental Wellbeing | 4 | Mistakes & repair → growth mindset → help-seeking → identity resilience → mental health awareness |

**Prerequisite chain:**
```
EQ_EMOTION_AWARENESS (Tier 1)
  ├→ EQ_SELF_AWARENESS (Tier 2) ──→ EQ_SELF_REGULATION (Tier 2) ──→ EQ_RESILIENCE (Tier 4)
  ├→ EQ_EMOTION_UNDERSTANDING (Tier 2) ──→ EQ_EMPATHY (Tier 3) ──→ EQ_CONFLICT_RESOLUTION (Tier 3)
  └→ EQ_SOCIAL_SKILLS (Tier 3) ──→ EQ_RELATIONSHIPS (Tier 3) ──→ EQ_ETHICS (Tier 4)
```

### 1.2 LOGIC Pillar — Logical Reasoning (Logic Detectives)

**17 canonical sub-skills**:

| # | Sub-Skill ID | Friendly Name | Min Age |
|---|---|---|---|
| 1 | `LOGIC_SORTING` | Sorting & Grouping | 3 |
| 2 | `LOGIC_PATTERNS` | Pattern Recognition | 3 |
| 3 | `LOGIC_COMPARING` | Comparing & Contrasting | 3 |
| 4 | `LOGIC_SEQUENCING` | Sequencing & Ordering | 3 |
| 5 | `LOGIC_CAUSE_EFFECT` | Cause & Effect | 3 |
| 6 | `LOGIC_CLASSIFICATION` | Classification & Categorisation | 5 |
| 7 | `LOGIC_CONDITIONAL` | Conditional Reasoning (if-then) | 5 |
| 8 | `LOGIC_PROBLEM_SOLVING` | Problem Solving | 5 |
| 9 | `LOGIC_PERSPECTIVE_SHIFT` | Perspective Shifting | 7 |
| 10 | `LOGIC_HYPOTHESIS` | Hypothesis Testing | 7 |
| 11 | `LOGIC_SYSTEMS` | Systems Thinking | 8 |
| 12 | `LOGIC_DEDUCTIVE` | Deductive Reasoning | 8 |
| 13 | `LOGIC_INDUCTIVE` | Inductive Reasoning | 8 |
| 14 | `LOGIC_CRITICAL` | Critical Thinking | 10 |
| 15 | `LOGIC_STRATEGIC` | Strategic Thinking | 10 |
| 16 | `LOGIC_METACOGNITION` | Metacognition | 11 |
| 17 | `LOGIC_FORMAL` | Formal Logic | 14 |

### 1.3 Coverage Numbers

| Pillar | Sub-skills | Age Bands | Qs per set | Sets per combo | Total Questions |
|--------|-----------|-----------|-----------|----------------|----------------|
| EQ | 10 | 5 (all from age 3) | 5 | 1 | **250** |
| LOGIC | 17 | varies (age-gated) | 5 | 1 | ~305 (target) |

---

## 2. Age Bands & Session Configuration

### 2.1 Age Band Definitions

| Band | Age Range | Piaget Stage | Cognitive Style |
|------|-----------|--------------|-----------------|
| `3-5` | 3–4 years | Pre-operational | Concrete, visible, one-step |
| `5-7` | 5–7 years | Early concrete | Story-based, simple cause-effect |
| `8-10` | 8–10 years | Concrete operational | Multi-step, social scenarios |
| `11-13` | 11–13 years | Early formal | Peer framing, no moralising |
| `14-17` | 14–17 years | Formal operational | Insight-first, abstract |

### 2.2 Session Length Per Band

| Band | Max Questions | Session Time | Rationale |
|------|-------------|--------------|-----------|
| `3-5` | **3** | 5–8 min | Short attention span, max 3 choices per question |
| `5-7` | **4** | 8–10 min | Max 4 choices per question |
| `8-10` | **5** | 10–12 min | 4 choices, text-card UI |
| `11-13` | **6** | 12–15 min | 5 choices, clean-card UI |
| `14-17` | **6** | 12–15 min | 5 choices, analytics view |

### 2.3 Age-Band Content Constraints

| Constraint | `3-5` | `5-7` | `8-10` | `11-13` | `14-17` |
|-----------|-------|-------|--------|---------|---------|
| Max choices | 3 | 4 | 4 | 5 | 5 |
| `online` context | ❌ blocked | ❌ blocked | ✅ | ✅ | ✅ |
| `self` proximity | ❌ blocked | ✅ | ✅ | ✅ | ✅ |
| TTS auto-play | ✅ mandatory | ✅ mandatory | ❌ | ❌ | ❌ |
| Character style | Animal mascots | Named characters | Human characters | Minimal/peer | None/insight |
| Reflection type | Interactive (tap) | Interactive (tap) | Text-based | Text-based | Text-based |

---

## 3. Question Set Selection & Session Flow

### 3.1 Set Structure

Each **question set** contains exactly **5 questions** sharing:
- One sub-skill (e.g., `EQ_EMPATHY`)
- One age band (e.g., `8-10`)
- One difficulty level (derived from band: `3-5`→easy, `5-7`→easy, `8-10`→medium, `11-13`→hard, `14-17`→expert)
- One theme and cognitive objective
- 5 unique topic-varied scenarios (no two questions have the same scenario text)

**Set ID format:** `{moduleId}:{subSkillId}:{ageBand}:{setIndex}`  
Example: `think-feel:EQ_EMPATHY:8-10:0`

### 3.2 How a Set Is Chosen

```
1. Resolve child's age → age band (e.g., age 9 → '8-10')
2. Filter sets: band matches AND sub-skill minAge ≤ child age
3. Exclude all completed (mastered) sets
4. From eligible sets, pick the one with lowest setIndex (scaffolded progression)
5. Assign to child → set becomes "active"
```

### 3.3 Session Sequencing (6 Rules)

Within a session, questions are not served randomly — they follow 6 strict rules:

| Rule | Name | What It Does |
|------|------|-------------|
| **1** | Context rotation | Never repeat the same social context (playground/classroom/home/new-place/online) back-to-back |
| **2** | Perspective rotation | All 4 perspectives (actor/observer/recipient/bystander) appear in a 6-question session |
| **3** | Regulation gating | Questions requiring high emotional regulation (`regulationRequired: 3`) are blocked when `childRegulationScore < 3`. `self` proximity also blocked when score is low. |
| **4** | Sub-skill exclusion window | The last 2 sub-skills served are excluded from the next pick (forces breadth) |
| **5** | Slot constraints | Slot 0 = always mindfulness track. Slot 1 = always stranger proximity. Slots 2+ = adaptive. |
| **6** | Track alternation | EQ and LOGICAL tracks alternate — never two consecutive same-track questions. Mindfulness is neutral. |

### 3.4 Question Randomization

Questions within the eligible pool are **shuffled using a seeded pseudo-random algorithm** (LCG: Linear Congruential Generator):

- **Same session** = same seed → deterministic order (child sees consistent sequence if they restart mid-session)
- **Different session** = different seed → different order (fresh experience each time)
- The shuffle respects all 6 sequencing rules — shuffle first, then filter for eligibility

```
seed = profileId + sessionStartTimestamp
shuffled = seededShuffle(eligiblePool, seed + slotIndex)
nextQuestion = first(shuffled.filter(isEligibleForSlot))
```

---

## 4. Session Continuity & Non-Repetition

### 4.1 Resume on Restart

When a child closes and reopens the app:

```
1. Load EQSessionProgress from storage (keyed by profileId)
2. If activeSetId exists AND unanswered questions remain → RESUME
   - Session state (questionsServed, lastContext, etc.) is preserved
   - Child continues from where they left off
3. If activeSetId exists BUT all questions answered → MARK MASTERED
   - Set moves to completedSetIds
   - activeSetId cleared → ready for next assignment
4. If no activeSetId → ASSIGN NEXT SET (see §3.2)
```

### 4.2 Non-Repetition Guarantees

| Level | Guarantee | Mechanism |
|-------|-----------|-----------|
| **Within session** | No question ID appears twice | `completedIds` set passed to `pickNextQuestion` |
| **Within set** | All 5 questions served before set is mastered | `answeredQuestionIds` tracked per set |
| **Across sets** | Completed set is NEVER re-assigned | `completedSetIds` array; `assignSet()` rejects if included |
| **Across sessions** | Global `answeredQuestionIds` persists | Serialized to storage; survives app restart |

### 4.3 Persistence Format

```typescript
interface EQSessionProgress {
  profileId: string;
  activeSetId: string | null;           // currently assigned set
  completedSetIds: string[];            // mastered sets — NEVER re-assigned
  answeredQuestionIds: string[];        // global non-repetition
  sessionState: SessionSequenceState;   // current slot, last context, etc.
  ageBand: AgeBand;                     // current band
  lastActivityAt: number;               // epoch ms
  sessionSeed: number;                  // for deterministic shuffle
}
```

Stored at key: `eq_session_progress_{profileId}`  
Format: JSON string (survives round-trip, validated on deserialize)

---

## 5. Reflection Gates

### 5.1 When Does the Gate Fire?

The reflection gate fires **when a child selects a choice with `qualityRank ≥ 2`** (on a 0–3 scale where 0 = most empathic/helpful).

| qualityRank | Meaning | Gate Fires? |
|------------|---------|-------------|
| 0 | Most empathic/helpful choice | ❌ No |
| 1 | Good but not optimal | ❌ No |
| 2 | Suboptimal — missed key empathy/logic | ✅ Yes |
| 3 | Least empathic/helpful | ✅ Yes |

### 5.2 Gate Language Formula (3 Steps — Never Skip)

Every reflection follows exactly 3 steps:

| Step | Purpose | Example (8-10 band) |
|------|---------|---------------------|
| **1. VALIDATE** | Honour the choice — no judgment | "Maya sees you took action." |
| **2. REFRAME** | Consequence framing — what happened | "This choice led to your friend feeling left out." |
| **3. INVITE** | Curiosity hook — open a new path | "What is another way that includes them?" |

### 5.3 Gate Tone by Age Band

| Band | Character | Tone Style | Example VALIDATE |
|------|-----------|------------|-----------------|
| `3-5` | Benny Bear | Animal curiosity | "Benny Bear sees what you tried." |
| `5-7` | Luna Owl | Character story | "Luna Owl noticed your choice." |
| `8-10` | Maya | Human consequence | "Maya sees you took action." |
| `11-13` | None | Peer framing | "You made a decision in a tricky moment." |
| `14-17` | None | Insight-first | "You acted on a clear intention." |

### 5.4 Gate Exits (Available Actions After Reflection)

| Band | Available Exits | Rationale |
|------|----------------|-----------|
| `3-5` | `retry` only | Young children need simplicity — one action |
| `5-7` | `retry`, `micro` | Add micro-lesson option (60-second teaching moment) |
| `8-10` | `retry`, `micro`, `course` | Full options including targeted course redirect |
| `11-13` | `retry`, `micro`, `course` | Full options |
| `14-17` | `retry`, `micro`, `course` | Full options |

**Exit definitions:**
- **`retry`** — Immediately retry the same question with a fresh perspective
- **`micro`** — 60-second micro-lesson on the specific sub-skill, then retry
- **`course`** — Redirect to a targeted learning course (specifies `skill` + `subSkill`)

### 5.5 Interactive Reflection (Under-7 Rule)

Per MODULE_BIBLE §6: **ages 3-5 and 5-7 MUST have interactive (tap/choose) reflection**. Passive animation-only reflection is FORBIDDEN for these bands.

| Band | `isInteractive` | UI Requirement |
|------|-----------------|---------------|
| `3-5` | `true` | Child taps/chooses during reflection |
| `5-7` | `true` | Child taps/chooses during reflection |
| `8-10` | `false` | Text-based reflection is sufficient |
| `11-13` | `false` | Text-based |
| `14-17` | `false` | Text-based |

---

## 6. Adaptive Age-Band Promotion & Demotion

### 6.1 Overview

The system dynamically adjusts the difficulty band based on the child's performance pattern. This is NOT based on a single answer — it requires a consistent trend across a session.

```
┌─────────────────────────────────────────────────┐
│  Child consistently excelling (rank 0)          │
│  ──→ PROMOTE to next band (harder content)      │
│                                                 │
│  Child consistently struggling (rank 2-3)       │
│  ──→ DEMOTE to previous band (easier content)   │
│                                                 │
│  Mixed performance                              │
│  ──→ STAY in current band                       │
└─────────────────────────────────────────────────┘
```

### 6.2 Promotion Rules

| Condition | Action |
|-----------|--------|
| **≥ 80% of session answers are `qualityRank: 0`** | Promote to next band |
| Current band is `14-17` (highest) | Cannot promote — stay at `14-17` |
| Promotion triggered | New session seed generated, new band's question pool used |

**Promotion path:** `3-5` → `5-7` → `8-10` → `11-13` → `14-17`

### 6.3 Demotion Rules

| Condition | Action |
|-----------|--------|
| **≥ 60% of session answers are `qualityRank: 2` or `3`** | Demote to previous band |
| Current band is `3-5` (lowest) | Cannot demote — stay at `3-5`, reflection gates handle support |
| Demotion triggered | New session seed generated, easier band's question pool used |

**Demotion path:** `14-17` → `11-13` → `8-10` → `5-7` → `3-5`

### 6.4 Threshold Summary

| Metric | Threshold | Direction |
|--------|-----------|-----------|
| % of answers at rank 0 | ≥ 80% | **Promote** ↑ |
| % of answers at rank ≥ 2 | ≥ 60% | **Demote** ↓ |
| Mixed results | — | **Stay** ↔ |

### 6.5 What Happens After Band Change

| Aspect | Behaviour |
|--------|-----------|
| Active set | Cleared — new set assigned from new band |
| Completed sets | Preserved — sets from old band remain "mastered" |
| Session state | Reset to `INITIAL_SESSION_STATE` |
| Session seed | Regenerated — new random order in new band |
| Reflection gate | Adapts automatically (tone, exits, interactivity change per band) |
| Max questions | Changes to new band's limit (e.g., 3→4 on promote from 3-5→5-7) |
| Max choices | Changes per band (e.g., 3→4 on promote from 3-5→5-7) |
| TTS auto-play | Enabled/disabled per band rules |

### 6.6 Safety Rails

- **Never promote beyond the child's actual age band.** A 4-year-old excelling at `3-5` can be promoted to `5-7` content but NEVER to `8-10` (the content would be developmentally inappropriate).
- **Demotion is not punishment.** The child never sees "you are being moved down." The UI simply serves age-appropriate content.
- **Growth identity language.** After promotion: "You ARE a careful thinker" (identity). Never: "You EARNED a promotion" (reward).
- **At least one full session before re-evaluation.** Band changes only happen at session boundaries, never mid-session.

---

## 7. System Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                       SESSION START                              │
├──────────────────────────────────────────────────────────────────┤
│  1. Load EQSessionProgress from storage                          │
│  2. resolveAgeBand(childAge) → ageBand                           │
│  3. resumeOrStartSession(progress, setQuestionIds)               │
│     ├─ Has active set with remaining Qs? → RESUME                │
│     ├─ Active set complete? → Mark mastered → ASSIGN NEXT        │
│     └─ No active set? → ASSIGN NEXT                             │
├──────────────────────────────────────────────────────────────────┤
│                       QUESTION LOOP                              │
│  for slot = 0 to SESSION_MAX_QUESTIONS[ageBand] - 1:             │
│    ┌────────────────────────────────────────────────┐            │
│    │ pickNextQuestion(pool, state, band, answered)  │            │
│    │   → seededShuffle(pool, seed + slot)           │            │
│    │   → filter: 6 rules + age-band gates           │            │
│    │   → return first eligible                      │            │
│    └────────────────────────────────────────────────┘            │
│    Child selects a choice (qualityRank 0-3)                      │
│    ┌────────────────────────────────────────────────┐            │
│    │ if qualityRank >= 2:                           │            │
│    │   evaluateReflectionGate(input)                │            │
│    │   → shouldFire: true                           │            │
│    │   → show VALIDATE → REFRAME → INVITE           │            │
│    │   → offer exits: retry / micro / course         │            │
│    └────────────────────────────────────────────────┘            │
│    advanceSequenceState(state, question)                         │
│    recordAnswer(progress, question, newState)                    │
├──────────────────────────────────────────────────────────────────┤
│                       SESSION END                                │
│  Evaluate session performance:                                   │
│    ├─ ≥80% rank 0 → shouldPromote → nextBand()                  │
│    ├─ ≥60% rank 2+ → shouldDemote → prevBand()                  │
│    └─ Mixed → stay in current band                              │
│  If set complete → mark mastered, clear activeSetId              │
│  Persist progress to storage                                     │
└──────────────────────────────────────────────────────────────────┘
```

---

## 8. File Map

| File | Purpose |
|------|---------|
| `types/dimensions.ts` | `EQQuestionDimensions`, `AgeBand`, `EQ_SUB_SKILLS` (10 canonical IDs) |
| `engine/sessionRules.ts` | 6 sequencing rules, `pickNextQuestion`, `SESSION_MAX_QUESTIONS` |
| `engine/reflectionGate.ts` | Gate evaluation, 3-step language, exits by band |
| `engine/gamificationConfig.ts` | `GAMIFICATION_CONFIG` per band (TTS, choices, styles) |
| `engine/sessionContinuity.ts` | `EQSessionProgress`, resume/assign/record/mastery/serialize |
| `data/eqDimensionedQuestions.ts` | 250 questions (10 × 5 × 5), topic-varied per curriculum |
| `data/sets/index.ts` | 50 set definitions, `EQ_SUBSKILL_MIN_AGE` (all = 3) |

---

## 9. Key Invariants (Never Violate)

1. **`qualityRank`, never `isCorrect`** — choices are ranked 0–3, not true/false
2. **No scores, badges, XP, or leaderboards** — `showScores: false` everywhere
3. **No banned words** in any feedback: "wrong", "incorrect", "failed", "game over"
4. **Completed sets NEVER repeat** — `completedSetIds` is append-only
5. **Questions NEVER repeat within a session** — `completedIds` set enforced
6. **Under-7 reflection must be interactive** — passive-only is forbidden
7. **TTS auto-play mandatory for 3-5 and 5-7** — no opt-in
8. **Max 3 choices for 3-5, max 4 for 5-7** — AGE_COGNITIVE_PROFILES hard limit
9. **Online context blocked for ages < 8** — `isOnlineAllowedForBand()`
10. **Self proximity blocked for ages 3-5** — `isSelfProximityAllowedForBand()`

