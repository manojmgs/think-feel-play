# Module Intelligence Reports

## Part of: PequeMente Platform Intelligence Report  
**Date:** May 27, 2026

---

## MODULE 1: THINK-FEEL (EQ Pillar)

### A. Identity

| Field | Value |
|-------|-------|
| **Name** | Think-Feel |
| **Pillar** | EQ — Feel & Relate |
| **Tagline** | "I understand myself and others" |
| **Target Skills** | 10 EQ sub-skills (emotion recognition, empathy, self-regulation, conflict resolution, etc.) |
| **Target Age Bands** | 3-5, 5-7, 8-10, 11-13, 14-17 (all bands) |
| **Bloom Levels** | REMEMBER through CREATE (age-gated) |
| **Cognitive Complexity** | Low (ages 3-5: emotion face tapping) to High (ages 14-17: ethical dilemma design) |
| **Status** | ✅ Active — Production |
| **Path** | `apps/web/src/components/game/think-feel/` |

### B. Gameplay Analysis

**Core Loop:**
```
Regulation Anchor (Q1) → EQ Question → Feedback + Consequence → Reflection Gate (if needed) → Next Question
```

**Mechanics:**
- Consequence-based choices (NOT multiple choice) — each option shows what HAPPENS, not A/B/C/D labels
- qualityRank 0-3 evaluation (spectrum of helpfulness, never binary right/wrong)
- Emotion recognition via visual faces (ages 3-7)
- Scenario-based perspective-taking (ages 8+)
- Self-reflection prompts after each answer

**Session Arc:**
1. Q1: Mindfulness/regulation anchor (ALWAYS — no skip)
2. Q2: emotionalProximity='stranger' + lowest Bloom level (safe entry)
3. Q3+: Adaptive progression based on performance
4. Reflection Gate triggers after 2-3 consecutive less-helpful choices
5. Session ends with reflection moment

**Failure Handling:**
- Less-helpful choice → consequence shown ("When you grabbed the toy, your friend felt...") 
- No "Wrong!" language — child sees what HAPPENS from their choice
- Reflection gate activates after patterns of less-helpful choices
- Identity-affirming language even on struggle ("You're learning to notice feelings")

**Reflection Gate Usage:** Full 4-stage pipeline (Notice→Strategy→Transfer for premium)

**Metacognition Depth:** HIGH — explicit "what did you notice?" prompts, strategy selection, transfer to real-world

### C. Pedagogy Analysis

**How Learning Actually Happens:**
- Constructivist: child experiences consequences of emotional decisions, not told what's right
- ZPD maintained: adaptive engine keeps challenges just beyond current ability
- Regulation BEFORE relation (clinical principle): child must regulate before empathy questions

**Intrinsic Motivation Quality:** ★★★★★
- No points, badges, streaks
- Identity statements ("You ARE a careful feeler")
- Growth visible through self-comparison only

**Scaffolding Quality:** ★★★★☆
- Age-appropriate hint systems
- Bloom-level scaffolding (start at REMEMBER, progress to EVALUATE/CREATE)
- Missing: adaptive hint complexity based on struggle patterns

**Emotional Safety:** ★★★★★
- Banned word enforcement (no "wrong", "incorrect", "game over")
- Failure = data exploration
- Regulation anchor ensures child is emotionally ready

**Cognitive Load Handling:** ★★★★★
- Working memory limits enforced (3 choices ages 3-5, scaling to 10 for teens)
- Session length matches attention span per age band
- TTS auto-play for pre-readers (ages 3-7)

### D. Technical Analysis

**Architecture Quality:** ★★★★☆
- Pure engine functions (no React in logic)
- Clean separation: data/, engine/, ui/, types/, i18n/
- Port-driven storage access

**State Management:** React Context + custom hooks (useSessionEngine)

**Engine Quality:** ★★★★☆
- 6 session sequencing rules
- qualityRank evaluation
- Bloom progression strategy

**Test Quality:** ★★★★☆
- Mandatory 6-file test structure
- Content compliance scanning (banned words)
- Age band boundary testing

