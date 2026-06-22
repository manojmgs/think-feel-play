# Set Architecture, Band Promotion/Demotion & Pedagogical Audit

> **Purpose:** Complete guide to how question sets are structured, selected, and how age-band promotion/demotion works. Includes full pedagogical audit from Child Psychologist + Teacher + Brain Trainer perspectives.
> **Audience:** External AI reviewers, content authors, internal QA.
> **Date:** April 30, 2026

---

## PART 1: QUESTION SET ARCHITECTURE

### 1.1 Core Concept

A **Question Set** = exactly **5 themed questions** for one sub-skill × one age-band.

**Minimum requirement:** **6 sets per sub-skill per eligible age band**
- Sets 0–4 = progressive practice sets (increasing nuance)
- Set 5 (index 5) = **"Bloom Climax Set"** — readiness probe for band promotion

### 1.2 Set Definition Structure

```
QuestionSetDefinition {
  id:                 "think-feel:EQ_EMPATHY:5-7:2"
  moduleId:           "think-feel"
  subSkillId:         "EQ_EMPATHY"
  ageBand:            "5-7"
  difficulty:         "easy"
  setIndex:           2                     ← 0-5, where 5 = Bloom Climax
  theme:              "Playground Feelings"  ← narrative coherence
  cognitiveObjective: "Recognise empathy opportunities in peer interactions"
  questionIds:        [5 IDs]               ← each Q has competencyId + bloomLevel
  pedagogyTags:       ['empathy', 'age-5-7', 'eq-dimension', 'set-2']
  source?:            "system" | "teacher" | "parent"
  priority?:          0                     ← lower = picked first
}
```

### 1.3 Set Composition Rules (Bloom Layer — binding)

Each set of 5 questions MUST contain:
- **≥2 distinct competencies** (no single-competency sets)
- **≥2 distinct Bloom levels** when the age band has ≥2 eligible levels
- **First question** at the lowest eligible Bloom level (warm-up)
- **Last question** at the highest eligible Bloom level for the band (stretch)

Within a set, questions are ordered **lowest→highest Bloom** (concrete→abstract scaffold).

### 1.4 Coverage Targets

#### Think-Feel (EQ)
```
10 sub-skills × 5 age bands × 6 sets × 5 questions = 1,500 questions total
Current: 250 dimensioned questions (16.7% complete)
300 set definitions registered (10×5×6)
```

#### Logic Detectives
```
18 sub-skills × variable bands × 6 sets × 5 questions = ~305 questions target
Current: ~38 questions (12.5% complete)
~15 set definitions registered (remaining are TODOs)
```

---

## PART 2: SET SELECTION & QUESTION PICKING

### 2.1 Full Decision Flow

```
SessionEngine.nextQuestion()
  │
  ├─ Step 0: RESUME — Is there an in-progress set?
  │   └─ YES → serve next unanswered question from same set
  │
  ├─ Step 1: SPACED REVIEW (Ebbinghaus Forgetting Curve)
  │   └─ Any mastered skill overdue for review? Serve review set.
  │
  ├─ Step 2: WEAKNESS-FIRST (Deliberate Practice)
  │   └─ Accuracy < 60% for any skill? Focus on that skill.
  │
  ├─ Step 2.5: BLOOM PROGRESSION (Bloom Layer — NEW April 2026)
  │   └─ Within the selected skill, serve the LOWEST Bloom level that is:
  │       (a) age-eligible per BLOOM_GATING_BY_AGE
  │       (b) not yet proficient (≥70% qualityRank ∈ {0,1} on last 3 attempts)
  │
  ├─ Step 3: COVERAGE (Interleaving for ages 8+)
  │   └─ Rotate breadth — ensure all sub-skills get exposure
  │
  └─ Step 4: ZPD FALLBACK (Vygotsky)
      └─ Continue current skill, adjust difficulty by accuracy zone
```

### 2.2 Set Selection Priority

