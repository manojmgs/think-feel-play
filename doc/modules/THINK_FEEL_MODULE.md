# Think-Feel (EQ) Module Architecture
**Module ID:** `think-feel`  
**Status:** Active — Production  
**Last Updated:** April 2026

---

## 1. Purpose & Pedagogical Role

Think-Feel is the **Emotional Intelligence (EQ) pillar** of the Thinking OS. It develops a child's capacity to understand feelings, perspective-take, and navigate social situations — through consequence-based scenario questions, not quizzes.

> "A child should never feel assessed. They should feel like they are playing with ideas." — THINKING_OS_DESIGN_MASTER.md §1

**What it is NOT:**
- Not a quiz app with right/wrong answers
- Not a scoring system
- Not a moral lecture engine

**What it IS:**
- A safe exploratory space where choices reveal consequences
- An adaptive EQ trainer that meets the child's neurological readiness
- A parent-visible window into invisible emotional reasoning

---

## 2. Skill Coverage

**Sub-skill taxonomy (EQ_* prefix — canonical)**

| Sub-Skill ID | Friendly Name | Min Age | Key Topics by Band |
|---|---|---|---|
| `EQ_EMOTION_AWARENESS` | Emotion Awareness & Vocabulary | 3 | feelings recognition, emotion expression (3-5); emotion words with reasons (5-7); mixed/complex emotions (8-10); nuanced vocabulary (11-17) |
| `EQ_SELF_AWARENESS` | Self-Awareness & Identity | 3 | gentle self-talk (3-5); confidence (5-7); comparison & self-image (8-10); identity (11-13); self-worth & values (14-17) |
| `EQ_EMOTION_UNDERSTANDING` | Emotion Understanding & Cause-Effect | 3 | basic cause-effect of feelings (3-5); mixed feelings (5-7); predicting reactions (8-10); triggers (11-13); long-term consequences (14-17) |
| `EQ_SELF_REGULATION` | Self-Regulation & Impulse Control | 3 | calm-down skills, patience (3-5); basic self-control (5-7); frustration tolerance (8-10); trigger coping (11-13); stress regulation (14-17) |
| `EQ_EMPATHY` | Empathy & Perspective-Taking | 3 | kindness, inclusion (3-5); perspective-taking (5-7); peer & digital empathy (8-10); social inclusion & leadership (11-13); cross-cultural empathy (14-17) |
| `EQ_SOCIAL_SKILLS` | Social Skills & Communication | 3 | sharing, turn-taking, helping, listening (3-5); gratitude, friend dynamics (5-7); peer pressure, team behaviour (8-10); leadership, digital behaviour (11-13); social pressure, advocacy (14-17) |
| `EQ_CONFLICT_RESOLUTION` | Conflict Resolution & Repair | 3 | apology & repair (3-5); structured conflict resolution (5-7); peer disputes (8-10); mediation & negotiation (11-13); serious repair (14-17) |
| `EQ_RELATIONSHIPS` | Relationships & Boundaries | 3 | friendship, basic boundaries (3-5); friend group dynamics (5-7); trust, belonging (8-10); identity in relationships, digital boundaries (11-13); romantic boundaries, consent (14-17) |
| `EQ_ETHICS` | Ethics, Fairness & Values | 3 | fairness (3-5); responsibility, honesty (5-7 & 8-10); shame vs responsibility, digital ethics (11-13); values, consent, advocacy (14-17) |
| `EQ_RESILIENCE` | Resilience & Mental Wellbeing | 3 | mistakes & repair (3-5); growth mindset (5-7); frustration & help-seeking (8-10); confidence after identity challenges (11-13); mental health awareness (14-17) |

> ⚠️ **MIGRATION NOTE (April 2026):** The `think-feel` module data files (`data/sets/index.ts`, `data/index.ts`) currently use **legacy sub-skill IDs** (`EQ_EMOTION_RECOGNITION`, `EQ_COMMUNICATION`, `EQ_PROBLEM_SOLVING`, `EQ_SOCIAL_AWARENESS`, `EQ_PERSPECTIVE_TAKING`). These do **not** match the canonical taxonomy above. All new content MUST use the canonical IDs. Existing data files must be migrated — see migration tracker in `doc/modules/THINK_FEEL_MODULE.md §10`.

→ **Reference:** `doc/skill-taxonomy.master.json` (EQ section), `doc/SKILL_TAXONOMY_MASTER_CONFIG.ts`