**i18n Readiness:** ★★★★☆ (6 languages: en, hi, es, de, fr, ar)

**Mobile Readiness:** ★★★☆☆
- Touch-friendly (60px buttons for ages 3-5)
- TTS integration for small screens
- Missing: gesture-based interactions, haptic feedback

### E. Risk Analysis

| Risk | Severity | Mitigation |
|------|----------|------------|
| Content repetition for heavy users | Medium | 6 sets/sub-skill/age-band mitigates |
| Emotion recognition accuracy across cultures | Medium | Localized scenario contexts |
| TTS dependency for ages 3-7 (failure = blocked) | High | Offline TTS cache needed |
| Reflection fatigue (too many reflection gates) | Low | 2-3 trigger threshold prevents over-triggering |
| Scenario staleness over time | Medium | Need AI-generated scenario rotation |

### F. Future Evolution

- **AI Emotion Coach:** Voice-first reflection conversations (with safety filters)
- **Parent Emotion Journaling:** Shared parent-child reflection moments
- **Peer Empathy Scenarios:** Multiplayer perspective-taking (age 11+)
- **Cultural Scenario Packs:** Regional emotional contexts (arranged marriages, collective cultures, etc.)
- **Therapist Integration:** CBT-style cognitive restructuring exercises

---

## MODULE 2: LOGIC DETECTIVES (LOGIC Pillar)

### A. Identity

| Field | Value |
|-------|-------|
| **Name** | Logic Detectives |
| **Pillar** | LOGIC — Think & Solve |
| **Tagline** | "I figure things out" |
| **Target Skills** | 17+ LOGIC sub-skills (sorting, patterns, deduction, causation, perspective shift, etc.) |
| **Target Age Bands** | 3-5, 5-7, 8-10, 11-13, 14-17 |
| **Bloom Levels** | REMEMBER through CREATE (age-gated) |
| **Cognitive Complexity** | Concrete puzzles (3-7) → Scenario-based reasoning (8-17) |
| **Status** | ✅ Active — Production |
| **Path** | `apps/web/src/components/game/logic-detectives/` |

### B. Gameplay Analysis

**Core Loop:**
```
Puzzle/Scenario Presentation → Child Interaction → Evaluation → Feedback → Progression
```

**Dual-Mode Design:**
1. **Puzzle Mode (ages 3-7):** Concrete visual puzzles — pattern recognition, sorting, sequencing
2. **Scenario Mode (ages 8-17):** Context-rich reasoning challenges — cause-effect analysis, argument evaluation

**Mechanics:**
- Visual pattern completion (drag-drop for young children)
- Multi-step logical reasoning (older children)
- Strategy-focused feedback ("You planned 3 steps ahead — strategic!")
- qualityRank evaluation based on reasoning depth, not just correctness

**Session Arc:**
- Regulation anchor → Puzzle/Scenario → Evaluation → Reflection if struggling → Next challenge

**Metacognition Depth:** MEDIUM-HIGH
- "What strategy did you use?" prompts
- "Is there another way?" challenges (ages 11+)
- Planning time tracked as metacognitive signal

### C. Pedagogy Analysis

**How Learning Actually Happens:**
- Discovery-based: child finds rules through interaction, not instruction
- Progressive complexity: one variable at a time (layering)
- Concrete→Abstract: Piaget-aligned transition from visual to hypothetical

**Intrinsic Motivation Quality:** ★★★★☆
- Detective narrative provides intrinsic purpose
- Missing: deeper narrative threading across sessions

**Scaffolding Quality:** ★★★★★
- Bloom-level progression within sub-skills
- Adaptive difficulty maintains ZPD
- Hint system with increasing specificity

### D. Technical Analysis

**Architecture Quality:** ★★★★☆
- Well-structured engine with evaluator, difficulty calculation, level-age gating
- Clean data co-location (questions inside module)
- Self-registration with ModuleRegistry

**Content Organization:** Strong — age-banded question files, thematic sets

**Test Quality:** ★★★★☆
- Engine logic tests, age band boundary tests, compliance tests
- Integration tests for full journey simulation