Within the same step, sets are selected in this order:
```
Priority 1: Teacher-created sets (source='teacher')     ← always first
Priority 2: Parent-created sets (source='parent')       ← second
Priority 3: System sets (source='system')               ← default pool
```

Within the same priority, sets are **Fisher-Yates shuffled** so children never get a predictable order.

### 2.3 Set Selection Algorithm Detail

```
QuestionSetSelector.selectWithProgression(allSets, completedSetIds, age, minAge, direction)

  1. Filter allSets → only sets for target subSkill
  2. Exclude completedSetIds (NEVER repeat a mastered set)
  3. Filter by direction:
     - 'current'  → sets matching child's current ageBand
     - 'advance'  → sets for NEXT ageBand (easy difficulty only)
     - 'fallback' → sets for PREVIOUS ageBand (hard difficulty only)
  4. Within eligible sets, pick by setIndex order (0 first, then 1, 2...)
  5. If same priority tier → shuffle within that tier
  6. Return first eligible set OR null if all exhausted
```

### 2.4 Non-Repetition Guarantee (3 Levels)

| Level | Mechanism | Prevents |
|-------|-----------|----------|
| Within-set | Track which of 5 questions are answered | Same question twice in one set |
| Across-sets | `completedSetIds: string[]` | Same set ever being re-assigned |
| Cross-session | `answeredQuestionIds: string[]` (global) | Same question ID ever appearing again |

### 2.5 Wrap-Around (All Sets Exhausted)

When ALL sets for a sub-skill across ALL eligible age bands are completed:
1. Clear `completedSetIds` for that sub-skill (new cycle)
2. Increment `cycleCount` in progress store
3. Re-shuffle sets (different order than first cycle)
4. `answeredQuestionIds` still prevents exact repetition within a cycle
5. After 2+ cycles, even `answeredQuestionIds` can be cleared for that sub-skill

---

## PART 3: AGE-BAND PROMOTION & DEMOTION

### 3.1 Overview Philosophy

**Promotion is earned. Demotion is compassionate.**

- Promotion = the child has demonstrated sustained mastery at the current band
- Demotion = the child is struggling and needs confidence-building with easier material
- **NEITHER action is ever communicated to the child** — only to the parent dashboard
- The child experiences only seamless difficulty adjustment

### 3.2 Promotion Trigger

**Condition:** All the following must be true:
```
1. All 6 sets for the current ageBand (for that sub-skill) are completed
2. Average qualityRank across the sliding window of last 5 completed sets ≤ 1.2
   (meaning most responses are optimal or good)
3. Bloom Climax Set (index 5) completed with ≥70% responses at qualityRank 0-1
4. No reflection gate fired during the Climax Set
```

**Action when promoted:**
```
- AgeBandAdvisor returns action 'level-up'
- QuestionSetSelector selects first 'easy' set from NEXT ageBand
- Child experiences slightly harder content seamlessly
- Parent dashboard shows: "[Child] is ready for 8-10 level challenges in Empathy!"
```

### 3.3 Demotion (Fallback) Trigger

**Condition:** ANY of the following:
```
1. Failure rate ≥ 60% in last 5 questions (qualityRank ≥ 2 on 3+ of 5)
2. Average efficiency < 0.4 (attempts per question)
3. Average attempts > 4 (reflection gate triggered 2+ times in same session)
4. Multiple rage-tapping signals detected (Engagement Protocol §15)
```

**Action when demoted (fallback):**
```
- AgeBandAdvisor returns action 'younger-age-band'
- Picks a 'hard' difficulty set from PREVIOUS ageBand
  (NOT 'easy' — child has already mastered easy. Hard version of easier content
   builds confidence while still offering cognitive challenge)
- Child experiences slightly easier content seamlessly
- Parent dashboard shows: "[Child] is consolidating Empathy skills at a comfortable level"
- NEVER shows: "Your child dropped a level" or "Your child is struggling"
```

### 3.4 The "Bloom Climax Set" (Set Index 5)

