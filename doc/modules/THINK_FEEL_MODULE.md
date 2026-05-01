# Think-Feel Module — Pedagogical & Technical Guide

> **Module:** Think-Feel | **Pillar:** EQ (Emotional Intelligence) | **Status:** ✅ Active
> **Path:** `apps/web/src/components/game/think-feel/`

---

## 1. Purpose & Pillar Mapping

Think-Feel is the social-emotional learning (SEL) engine of pequeMente. It teaches children to **identify, understand, regulate, and express emotions** through consequence-based scenario exploration.

**Pillar:** EQ — Emotional Intelligence  
**Game Mode:** Think & Feel  
**Icon:** 💜 | **Color:** `#9333EA`

**Why it matters:**
- Emotional intelligence is the strongest predictor of life satisfaction, relationship quality, and workplace success
- Children who cannot name emotions cannot regulate them (the "Name It to Tame It" principle)
- SEL skills protect against anxiety, depression, and behavioural problems
- The earlier EQ education begins, the more protective it becomes

---

## 2. Sub-Skills (11 EQ Sub-Skills)

| Sub-Skill | ID | Min Age | Dev Tier | WM Load | Description |
|-----------|----|---------|----------|---------|-------------|
| Mindfulness | EQ_MINDFULNESS | 3 | 1 | 1 | Present-moment awareness, body scan, breathing |
| Emotion Awareness | EQ_EMOTION_AWARENESS | 3 | 1 | 1 | Name & identify emotions in self/others |
| Self-Awareness | EQ_SELF_AWARENESS | 3 | 2 | 2 | Internal mirror — triggers, strengths, identity |
| Emotion Understanding | EQ_EMOTION_UNDERSTANDING | 3 | 2 | 2 | Why emotions arise, cause-effect of feelings |
| Self-Regulation | EQ_SELF_REGULATION | 3 | 2 | 2 | Calm-down strategies, impulse control |
| Empathy | EQ_EMPATHY | 3 | 2 | 2 | Perspective-taking, shared feeling |
| Social Skills | EQ_SOCIAL_SKILLS | 3 | 2 | 2 | Sharing, turn-taking, cooperation |
| Conflict Resolution | EQ_CONFLICT_RESOLUTION | 3 | 3 | 3 | Apology, repair, negotiation |
| Relationships | EQ_RELATIONSHIPS | 3 | 3 | 2 | Friendship, boundaries, trust |
| Ethics | EQ_ETHICS | 3 | 3 | 3 | Fairness, moral reasoning, values |
| Resilience | EQ_RESILIENCE | 3 | 3 | 2 | Growth mindset, bouncing back, help-seeking |

---

## 3. How Think-Feel Helps a Child (Pedagogical Deep Dive)

### Ages 3-5: The Feelings Foundation
- **What happens:** Child learns the 4 core emotions (happy, sad, angry, scared) through picture-based scenarios
- **Cognitive stage:** Pre-operational — cannot hold two emotions simultaneously
- **Key skill:** "Name it to Tame it" — just identifying the emotion is the entire achievement
- **Brain impact:** Builds neural pathways between the amygdala (emotion center) and prefrontal cortex (naming center)
- **Parent benefit:** Child begins using emotion words instead of tantrums

### Ages 5-7: Emotions Have Reasons
- **What happens:** Child connects events to emotions ("Dev fell → hurts → sad") and learns basic regulation strategies
- **Cognitive stage:** Transitional — beginning to understand that others feel differently
- **Key skill:** The "because" — "I feel angry BECAUSE..." vs just "I feel angry"
- **Brain impact:** Strengthens cause-effect emotional reasoning, the foundation of empathy
- **Parent benefit:** Child can explain why they're upset, not just that they're upset

### Ages 8-10: The Social Complexity Leap
- **What happens:** Mixed emotions, peer pressure scenarios, empathy under complexity
- **Cognitive stage:** Concrete operational — can hold two emotions simultaneously
- **Key skill:** Social comparison management — "My friend got higher grades, and that's OK"
- **Brain impact:** Develops Theory of Mind at a social level — understanding group dynamics
- **Parent benefit:** Child navigates school friendships with increasing independence

### Ages 11-13: Identity & Pressure
- **What happens:** Emotional triggers, digital ethics, identity vs. peer approval, consent basics
- **Cognitive stage:** Transition to formal — abstract emotions (ambivalence, nostalgia)
- **Key skill:** Help-seeking as strength, not weakness
- **Brain impact:** Builds metacognitive emotional loops — thinking about why they feel what they feel
- **Parent benefit:** Child can manage peer pressure and social media challenges

### Ages 14-17: Values & Advanced Empathy
- **What happens:** Ethical dilemmas, relationship consent, mental health awareness, cultural empathy
- **Cognitive stage:** Formal operational — abstract moral reasoning
- **Key skill:** Value-based decision making under social pressure
- **Brain impact:** Consolidates self-regulation under stress as an automatic response
- **Parent benefit:** Teenager has tools for the hardest emotional challenges ahead