### E. Risk Analysis

| Risk | Severity | Mitigation |
|------|----------|------------|
| 17 sub-skills × 5 age bands = content explosion | High | AI generation pipeline needed |
| Abstract logic too early for concrete-operational children | Low | Hard age gates prevent |
| Puzzle fatigue (repetitive mechanics) | Medium | Varied game types per sub-skill |
| Difficulty cliff between age bands | Medium | Fallback system (hard set from previous band) |

### F. Future Evolution

- **Collaborative Logic:** Two-player puzzle solving (parent+child or peer+peer)
- **Logic Detective Narratives:** Multi-session mystery stories that require accumulated reasoning
- **Real-World Logic Bridge:** "Find a pattern in your house this week" challenges
- **AI-Generated Puzzles:** Procedural puzzle generation within validated schemas

---

## MODULE 3: LANGUAGEBEE (LOGIC+LIFE Cross-Pillar)

### A. Identity

| Field | Value |
|-------|-------|
| **Name** | LanguageBee |
| **Pillar** | LOGIC + LIFE (Cross-pillar) |
| **Tagline** | Language learning through cognitive engagement |
| **Target Skills** | Vocabulary acquisition, word recognition, recall, usage, sentence building |
| **Target Age Bands** | 8-10 primary (concrete operational) |
| **Learning Sequence** | Recognition → Recall → Usage → Confidence |
| **Status** | ✅ Active — Production |
| **Path** | `apps/web/src/components/game/languagebee/` |

### B. Gameplay Analysis

**Core Loop:**
```
Word Introduction → Flashcard Recognition → Meaning↔Word Matching → Sentence Building → Mastery
```

**5-Stage SRS (Spaced Repetition System):**
```
New → Learning → Practising → Remembering → Mastered
```

**Mastery Signal:** seen ≥3×, correct ≥2×, used in sentence ≥1×

**Mechanics:**
- Flashcard-based recognition (tap correct word)
- Meaning→Word matching (drag to connect)
- Sentence building (word ordering)
- Spaced repetition scheduling (review intervals based on performance)

**Session Arc:** Word introduction → practice → review of previous words → new words

### C. Pedagogy Analysis

**How Learning Actually Happens:**
- Multi-modal encoding (visual + auditory + kinesthetic)
- Spaced repetition (evidence-based retention)
- Context-rich usage (sentences, not isolated words)
- ≤4 working memory items per challenge (ages 8-10)

**Scaffolding Quality:** ★★★★☆
- Stage progression prevents skipping
- Review intervals adapt to performance
- Concrete vocabulary first (Tier-0 Foundation)

### D. Technical Analysis

**Architecture Quality:** ★★★★★
- Sophisticated SRS engine with configurable intervals
- `LanguageBeeStoragePort` interface for DI
- Clean state machine (5 stages with explicit transitions)
- Teacher custom word support via API

**Content Organization:** 
- Tier-0 Foundation Vocabulary prioritized
- Words map to EQ or LOGIC sub-skills (never standalone)

### E. Risk Analysis

| Risk | Severity | Mitigation |
|------|----------|------------|
| Vocabulary scope explosion across languages | High | Tier-0 priority system limits initial scope |
| SRS interval tuning across age bands | Medium | Configurable per age |
| Sentence building complexity for age 8 | Low | Working memory cap (4 items) enforced |
| Teacher custom words breaking compliance | Medium | API validation + admin review |

### F. Future Evolution

- **AI Word Generation:** Contextual vocabulary from current interests
- **Voice Recognition:** Pronunciation practice (ages 10+)
- **Cross-Language:** Bilingual vocabulary building
- **Narrative Vocabulary:** Words learned through story context

---

## MODULE 4: CREATIVE LAB (CREATIVITY Pillar — Scaffold)

### A. Identity

| Field | Value |
|-------|-------|
| **Name** | Creative Lab |
| **Pillar** | CREATIVITY — Explore & Generate |
| **Tagline** | "I see what others don't" |
| **Target Skills** | 6 sub-skills: Divergent, Reframing, Combination, Questioning, Narrative, Aesthetic |
| **Target Age Bands** | 3-17 (minAge varies by sub-skill) |
| **Status** | 🆕 Scaffold only — engine specs designed, no production code |
| **Path** | `apps/web/src/components/game/creative-lab/` |