The 6th set for every sub-skill×band is special:
- All 5 questions climb to the **maximum eligible Bloom level** for that age band
- Acts as a **readiness probe** for band promotion
- Example: For EQ_EMPATHY at band 5-7, Climax Set has questions at APPLY level
- If child performs well (≥70% at qualityRank 0-1) → promotion candidate
- If child struggles → stays at current band, gets more practice sets first

### 3.5 PostSession Band Hook (EQ Implementation)

After every set completion, `postSessionBandHook.ts` runs:
```
1. Build SetQualityRecord from session results
   - avgQualityRank = mean of all qualityRanks in session
   - reflectionGateExitChosen = did the gate fire? what exit?
   
2. Append to IBandProgressStore sliding window
   - Last 5 set records kept (FIFO)
   
3. BandPromotionStrategy.evaluate(profileId, completedSetIds)
   - Checks promotion conditions
   - Checks demotion conditions
   - Returns BandAction: { action: 'continue' | 'promote' | 'demote', targetBand }

4. Apply band change (if any)
   - Updates child's active ageBand in progress store
   - Publishes analytics event for parent dashboard
```

### 3.6 Session Sequencing Rules (EQ Module — 6 Rules)

When selecting the NEXT question within a session:

| Rule | Purpose | Logic |
|------|---------|-------|
| 1. Context Rotation | Prevent habituation | Never same context (playground/classroom/home/new-place/online) back-to-back |
| 2. Perspective Coverage | Breadth of empathy exercise | All 4 perspectives (actor/observer/recipient/bystander) must appear in a full session |
| 3. Regulation Gate | Emotional safety | High-regulation questions (level 3) only when childRegulationScore ≥ 3 |
| 4. Sub-Skill Window | Breadth over depth | Exclude last 2 sub-skills served from next selection |
| 5. Slot Constraint | Ensure structure | Slot 0 = mindfulness; Slot 1 = stranger proximity; Slots 2+ = adaptive |
| 6. Track Alternation | Cognitive switch | EQ and LOGICAL tracks must alternate (mindfulness is neutral) |

### 3.7 Within-Session Difficulty Adjustment (Logic Detectives)

For Logic Detectives, the `getDifficultyConfig(ageBand)` determines:
- How many questions per session (3-7 depending on band)
- Maximum choices (3-7 depending on band)
- Whether planning tokens are enabled (14-17 only)
- Reflection type (emoji-face for 3-5, free-text for 11+)

The reflection gate fires on attempt ≥ 4 for qualityRank > 1, forcing metacognitive pause before continuing.

---

## PART 4: PEDAGOGICAL AUDIT — All Modules

### Audit Methodology

Each module is evaluated against three professional lenses:

| Lens | Key questions |
|------|--------------|
| **Child Psychologist** | Is emotional safety maintained? Is there harm potential? Is the ZPD respected? |
| **Teacher** | Is the scaffold concrete→abstract? Are Bloom levels appropriate? Is the session length right? |
| **Brain Trainer** | Is cognitive load managed? Is spaced repetition applied? Is variety sufficient? |

---

### 4.1 Think-Feel (EQ) — AUDIT

#### ✅ PASSES

| Criterion | Evidence | Verdict |
|-----------|----------|---------|
| No binary right/wrong | qualityRank 0-3 gradient, consequence-based | ✅ |
| Emotional safety | 3-step reflection: VALIDATE → REFRAME → INVITE | ✅ |
| Identity language | Characters narrate: "Benny Bear sees what you tried" | ✅ |
| Age-gated contexts | 'online' blocked for 3-5 and 5-7 | ✅ |
| Age-gated proximity | 'self' blocked for 3-5 (ToM not developed) | ✅ |
| WM load respected | Max choices: 3→4→5→6→6 by band | ✅ |
| Bloom depth progression | Set 5 = Climax set probing max Bloom | ✅ |
| Spaced non-repetition | answeredQuestionIds global; completedSetIds permanent | ✅ |
| Regulation gating | regulationRequired=3 blocked when childRegulationScore<3 | ✅ |
| Under-7 active reflection | isInteractive=true forces tap/choose (not passive text) | ✅ |
| Growth mindset language | "You ARE a careful thinker" — never "You EARNED points" | ✅ |
| No points/scores/XP | Zero gamification shown to child | ✅ |