---

## 3. Question Architecture

### 3.1 Question Format

Each EQ question is a **consequence scenario** — not a knowledge test:

```
Setup → Social scenario described (3 sentences max for ages 3-5)
Challenge → "What would you do?" (open-ended frame)
Choices → 3 choices (ages 3-5: max 3; 5-7: max 4)
Outcome → Each choice shows a natural consequence (no evaluation language)
```

**Schema fields:**
- `id` — globally unique across ALL modules
- `ageBand` — `'3-5' | '5-7' | '8-10' | '11-13' | '14-17'`
- `subSkill` — one of the EQ_* sub-skill IDs above
- `difficulty` — `'easy' | 'medium' | 'hard' | 'expert'`
- `qualityRank: 0|1|2|3` — **NEVER `isCorrect: boolean`** (MODULE_BIBLE §7)
- `scenario.text` — `LocalizedString { en, hi, es }` (all three required)
- `track` — `'EQ' | 'LOGICAL' | 'mindfulness'` (EQ and LOGICAL never mixed)

### 3.2 Question Dimensions (Session Sequencing Metadata)

Each question carries extra metadata used by the session sequencer:

| Field | Type | Purpose |
|-------|------|---------|
| `context` | `'playground' \| 'classroom' \| 'home' \| 'new-place' \| 'online'` | Context rotation (never repeat back-to-back) |
| `perspective` | `'actor' \| 'observer' \| 'recipient' \| 'bystander'` | Perspective rotation |
| `emotionalProximity` | `'stranger' \| 'friend' \| 'family' \| 'self'` | Proximity progression |
| `regulationRequired` | `1 \| 2 \| 3` | Never serve level-3 when childRegulationScore < 3 |

**Age constraints:**
- `'online'` context: gated to ages 8+ only
- `emotionalProximity: 'self'`: NOT served to ages 3-5 (doc/AGE_COGNITIVE_PROFILES.md)

→ **Reference:** `doc/THINKING_OS_DESIGN_MASTER.md §9-§10`

---

## 4. Session Architecture

### 4.1 Session Slot Rules

| Slot | Rule |
|------|------|
| **Slot 1** | Always `track: 'mindfulness'` |
| **Slot 2** | Always `emotionalProximity: 'stranger'` |
| **Slots 3+** | Adaptive (EQ/LOGICAL alternating, no two same track in a row) |

### 4.2 Session Question Limits

| Age Band | Max Questions |
|----------|--------------|
| 3-5 | 3 |
| 5-7 | 4 |
| 8-10 | 5 |
| 11-13 | 6 |
| 14-17 | 6 |

### 4.3 Sequencing Rules (all 6 must hold every session)

1. Never repeat same `QuestionContext` back-to-back
2. Rotate `Perspective` — all 4 values appear in a 6-question session
3. Serve `emotionalProximity` based on `childRegulationScore`
4. Exclude last 2 sub-skills from next selection
5. Slot 1 = mindfulness; Slot 2 = stranger proximity; then adaptive
6. `EQ` and `LOGICAL` tracks alternate — never two consecutive same-track

→ **Implementation:** `apps/web/src/components/game/think-feel/engine/sessionRules.ts` (to be built)

---

## 5. Adaptive Engine Integration

Think-Feel uses the platform `AdaptiveEngine` (not a custom one):

```
SessionEngine.nextQuestion()
  → AdaptiveEngine.decide(input)   ← ZPD, spacing, weakness, coverage
  → AgeBandAdvisor.recommend()     ← advance (mastery) or fallback (struggle)
  → QuestionSetSelector.selectWithProgression()
```

**Band movement:**
- **Advance:** 80% of topics at mastery → shift age-band up (serves easy sets from next band)
- **Fallback:** Struggle on 2+ topics → shift to `hard` difficulty of previous age-band
- UI NEVER says "easier" or "back to basics" — use consequence/positive framing

→ **Reference:** `doc/UNIFIED_SESSION_ARCHITECTURE.md`, `packages/pedagogy/src/strategies/AgeBandAdvisor.ts`

---

## 6. Reflection Gate

### 6.1 Trigger Condition
Gates fires when `qualityRank >= 2` (LOW or VERY_LOW quality choice).

### 6.2 Three Exits

| Exit | What Happens |
|------|-------------|
| `'retry'` | Immediate retry of same question |
| `'micro'` | 60-second micro-lesson, then retry |
| `'course'` | Targeted course redirect (must include `skill + subSkill`, never generic) |