---

## 4. Question Schema

```typescript
interface ScenarioQuestion {
  id: string;                       // 'tf-emoaware-35-s1-q1'
  subSkillId: string;               // 'EQ_EMOTION_AWARENESS'
  ageBand: AgeBand;
  setId: string;
  setIndex: number;                 // 1-5 within set
  scenario: LocalizedString;        // The scene/story (en + hi + es + fr + ar + de)
  choices: ScenarioChoice[];        // Max: 3(3-5), 4(5-7), 5(8+)
  reflection?: LocalizedString;     // Post-answer growth message
  pedagogyTags?: string[];
}

interface ScenarioChoice {
  id: string;
  text: LocalizedString;
  qualityRank: 0 | 1 | 2 | 3;     // NEVER isCorrect
  consequence: LocalizedString;     // What happens if child chooses this
}
```

---

## 5. Session Architecture

1. **Mindfulness Anchor:** 30-second breathing exercise (bubble animation) before any EQ session
2. **Set Selection:** `QuestionSetSelector.selectWithProgression()` picks the next unplayed set
3. **5 Questions:** Presented sequentially within the set (themed narrative flow)
4. **After each answer:** Consequence shown (not "right/wrong") + optional reflection
5. **Set Complete:** Reflection gate — "What did you notice about your feelings today?"
6. **Advance/Fallback:** Based on `AgeBandAdvisor` performance analysis

---

## 6. Age Band Matrix

| Feature | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 |
|---------|-----|-----|------|-------|-------|
| Max choices | 3 | 4 | 4 | 5 | 5 |
| Scenario type | concrete_visible | concrete_story | social_scenario | interpersonal | abstract_reflective |
| Text input | ❌ | ❌ | Optional | ✅ | ✅ |
| TTS mode | Always on | On by default | Optional | Off | Off |
| Mixed emotions | ❌ | ❌ | ✅ | ✅ | ✅ |
| Reflection type | Emoji pick | Short sentence | Written reflection | Journal prompt | Meta-reflection |

---

## 7. Content Coverage

| Target | Current | Gap |
|--------|---------|-----|
| 250 sets (10 sub-skills × 5 bands × 5 sets) | **250 sets ✅** | 0 |
| 1,250 questions | **1,250 questions ✅** | 0 |
| All 6 languages (en, es, fr, ar, hi, de) | **All 6 languages ✅** | 0 |

**Status:** Full coverage achieved via `eqDimensionedQuestions.ts` + expanded `SUBSKILL_TOPICS_BY_BAND` (25 topics × 50 cells).
Each set of 5 questions draws from a distinct 5-topic slice, ensuring no topic repetition within or across sets for the same sub-skill × band.

---

## 8. Data Architecture

```
think-feel/data/
├── sets/
│   └── index.ts                    → QUESTION_SET_DEFINITIONS export
├── emotionAwarenessQuestions.ts
├── selfAwarenessQuestions.ts
├── emotionUnderstandingQuestions.ts
├── selfRegulationQuestions.ts
├── empathyQuestions.ts
├── socialSkillsQuestions.ts
├── conflictResolutionQuestions.ts
├── relationshipsQuestions.ts
├── ethicsQuestions.ts
├── resilienceQuestions.ts
└── index.ts                        → aggregator
```

### 8.1 Localization Architecture

Think-Feel now uses **module-owned content localization**.

| Layer | Ownership | Path | Notes |
|------|-----------|------|-------|
| App shell / language picker | App-level | `apps/web/src/i18n/languageRegistry.ts` | Registers supported base languages and regional fallback (`fr-CA → fr → en`) |
| App UI strings | App-level | `apps/web/src/locales/` | Shared chrome/buttons used across modules |
| Think-Feel consequence content | **Module-level** | `apps/web/src/components/game/think-feel/i18n/index.ts` | Canonical resolver for EQ consequence questions |
| Think-Feel dimensioned EQ pool | **Module-level** | `apps/web/src/components/game/think-feel/data/eqDimensionedQuestions.ts` | Generated with full localized fields |

**Supported base languages (April 2026):** `en`, `es`, `fr`, `ar`, `hi`, `de`

**Resolution order for Think-Feel content:**
1. Module translation pack for requested locale/base language
2. Inline `LocalizedString` on canonical question data
3. English fallback

This keeps **module content inside the module** while still allowing the app shell to own global UI strings.

---

## 9. Key Pedagogy Rules (Non-Negotiable)

1. **Validate before strategy:** Always acknowledge the emotion before offering a tool
2. **Never correct an emotion:** "Tell me more about that feeling" not "That's not the right feeling"
3. **Consequence framing:** "What might happen next?" not "That's wrong"
4. **Identity language:** "You are a kind thinker" not "Good answer"
5. **Regulate before Reason:** Mindfulness anchor before every session
6. **No shame:** qualityRank:0 consequence is educational, never punitive