#### ⚠️ AREAS OF CONCERN

| Concern | Risk | Recommendation |
|---------|------|----------------|
| Only 250/1500 questions authored | Coverage gaps → repetition | Priority: fill Tier 1 gaps before launch |
| Legacy ConsequenceQuestion uses `helpfulness: 1-5` | Looks like scoring | Migrate to qualityRank 0-3 only; deprecate `helpfulness` |
| `track: 'LOGICAL'` in EQ module | Confusing to auditors | Rename to 'analytical' to distinguish from Logic Detectives |
| 6 languages required but fr/ar/de may be placeholder | Linguistic cultural sensitivity | Audit each translation for cultural appropriateness |

#### 🧠 Brain Trainer Assessment

The 6 sequencing rules create excellent **variety within structure**:
- Context rotation prevents habituation (pattern recognition through different settings)
- Track alternation exercises different cognitive pathways within the same session
- Sub-skill window ensures breadth (3-5 sub-skills touched per session)

**Verdict:** The engine is genuinely building a "Thinking OS" — not just testing recall, but training **empathic reasoning patterns** through structured variety.

---

### 4.2 Logic Detectives — AUDIT

#### ✅ PASSES

| Criterion | Evidence | Verdict |
|-----------|----------|---------|
| No binary right/wrong | outcome: 'optimal'/'good'/'suboptimal'/'risky' | ✅ |
| Age-appropriate families | Puzzle (3-7) vs Scenario (8-17) | ✅ |
| WM load respected | Max choices: 3→4→5→6→7 strictly enforced | ✅ |
| Reflection gate timing | Fires only after 4th attempt; never for ages 3-7 | ✅ |
| 5-state reflection FSM | notice→explain→fix_attempt→transfer→complete | ✅ |
| Skill-specific reflection | Per sub-skill × per age band prompts | ✅ |
| Planning tokens (14-17) | Teaches deliberate information-gathering | ✅ |
| NEVER exposed labels | No "you dropped a level" messaging to child | ✅ |
| Concrete→abstract progression | Puzzle=concrete visual; Scenario=abstract reasoning | ✅ |
| Decision D1 | qualityRank 1 promotes without reflection — respects "good enough" | ✅ |

#### ⚠️ AREAS OF CONCERN

| Concern | Risk | Recommendation |
|---------|------|----------------|
| Only 38/305 questions authored | Module is mostly skeleton | Immediate Tier 1 content generation needed |
| Incomplete sets excluded from selection | Children may exhaust available content quickly | Fill LOGIC_CONDITIONAL (0 questions!) first |
| ageBand stored as '8-12'/'12-15' != module bands | Confusing for content authors | Document the mapping clearly (done in tech reference) |
| No interleaving across sub-skills within session | Blocked practice only | Add interleaving for ages 8+ per PEDAGOGY_REFERENCE §4.2 |
| scaffold hint optional in LogicPuzzleQuestion | Some puzzles may lack guidance | Make scaffoldHint mandatory in content authoring |

#### 🧠 Brain Trainer Assessment

The **Learning Cycle FSM** (concept→evaluate→reflect→reinforce→progress) is pedagogically excellent:
- Concept intro prevents "cold start" confusion
- Reflection gate is timed correctly (not too early → avoids frustration; not too late → catches misconceptions)
- Transfer question ("where else does this apply?") builds far-transfer pathways

**Concern:** The sub-skill progression ladder (Level 0→4) is well-designed but the **content gaps mean most children above age 8 will exhaust available material within 2-3 sessions**. This is the highest priority risk.

---