### 6.3 Gate Language Formula (ALL AGE BANDS)

```
Step 1 VALIDATE  → "That's one way to see it..."
Step 2 REFRAME   → "What happened was..." (consequence, no shame)
Step 3 INVITE    → "What if we tried..." (curiosity hook)
```

### 6.4 Age-Band Tone

| Band | Tone |
|------|------|
| 3-5 | Character + curiosity ("Benny Bear wonders...") |
| 5-7 | Character + story ("Luna Owl saw something like this...") |
| 8-10 | Human characters, consequence-focused ("Maya noticed...") |
| 11-13 | Peer framing, no characters, no moralising |
| 14-17 | Minimal, insight-first, no characters at all |

### 6.5 Under-7 Active Reflection Rule (MODULE_BIBLE §6)
Ages 3-5 and 5-7 reflection MUST be **interactive** (tap/choose).
Passive video-only is **FORBIDDEN** for these bands.

### 6.6 Return Loop
After course completion: serve **the same question again** with warm welcome message.
Track `postCourseQualityRank` in the `ReflectionEvent`.

→ **Reference:** `doc/REFLECTION_GATE_SPECIFICATION_V1.1.md`, `doc/THINKING_OS_DESIGN_MASTER.md §8`

---

## 7. Question Set System

Think-Feel uses the platform Question Set system (see `doc/QUESTION_SET_ARCHITECTURE.md`):

```
think-feel:EQ_EMPATHY:5-7:0    → "Friendship Lab" (5 questions)
think-feel:EQ_EMPATHY:5-7:1    → "Playground Heroes" (5 questions)
...
think-feel:EQ_EMPATHY:5-7:4    → Set 4 (5 questions)
```

**Golden Rule:** 5 questions × 5 sets = **25 questions per sub-skill per age band minimum**

**Current coverage gaps:**  
→ `apps/web/src/components/game/think-feel/data/sets/index.ts` (check TODOs)

---

## 8. Age-Band Gamification

| Band | Characters | Choices | Reward | Progress |
|------|-----------|---------|--------|---------|
| 3-5 | Large animal (≥60% screen) | Illustrated tiles, no text | Confetti + animal animation | Star trail |
| 5-7 | Named: "Benny Bear", "Luna Owl" | Illustrated + short label | Sticker collection | Growing garden |
| 8-10 | Human: Maya, Sam | Illustrated + label | XP + level badge | Adventure map |
| 11-13 | Minimal / none | Text card | Skill tree | Skill rings dashboard |
| 14-17 | None | Clean card | Insight journal | Subtle analytics (parent-gated) |

**All bands share:**
- Tap targets ≥ 48px
- Session progress bar (steps, NOT score)
- Zero "wrong" / "incorrect" language in UI
- TTS auto-play for 3-5 and 5-7

→ **Reference:** `doc/KID_THEMES.md`, `doc/DESIGN_SYSTEM.md`

---

## 9. Data Files

```
apps/web/src/components/game/think-feel/
├── data/
│   ├── index.ts                          ← barrel + combined pools
│   ├── consequenceQuestionsAge3to5.ts
│   ├── consequenceQuestionsAges3to7Easy.ts
│   ├── consequenceQuestionsAge8to10.ts
│   ├── consequenceQuestionsAge11to13.ts
│   ├── consequenceQuestionsAge14to17.ts
│   ├── consequenceQuestionsExtended.ts
│   └── sets/
│       └── index.ts                      ← QuestionSetDefinition registry
├── engine/
│   ├── ageBand.ts                        ← LEVEL_MIN_AGE + isLevelAllowed()
│   ├── sessionRules.ts                   ← (to build) 6 sequencing rules
│   ├── reflectionGate.ts                 ← (to build) 3-exit gate
│   └── gamificationConfig.ts             ← (to build) per-band UI config
├── types/
│   ├── core.ts
│   └── dimensions.ts                     ← (to build) context/perspective/proximity
└── __tests__/
    ├── engine.test.ts
    ├── ageBand.test.ts
    ├── stateTransitions.integration.test.ts
    ├── content.compliance.test.ts
    ├── pedagogyRules.compliance.test.ts
    └── questionSetContinuity.integration.test.ts
```

---

## 10. 50-Topic EQ Curriculum Map (Sub-skill ↔ Age Band)