---

## 10. Engine Contracts

| File | Purpose |
|------|---------|
| `engine/evaluator.ts` | Pure scoring: maps choice → qualityRank |
| `engine/gating.ts` | Age-band safety gating, MIN_SETS=6 |
| `engine/index.ts` | Barrel export |

---

## 11. Pre-Ship Checklist

- [ ] 6+ complete sets per sub-skill per eligible age band
- [ ] `content.compliance.test.ts` — PASSES
- [ ] `pedagogyRules.compliance.test.ts` — PASSES
- [ ] `ageBand.test.ts` — no age boundary violations
- [ ] `engine.test.ts` — evaluator pure function tests pass
- [ ] `questionSetContinuity.integration.test.ts` — non-repetition verified
- [ ] Think-Feel content resolver supports `en | es | fr | ar | hi | de`
- [ ] Dimensioned EQ pool has localized strings for `en + hi + es + fr + ar + de`
- [ ] No banned words in any content
- [ ] Module doc (this file) matches implementation

---

## 12. Teaching-Band Progression Architecture

> **Added April 2026.** Governs how a child moves between age bands in response to performance.

### Design Principles

| Principle | Implementation |
|-----------|---------------|
| Teaching band ≠ biological band | Child starts at bio-band; may be promoted/demoted silently |
| 5-set randomness buffer | Never demote on fewer than 5 completed sets in the band |
| 3-of-5 demotion gate | ≥3 "failed" sets (avgQualityRank > 1.5) in a 5-set window → demote |
| Promotion dual-gate | 70% band coverage + ≥3 constructive reflection exits → promote |
| Cooldowns | 48h post-demotion; 24h post-promotion (prevents bounce) |
| Child is NEVER told | Band changes are invisible to the child |
| Parent language | Promotions → "ready for deeper thinking!" — Demotions → "deepening foundations" |

### Data Flow

```
Session ends
   ↓
useBandProgression.recordSetCompletion(profileId, SetCompletionInput)
   ↓
LocalBandProgressStore.recordSetCompletion()  → sliding window: last 5 SetQualityRecord[]
   ↓
BandPromotionStrategy.evaluate(profileId, completedSetIds)
   │   evaluateDemotion() — 3-of-5 sliding window check
   │   evaluatePromotion() — coverage + constructive-exits check
   ↓
BandAction: 'continue' | 'promote' | 'demote'
   ↓
BandPromotionStrategy.applyBandAction() → saves new currentBand to LocalBandProgressStore
   ↓
Next session picks up new teaching band via useBandProgression.getTeachingBand()
```

### Files

| Layer | File | Role |
|-------|------|------|
| Port | `packages/shared/src/ports/IBandProgressStore.ts` | `BandProgressState`, `SetQualityRecord` types + port |
| Strategy | `packages/pedagogy/src/strategies/BandPromotionStrategy.ts` | Pure promotion/demotion logic |
| Frontend adapter | `apps/web/src/infra/LocalBandProgressStore.ts` | localStorage offline-first |
| Backend adapter | `apps/api/src/infra/repositories/SequelizeBandProgressStore.ts` | MariaDB source of truth |
| DB model | `apps/api/src/models/BandProgress.ts` | Sequelize model |
| Migration | `db/migrations/020_create_band_progress.sql` | MariaDB DDL |
| Frontend hook | `apps/web/src/hooks/useBandProgression.ts` | Session lifecycle integration |
| Tests | `packages/pedagogy/src/strategies/__tests__/BandPromotionStrategy.test.ts` | 8 unit tests |

### Set Resumption Policy

**When a child returns to an unfinished set:** → **CONTINUE the in-progress set.**

*Psychologist rationale:*  
Context-switching has a cognitive cost. The child built an emotional schema during the first visit — switching them to a fresh set resets that schema and adds unnecessary working-memory load. Resumption respects the child's attention investment and reduces frustration.

*Mechanism:* `QuestionSetSelector.resumeOrAssign()` checks `ISetProgressStore.getActiveSetProgress()` first. If `status === 'in-progress'`, the same set resumes from `currentIndex`.

*Only exception:* If the in-progress set's definition is removed (extreme edge case), a new set is assigned.

### Parent Dashboard Integration

After every session, `GET /api/v1/dashboard/:profileId/eq` returns an `EQDashboardSummary`:
- `subskillCoverage` — which of 10 sub-skills were practiced this week
- `qualityTrend` — 4-week quality trend chart
- `reflectionMoments` — count + constructive exits
- `bandJourney` — human-readable description (never raw band string)
- `wowMoments` — positive milestones: `new_subskill | quality_leap | promoted | streak`

Service: `apps/api/src/application/services/EQDashboardService.ts`