### 4.3 LanguageBee — AUDIT (Brief)

| Criterion | Verdict | Notes |
|-----------|---------|-------|
| CEFR-aligned levels | ✅ | A1→C1 progression matches Standard |
| Word sets (5 per set) | ✅ | Respects WM for target ages |
| Custom teacher/parent sets | ✅ | Priority system ensures teacher content served first |
| Spaced repetition of words | ✅ | SM-2 algorithm drives review intervals |
| No binary right/wrong | ⚠️ | Verify flashcard mode uses qualityRank not isCorrect |

---

### 4.4 Creative Lab — AUDIT (Brief)

| Criterion | Verdict | Notes |
|-----------|---------|-------|
| Divergent thinking emphasis | ✅ | CREATE sub-skills: divergent, combinatorial, aesthetic |
| No single "correct" answer | ✅ | Open-ended prompts by design |
| Age-appropriate media | ✅ | Drawing/collage for young; writing/design for older |
| Bloom: APPLY not CREATE for 3-7 | ✅ | Correctly tagged — making ≠ evaluative synthesis |

---

### 4.5 Focus Arena (EXEC) — AUDIT (Brief)

| Criterion | Verdict | Notes |
|-----------|---------|-------|
| Executive function training | ✅ | Initiation, inhibition, working memory, planning |
| Session time limits | ✅ | Age-appropriate session lengths |
| No speed pressure for young | ⚠️ | Verify no countdown timers for ages 3-7 |
| Cognitive load managed | ✅ | Task complexity scales with age |

---

### 4.6 Clock Master / Hora Española — AUDIT (Brief)

| Criterion | Verdict | Notes |
|-----------|---------|-------|
| Concrete→abstract time concepts | ✅ | Visual clock → analog → digital → calculation |
| WM respected | ✅ | Max 3 time-related elements for 3-5 |
| Cultural context | ✅ | Bilingual (Spanish+English) by design |

---

## PART 5: IS THIS ACTUALLY A "THINKING OS"?

### 5.1 What Makes a Thinking OS (vs a Quiz App)

| Feature | Quiz App | Thinking OS | pequeMente Status |
|---------|----------|-------------|-------------------|
| Tests recall | ✅ | ❌ (insufficient) | ✅ Goes beyond recall |
| Trains reasoning patterns | ❌ | ✅ | ✅ 6 rules + Bloom progression |
| Adapts to ZPD | ❌ (fixed difficulty) | ✅ (real-time adaptation) | ✅ 4-strategy AdaptiveEngine |
| Builds metacognition | ❌ | ✅ | ✅ Reflection gate + proto-metacognition for 3-5 |
| Transfers across domains | ❌ | ✅ | ✅ 4 pillars + transfer questions |
| Respects developmental stage | ❌ (one-size-fits-all) | ✅ (Piaget-aligned) | ✅ 5 bands × strict gating |
| Emotional safety first | ❌ | ✅ | ✅ No wrong/incorrect; identity language |
| Self-improvement vs competition | ❌ (leaderboards) | ✅ (self-comparison only) | ✅ Zero peer comparison |

### 5.2 Pedagogical Verdict

**From the Child Psychologist:**
> The system demonstrates genuine understanding of developmental psychology. Age gating is strict and evidence-based. Emotional safety is systemically enforced (not just a guideline). The reflection gate's 3-step formula (validate→reframe→invite) is therapeutically sound. The prohibition on "wrong/incorrect" language and the use of consequence-based feedback align with current evidence on shame-free learning environments.

**From the Teacher:**
> The scaffolded progression (concrete→abstract, REMEMBER→CREATE) follows Bloom's taxonomy correctly. The set composition rules (≥2 competencies, ≥2 Bloom levels per set, warm-up first) implement research-based lesson planning at the micro level. The Climax Set as a readiness probe before promotion mirrors formative assessment best practices. The interleaving for ages 8+ and blocking for ages 3-7 correctly applies the cognitive load research.