### B. Planned Gameplay

**Game Concepts:**
- "10 Uses Challenge" (divergent thinking)
- "Flip the Story" (reframing)
- "Mashup Maker" (combinatorial imagination)
- "5 Whys" / "Question Ladder" (question generation)
- "Story Dice" / "Build-a-World" (narrative)
- "V1→V2→V3" (aesthetic iteration)

**Scoring (Internal):**
```
creativityScore: {
  fluency: count(ideas),
  flexibility: distinct_categories,
  originality: 1 - cos_sim(corpus_mean),
  elaboration: detail_level
}
```

**Unique Challenge:** Open-ended responses require AI evaluation (LLM with age-banded rubrics) + deterministic fallback.

### C. Risk Analysis

| Risk | Severity | Rationale |
|------|----------|-----------|
| AI evaluation dependency | HIGH | Open-ended creativity requires LLM scoring — offline fallback unclear |
| Subjectivity of creativity scoring | HIGH | No universal "correct" — needs careful rubric design |
| Age 3-5 creative expression (pre-literate) | MEDIUM | Need voice/drawing input, not text |
| Content generation for creativity prompts | LOW | Prompts are simpler than full scenarios |

### D. Implementation Priority

**Phase 1:** `CREATE_DIVERGENT` + `CREATE_NARRATIVE` (most testable, least AI-dependent)
**Phase 2:** `CREATE_REFRAMING` + `CREATE_COMBINATION` (moderate AI dependency)  
**Phase 3:** `CREATE_AESTHETIC` + `CREATE_QUESTIONING` (heaviest AI evaluation)

---

## MODULE 5: FOCUS ARENA (EXECUTION Pillar — Scaffold)

### A. Identity

| Field | Value |
|-------|-------|
| **Name** | Focus Arena |
| **Pillar** | EXECUTION — Plan & Finish |
| **Tagline** | "I make it happen" |
| **Target Skills** | 7 sub-skills: Initiation, Planning, Focus, Inhibition, Flexibility, Completion, Time Mgmt |
| **Target Age Bands** | 4-17 (minAge 4) |
| **Status** | 🆕 Scaffold only |
| **Path** | `apps/web/src/components/game/focus-arena/` |

### B. Planned Gameplay

**Game Concepts:**
- "60-Second Start" / "First Brick" (task initiation)
- "Quest Builder" / "Backwards from Friday" (planning)
- "Focus Arena" / "Pomodoro Pup" (sustained attention)
- "Stop! Go!" Stroop-style (impulse inhibition)
- "Rule Switch" / "Plan B" (cognitive flexibility)
- "Finisher Streak" / "Ship It" (follow-through)
- "Time Budget" / "Pace Yourself" (time awareness)

**Scoring (Internal):**
```
executionScore: {
  initiationLatencyMs: time_to_first_action,
  focusDurationMs: sustained_attention_time,
  completion: 0|1 (binary: did they finish?),
  pacingDelta: actual_time - estimated_time
}
```

**Unique Measurement:** Real behavioral signals (latency, duration, completion) — not self-report.

### C. Risk Analysis

| Risk | Severity | Rationale |
|------|----------|-----------|
| Attention measurement validity | HIGH | Browser-based attention tracking has noise |
| ADHD sensitivity | HIGH | Children with ADHD may be systematically penalized |
| Timer anxiety for young children | MEDIUM | Time pressure must be age-appropriate |
| Completion pressure | MEDIUM | Must not create shame around non-completion |

### D. Critical Design Constraints

- Initiation measurement must not create blank-page anxiety
- Focus metrics must account for legitimate breaks
- Completion tracking must celebrate partial progress
- ADHD/autism accommodations must be first-class (not afterthought)
- Timer visibility must be age-appropriate (hidden for 3-5, optional for 5-7)

---