Maps each of the 50 EQ topics (cumulative by age band) to the canonical sub-skill ID. Use this when authoring questions to ensure correct `subSkill` field.

| Topic | Sub-skill | First Introduced |
|-------|-----------|-----------------|
| Feelings recognition | `EQ_EMOTION_AWARENESS` | 3-5 |
| Emotion expression | `EQ_EMOTION_AWARENESS` | 3-5 |
| Calm-down skills | `EQ_SELF_REGULATION` | 3-5 |
| Sharing | `EQ_SOCIAL_SKILLS` | 3-5 |
| Turn-taking | `EQ_SOCIAL_SKILLS` | 3-5 |
| Helping | `EQ_SOCIAL_SKILLS` | 3-5 |
| Kindness | `EQ_EMPATHY` | 3-5 |
| Apology | `EQ_CONFLICT_RESOLUTION` | 3-5 |
| Mistakes and repair | `EQ_RESILIENCE` | 3-5 |
| Fairness | `EQ_ETHICS` | 3-5 |
| Friendship | `EQ_RELATIONSHIPS` | 3-5 |
| Listening | `EQ_SOCIAL_SKILLS` | 3-5 |
| Waiting and patience | `EQ_SELF_REGULATION` | 3-5 |
| Boundaries | `EQ_RELATIONSHIPS` | 3-5 |
| Inclusion | `EQ_EMPATHY` | 3-5 |
| Basic gratitude | `EQ_SOCIAL_SKILLS` | 3-5 |
| Gentle self-talk | `EQ_SELF_AWARENESS` | 3-5 |
| Mixed feelings | `EQ_EMOTION_UNDERSTANDING` | 5-7 |
| Conflict resolution | `EQ_CONFLICT_RESOLUTION` | 5-7 |
| Responsibility | `EQ_ETHICS` | 5-7 |
| Gratitude | `EQ_SOCIAL_SKILLS` | 5-7 |
| Confidence | `EQ_SELF_AWARENESS` | 5-7 |
| Perspective-taking | `EQ_EMPATHY` | 5-7 |
| Simple problem-solving | `EQ_CONFLICT_RESOLUTION` | 5-7 |
| Emotion words with reasons | `EQ_EMOTION_UNDERSTANDING` | 5-7 |
| Friend group dynamics | `EQ_RELATIONSHIPS` | 5-7 |
| Basic self-control | `EQ_SELF_REGULATION` | 5-7 |
| Basic growth mindset | `EQ_RESILIENCE` | 5-7 |
| Simple self-control strategies | `EQ_SELF_REGULATION` | 5-7 |
| Deeper perspective-taking | `EQ_EMPATHY` | 8-10 |
| Peer pressure | `EQ_SOCIAL_SKILLS` | 8-10 |
| Team behaviour | `EQ_SOCIAL_SKILLS` | 8-10 |
| Frustration tolerance | `EQ_SELF_REGULATION` | 8-10 |
| Resilience | `EQ_RESILIENCE` | 8-10 |
| Honesty | `EQ_ETHICS` | 8-10 |
| Cooperation under rules | `EQ_SOCIAL_SKILLS` | 8-10 |
| Comparison and self-image | `EQ_SELF_AWARENESS` | 8-10 |
| Fairness vs equality | `EQ_ETHICS` | 8-10 |
| Beginning digital manners | `EQ_ETHICS` | 8-10 |
| Growth mindset | `EQ_RESILIENCE` | 8-10 |
| Digital kindness | `EQ_EMPATHY` | 8-10 |
| Asking for help | `EQ_SELF_AWARENESS` | 8-10 |
| Identity | `EQ_SELF_AWARENESS` | 11-13 |
| Belonging | `EQ_RELATIONSHIPS` | 11-13 |
| Conflict negotiation | `EQ_CONFLICT_RESOLUTION` | 11-13 |
| Shame vs responsibility | `EQ_ETHICS` | 11-13 |
| Trust and loyalty | `EQ_RELATIONSHIPS` | 11-13 |
| Emotional triggers | `EQ_SELF_REGULATION` | 11-13 |
| Deeper social inclusion | `EQ_EMPATHY` | 11-13 |
| Leadership | `EQ_SOCIAL_SKILLS` | 11-13 |
| Digital behaviour | `EQ_ETHICS` | 11-13 |
| Self-compassion | `EQ_SELF_AWARENESS` | 11-13 |
| Emotional triggers & coping | `EQ_SELF_REGULATION` | 11-13 |
| Healthy digital boundaries | `EQ_RELATIONSHIPS` | 11-13 |
| Self-worth | `EQ_SELF_AWARENESS` | 14-17 |
| Values | `EQ_ETHICS` | 14-17 |
| Long-term consequences | `EQ_EMOTION_UNDERSTANDING` | 14-17 |
| Romantic boundaries | `EQ_RELATIONSHIPS` | 14-17 |
| Consent | `EQ_RELATIONSHIPS` | 14-17 |
| Stress regulation | `EQ_SELF_REGULATION` | 14-17 |
| Social pressure | `EQ_SOCIAL_SKILLS` | 14-17 |
| Repair after serious conflict | `EQ_CONFLICT_RESOLUTION` | 14-17 |
| Online reputation | `EQ_ETHICS` | 14-17 |
| Ethics and advocacy | `EQ_ETHICS` | 14-17 |
| Self-worth & self-compassion | `EQ_SELF_AWARENESS` | 14-17 |
| Healthy romantic relationships & consent | `EQ_RELATIONSHIPS` | 14-17 |
| Mental health awareness & help-seeking | `EQ_RESILIENCE` | 14-17 |
| Ethical decision-making & advocacy | `EQ_ETHICS` | 14-17 |