**From the Brain Trainer:**
> The system trains **reasoning patterns** not just **content recall**. The 6 sequencing rules in Think-Feel ensure the brain encounters variety within structure — this is how pattern recognition develops. Spaced repetition with SM-2 intervals ensures long-term retention. The reflection gate at attempt 4+ follows desirable-difficulty principles — challenge enough to trigger deep processing, not so much as to cause shutdown. The Bloom depth axis means the brain is exercised at progressively deeper cognitive levels within each skill, preventing the "plateau" effect common in simple quiz apps.

### 5.3 Critical Gaps (Honest Assessment)

| Gap | Severity | Impact |
|-----|----------|--------|
| Content coverage (~15% filled) | 🔴 Critical | Children will exhaust material within days |
| No interleaving in Logic module | ⚠️ Medium | Ages 8+ get blocked practice when research says interleave |
| Legacy `helpfulness` field still exists | 🟡 Low | Cosmetic — not exposed to child, but confusing in code review |
| French/Arabic/German translations unverified | ⚠️ Medium | May contain culturally inappropriate content |
| No engagement monitoring implemented yet | ⚠️ Medium | Rage-tapping / accuracy-cliff detection is spec'd but not coded |

---

## PART 6: RECOMMENDATIONS FOR AI CONTENT GENERATION

### 6.1 Generation Priority Order

```
IMMEDIATE (blocks launch):
  1. LOGIC_CONDITIONAL: 20 questions (5-7, 8-10, 11-13, 14-17)
  2. LOGIC_INDUCTIVE: 10 questions (11-13, 14-17)
  3. LOGIC_ARGUMENTATION: 15 questions (8-10, 11-13, 14-17)
  4. EQ Bloom Climax Sets: 50 questions (10 sub-skills × 5 bands × 1 climax Q)

SOON (first month):
  5. LOGIC_SORTING/PATTERNS/SEQUENCING: fill all 5 bands to 5-per-band
  6. EQ second-cycle sets (setIndex 3-5 for all sub-skills)
  7. LOGIC_PERSPECTIVE_SHIFT + HYPOTHESIS + SYSTEMS: fill 8-10 and 14-17

LATER (steady state):
  8. All remaining sub-skills to 6-sets-per-band target
  9. Teacher/parent custom set templates
  10. Cultural variant scenarios per region
```

### 6.2 When Using AI to Generate Content

Always include in the prompt:
1. The **exact TypeScript interface** for the target question family
2. The **sub-skill ID + age band + set index**
3. The **Bloom level(s) required** for that set
4. The **forbidden patterns** checklist
5. **Worked examples** from the existing data
6. The **context/perspective/proximty variation requirements** (for EQ)
7. The **interactionType distribution** (for Logic puzzles)

See `THINK_FEEL_AI_VERIFICATION_PROMPT.md` and `LOGIC_DETECTIVES_AI_VERIFICATION_PROMPT.md` for ready-to-paste prompts.

---

## PART 7: APPENDIX — Set Selection Metadata for AI Reviewers

### How to read a Set ID

```
"think-feel:EQ_EMPATHY:5-7:2"
 └── module    └── sub-skill  └── age band  └── set index (0-5)
```

### Difficulty by Band

| Band | EQ Difficulty | Logic Puzzle Difficulty | Logic Scenario Difficulty |
|------|--------------|----------------------|--------------------------|
| 3-5 | easy | easy | N/A |
| 5-7 | easy | easy | N/A |
| 8-10 | medium | N/A | medium |
| 11-13 | hard | N/A | medium/hard |
| 14-17 | expert | N/A | hard/expert |

### Session Limits Summary

| Band | Max Questions | Max Time | Max Choices | TTS |
|------|-------------|----------|------------|-----|
| 3-5 | 3 | 15 min | 3 | auto |
| 5-7 | 4 | 20 min | 4 | auto (3s delay) |
| 8-10 | 5 | 25 min | 5 | on-demand |
| 11-13 | 6 | 30 min | 6 | on-demand |
| 14-17 | 6-7 | 40 min | 6-7 | off |