## MODULE 6: QUEST BUILDER (Hybrid — Scaffold)

### A. Identity

| Field | Value |
|-------|-------|
| **Name** | Quest Builder |
| **Pillar** | Hybrid (Creative→Logic→Execution 3-mode loop) |
| **Tagline** | "Generate. Evaluate. Ship." |
| **Target Skills** | Cross-pillar integration |
| **Status** | 🆕 Scaffold only — ⚠️ No engine implemented |
| **Path** | `apps/web/src/components/game/quest-builder/` |

### B. Vision

The capstone module that integrates all 4 pillars in a single multi-session quest:
1. **Creative phase:** Brainstorm solutions
2. **Logic phase:** Evaluate and select best approach
3. **Execution phase:** Plan and complete the build

**Example Quest (ages 6-8):** "Help Bear Cross the River"
- Creative: brainstorm 5 ways across (3 min)
- Logic: pick best given materials, justify (3 min)
- Execution: 4-step drag-drop build, time-boxed (4 min)

### C. Risk Analysis

| Risk | Severity | Rationale |
|------|----------|-----------|
| Multi-session continuity | HIGH | Children must resume complex quests across days |
| Cross-module state management | HIGH | Quest state spans 3 different engine types |
| Age-appropriate complexity scaling | HIGH | Same quest structure must work for ages 4-17 |
| No engine exists yet | CRITICAL | Most architecturally complex module, least implemented |

---

## MODULE 7: CLOCK MASTER (Reference Implementation)

### A. Identity

| Field | Value |
|-------|-------|
| **Name** | Clock Master |
| **Pillar** | LOGIC + LIFE |
| **Status** | ✅ Reference implementation (MODULE_BIBLE canonical pattern) |
| **Path** | `apps/web/src/components/game/clock-master/` |

### B. Significance

Clock Master serves as the **golden reference** for module architecture. All new modules must follow its patterns:
- World-based progression (self-contained world definitions)
- Clean engine/data/ui separation
- Level-age gating with `LEVEL_MIN_AGE` map
- Integration with SessionEngine
- 566 tests across 6 mandatory test files

This module proves the architecture works at scale and provides copy-paste patterns for new module development.

---

## CROSS-MODULE ANALYSIS

### Module Maturity Matrix

| Module | Design | Implementation | Content | Tests | Mobile | i18n |
|--------|--------|---------------|---------|-------|--------|------|
| Think-Feel | ★★★★★ | ★★★★☆ | ★★★★☆ | ★★★★☆ | ★★★☆☆ | ★★★★☆ |
| Logic Detectives | ★★★★★ | ★★★★☆ | ★★★☆☆ | ★★★★☆ | ★★★☆☆ | ★★★★☆ |
| LanguageBee | ★★★★☆ | ★★★★★ | ★★★☆☆ | ★★★☆☆ | ★★★☆☆ | ★★★☆☆ |
| Creative Lab | ★★★★☆ | ★☆☆☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ |
| Focus Arena | ★★★★☆ | ★☆☆☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ |
| Quest Builder | ★★★☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ | ☆☆☆☆☆ |
| Clock Master | ★★★★★ | ★★★★★ | ★★★★★ | ★★★★★ | ★★★☆☆ | ★★★★☆ |

### Content Density Gap Analysis

| Module | Required Sets (min) | Estimated Current | Gap |
|--------|--------------------:|------------------:|----:|
| Think-Feel (10 sub-skills × 5 bands × 6 sets) | 300 | ~150 | 50% |
| Logic Detectives (17 sub-skills × 5 bands × 6 sets) | 510 | ~200 | 61% |
| LanguageBee | Variable (word-based) | ~100 words | TBD |
| Creative Lab (6 sub-skills × 5 bands × 6 sets) | 180 | 0 | 100% |
| Focus Arena (7 sub-skills × 5 bands × 6 sets) | 210 | 0 | 100% |

**Total content gap: ~60-70% of minimum required content is NOT YET authored.**

---

*Continue to: [Age Band & Developmental Audit](INTELLIGENCE_REPORT_AGE_BANDS.md)*