---

## 11. Legacy Sub-Skill ID Migration Tracker

Status: **MIGRATION IN PROGRESS** — all new content must use canonical IDs.

| Legacy ID | Canonical Replacement | Migration Status |
|-----------|----------------------|-----------------|
| `EQ_EMOTION_RECOGNITION` | `EQ_EMOTION_AWARENESS` | ⏳ Pending |
| `EQ_COMMUNICATION` | `EQ_SOCIAL_SKILLS` | ⏳ Pending |
| `EQ_PROBLEM_SOLVING` | `EQ_CONFLICT_RESOLUTION` | ⏳ Pending |
| `EQ_SOCIAL_AWARENESS` | `EQ_SOCIAL_SKILLS` + `EQ_EMPATHY` | ⏳ Pending |
| `EQ_PERSPECTIVE_TAKING` | `EQ_EMPATHY` | ⏳ Pending |

**Files requiring migration:**
- `apps/web/src/components/game/think-feel/data/index.ts`
- `apps/web/src/components/game/think-feel/data/sets/index.ts`
- `apps/web/src/components/game/think-feel/__tests__/questionSetContinuity.integration.test.ts`

---

## 12. Compliance Checklist (Pre-Ship)

- [ ] All 6 `__tests__/` files present and green
- [ ] Zero `isCorrect` usage — only `qualityRank: 0|1|2|3`
- [ ] All user-facing text has `{ en, hi, es }` — `hi` and `es` never empty
- [ ] No banned words: `wrong`, `incorrect`, `failed`, `easier`, `back to basics`, `game over`
- [ ] `QUESTION_SET_DEFINITIONS` exported from `data/sets/index.ts`
- [ ] `LEVEL_MIN_AGE` and `isLevelAllowed()` exported from `engine/ageBand.ts`
- [ ] `content.compliance.test.ts` passes before engine tests
- [ ] Age gates enforced: `online` context blocked for 3-5 and 5-7
- [ ] Under-7 reflection is interactive (not passive)
- [ ] 5 complete sets (5 Qs each) per eligible sub-skill × age-band

---

## 13. Key Reference Documents

| Need | Document |
|------|---------|
| EQ question design | `doc/THINKING_OS_DESIGN_MASTER.md` |
| Reflection gate spec | `doc/REFLECTION_GATE_SPECIFICATION_V1.1.md` |
| Pedagogy rules | `doc/PEDAGOGY_REFERENCE.md` |
| Age cognitive limits | `doc/AGE_COGNITIVE_PROFILES.md` |
| Session architecture | `doc/UNIFIED_SESSION_ARCHITECTURE.md` |
| Question set system | `doc/QUESTION_SET_ARCHITECTURE.md` |
| Skills taxonomy | `doc/CANONICAL_SKILLS_ARCHITECTURE.md` |
| Module dev law | `.github/MODULE_BIBLE.md` |
| Test rules | `.github/TEST_BIBLE.md` |
| UX + themes | `doc/KID_THEMES.md`, `doc/DESIGN_SYSTEM.md` |