---

## PART 6: MISSION ENGINE LAYER

> **Full spec:** `packages/pedagogy/src/mission-engine/types.ts`

### 6.1 What is a Mission?

A **Mission** is a content authoring unit that GENERATES valid QuestionSetDefinitions:

```
Mission
 ├─ Story        (narrative wrapper — theme, characters)
 ├─ Constraints  (age-band, Bloom, working-memory limits)
 ├─ SkillMapping (sub-skills targeted)
 ├─ Difficulty   (progression config)
 └─ Output → standard QuestionSetDefinition (5 questions)
```

### 6.2 Mission Sources

| Source | Use Case | Validator |
|--------|----------|-----------|
| `system` | Pre-authored missions shipped with app | Build-time Zod |
| `teacher` | Teacher dashboard creates custom missions | Write-time validation |
| `parent` | Parent dashboard creates themed missions | Write-time validation |
| `ai` | AI generates from template + constraints | Runtime validation |

### 6.3 Mission → Set Pipeline

1. Author creates `MissionSpec` (story + constraints + skill mapping)
2. Constraint Validator checks: age-eligible Bloom? WM load ok? Sub-skills exist?
3. Question Pool is queried/generated to fill 5 slots
4. Generated Set must pass same compliance checks as system sets:
   - ≥2 distinct Bloom levels (if band allows)
   - ≥2 distinct competencies
   - QualityRank distribution per choice
5. Output: `QuestionSetDefinition` with `source = mission.source`

### 6.4 Enabling Innovation

- **AI generation:** Mission spec → AI prompt → generated questions → validated set
- **UGC scaling:** Teachers create missions (not raw questions)
- **Infinite content:** Procedural mission generation from templates × themes × skills

---

## PART 7: ELITE ADAPTIVE ARCHITECTURE

> **Full spec:** `doc/ADAPTIVE_LOGIC_ELITE.md`

### 7.1 Overview

The adaptive layer has been upgraded from rule-based to predictive + personalized:

| Layer | Role in Set Selection |
|-------|---------------------|
| **Micro-Skill Graph** | Pinpoints WHICH atomic capability to practice |
| **Confidence Scoring** | Ensures "correct" answers represent real understanding |
| **Adaptive Zones** | Dynamic threshold for when to advance/scaffold |
| **NBQ Engine** | Scores every candidate question for THIS child THIS moment |
| **Predictive Promotion** | Detects readiness BEFORE all 6 sets are done |

### 7.2 Impact on Set Selection Flow

The original 6-step set selection:
```
1. Resume → 2. Spaced Review → 3. Weakness → 4. Bloom → 5. Coverage → 6. ZPD
```

Elite upgrade adds scoring WITHIN each step:
- Step 3 (Weakness): uses Micro-Skill Graph to pick the specific weak micro-skill
- Step 6 (ZPD): replaced by NBQ Engine scoring when `useNBQ = true`
- NEW: Predictive Promotion can advance to next band before Step 1 triggers all-complete

### 7.3 Impact on Band Promotion/Demotion

**Promotion (existing):** All 6 sets done + avg qualityRank ≤ 1.2 + Climax Set passed
**Promotion (elite):** If predictedSuccess(next_band) > 75% after min 3 sets → early promote

**Demotion (existing):** 60% failure OR rage-tapping signal
**Demotion (elite):** Zone = frustration for > 60s + engagement disengaged + confidence < 0.3

### 7.4 Engagement Intelligence in Sessions

Signals detected in real-time during sets:
- **rage-tap:** 5+ taps in 2s → pause + encouragement
- **rapid-tap:** <500ms intervals → slow-down prompt
- **drop-accuracy:** 30%+ drop in window → scaffold
- **long-pause:** >30s → encouragement
- **exit-attempt:** navigation away → shorten session

Actions adapt based on learner profile (archetype-aware messaging).
