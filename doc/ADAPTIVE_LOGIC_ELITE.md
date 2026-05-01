# Adaptive Logic Elite — Architecture Document

> **Version:** 2.0 | **Status:** Implemented | **Date:** April 2026
>
> Transforms pequeMente from rule-based adaptive → predictive + personalized + self-improving.

---

## 🧠 Vision: From Smart to Thinking

| Capability | Before (v1) | After (v2 Elite) |
|---|---|---|
| Difficulty Adaptation | Static thresholds | Dynamic 4-zone model |
| Skill Tracking | Sub-skill level (coarse) | Micro-skill graph (atomic) |
| Personalization | Age + performance | Learner profiles (cognitive/behavioral/emotional) |
| Intervention | Reflection gate only | Multi-strategy intervention engine |
| Learning Path | Reactive (rule-based) | Predictive (NBQ scoring) |
| Promotion | Climax set required | Predictive readiness detection |
| Self-Improvement | None | Data feedback loop |
| Parent Communication | Accuracy % | Explainable AI insights |
| Engagement Detection | None | Real-time signal processing |
| Confidence Assessment | None | Multi-factor confidence scoring |

---

## 📐 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        CHILD INTERACTION (UI Layer)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│  Taps · Pauses · Option Exploration · Hints · Time · Answer Changes         │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │ InteractionEvent[]
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    SIGNAL CAPTURE LAYER                                      │
│  ┌─────────────────────────┐  ┌──────────────────────────────────────────┐ │
│  │ Engagement Intelligence │  │ Confidence Scorer                        │ │
│  │ • rage-tap detection    │  │ • confident-correct / lucky-guess        │ │
│  │ • rapid-tap detection   │  │ • confused-correct / struggling          │ │
│  │ • accuracy drop         │  │ • multi-factor: speed + exploration +    │ │
│  │ • long-pause            │  │   independence + decisiveness            │ │
│  │ • exit-attempt          │  └──────────────────────────────────────────┘ │
│  └─────────────────────────┘                                                │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │ EngagementState + ConfidenceScore[]
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    LEARNER PROFILE ENGINE                                    │
│  ┌──────────────┐  ┌──────────────────┐  ┌────────────────────────────┐   │
│  │ Cognitive    │  │ Behavioral       │  │ Emotional                  │   │
│  │ • fast/slow  │  │ • impulsive/     │  │ • frustration tolerance    │   │
│  │ • pattern/   │  │   reflective     │  │ • confidence level         │   │
│  │   step       │  │ • persistent/    │  │ • engagement drop rate     │   │
│  │              │  │   gives-up       │  │                            │   │
│  └──────────────┘  └──────────────────┘  └────────────────────────────┘   │
│  → Archetype: "Careful Thinker" | "Quick Explorer" | etc.                   │
│  → Needs: ["slow_down_prompts", "challenge_boost"]                          │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │ LearnerProfile
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    MICRO-SKILL GRAPH                                         │
│                                                                             │
│  EQ_EMPATHY                                                                 │
│   ├─ recognize_emotion (REMEMBER)                                           │
│   ├─ understand_cause (UNDERSTAND)                                          │
│   ├─ predict_impact (APPLY)                                                 │
│   └─ choose_response (ANALYZE)                                              │
│                                                                             │
│  Diagnosis: "Child struggles with predicting emotional consequences"         │
│  (NOT: "Child is weak in empathy")                                          │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │ MicroSkillDiagnosis
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    ADAPTIVE ZONE ENGINE                                      │
│                                                                             │
│  Zone 1: COMFORT      (> 85%) → increase challenge                          │
│  Zone 2: LEARNING     (60-85%) → optimal (stay)                             │
│  Zone 3: STRUGGLE     (35-60%) → scaffold                                   │
│  Zone 4: FRUSTRATION  (< 35%) → simplify immediately                        │
│                                                                             │
│  Dynamic thresholds: shift based on last 5-10 interactions                  │
│  Age-adjusted: younger children get wider "learning" zone                    │
│  Incorporates: confidence scoring + accuracy (not just accuracy alone)       │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │ ZoneAssessment
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    NEXT BEST QUESTION ENGINE (NBQ)                           │
│                                                                             │
│  score(question) =                                                          │
│    skillGapWeight      × 0.30  (micro-skill gap)                            │
│    + bloomGapWeight    × 0.20  (Bloom level match)                          │
│    + engagementWeight  × 0.20  (zone-based prediction)                      │
│    + noveltyWeight     × 0.15  (not recently seen)                          │
│    − confidencePenalty × 0.15  (avoid frustration)                          │
│                                                                             │
│  → Picks highest score: "Best question for THIS child at THIS moment"       │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │ NBQCandidate (ranked)
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    INTERVENTION ENGINE                                       │
│                                                                             │
│  Trigger              → Action                                              │
│  repeated mistakes    → simplify + scaffold                                 │
│  fast wrong answers   → slow-down prompt                                    │
│  frustration signals  → switch context                                      │
│  boredom             → increase challenge                                   │
│  rage tapping        → pause + encouragement                                │
│                                                                             │
│  Profile-aware: tailors message to learner archetype                        │
│  Rate-limited: max 4 per session with cooldowns                             │
│  Example: "Let's think slowly together 🤔"                                 │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │ InterventionStrategy | null
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    QUESTION DELIVERY                                         │
│  (SessionEngine → UI)                                                       │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │ AnswerRecord + engagement signals
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    DATA FEEDBACK LOOP (Self-Learning)                        │
│                                                                             │
│  Tracks globally:                                                           │
│    • Which questions cause failure across children                           │
│    • Which patterns lead to improvement                                     │
│    • Which interventions are effective                                       │
│                                                                             │
│  System learns:                                                             │
│    IF kids fail pattern X → reduce difficulty → add scaffold → reorder       │
│                                                                             │
│  Over time: system becomes smarter than its initial design                  │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │ SystemLearning
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    PREDICTIVE PROMOTION                                      │
│                                                                             │
│  if predicted_success(next_band) > 75%  →  early promotion                  │
│                                                                             │
│  ReadinessScore = microSkillCoverage + confidenceAvg                        │
│                 + zoneStability + progressionSpeed + bloomReadiness          │
│                                                                             │
│  Guard rails: min 3 sets completed, min 3 sessions analyzed                 │
└────────────────────────┬────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    EXPLAINABILITY ENGINE (Parent Dashboard)                  │
│                                                                             │
│  "Your child struggles with planning ahead"                                 │
│  "Improved emotional prediction by 30%"                                     │
│  "Thinks carefully but needs encouragement with harder challenges"           │
│                                                                             │
│  Parent Report = Insights + Skill Narratives + Recommendations              │
│  → Converts engagement into subscription                                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Module Inventory

| Module | Path | Responsibility |
|--------|------|---------------|
| Micro-Skill Graph | `src/micro-skill-graph/` | Atomic skill decomposition + dependency graph |
| Confidence Scoring | `src/confidence-scoring/` | Multi-factor confidence classification |
| Learner Profile | `src/learner-profile/` | Dynamic cognitive/behavioral/emotional profiling |
| Adaptive Zones | `src/adaptive-zones/` | 4-zone dynamic model replacing static thresholds |
| NBQ Engine | `src/nbq-engine/` | Multi-factor question scoring + ranking |
| Intervention | `src/intervention/` | Situation → action mapping with rate limiting |
| Engagement Intelligence | `src/engagement-intelligence/` | Real-time behavioral signal detection |
| Predictive Promotion | `src/predictive-promotion/` | Early band readiness prediction |
| Data Feedback Loop | `src/data-loop/` | System self-improvement from aggregate data |
| Explainability | `src/explainability/` | Human-readable parent insights |
| Mission Engine | `src/mission-engine/` | Content generation specification |

---

## 🔗 Dependency Graph

```
                    ┌──────────────┐
                    │ Engagement   │ (leaf — no deps)
                    │ Intelligence │
                    └──────┬───────┘
                           │
┌──────────────┐           │         ┌──────────────┐
│ Confidence   │ (leaf)    │         │ Micro-Skill  │ (leaf)
│ Scorer       │           │         │ Graph        │
└──────┬───────┘           │         └──────┬───────┘
       │                   │                │
       ▼                   ▼                ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ Adaptive     │   │ Learner      │   │ Predictive   │
│ Zone Engine  │   │ Profile      │   │ Promotion    │
└──────┬───────┘   └──────┬───────┘   └──────────────┘
       │                   │
       ▼                   ▼
┌──────────────┐   ┌──────────────┐
│ Intervention │   │ NBQ Engine   │
│ Engine       │   │              │
└──────┬───────┘   └──────┬───────┘
       │                   │
       └─────────┬─────────┘
                 ▼
       ┌──────────────────┐
       │ AdaptiveEngine   │ (orchestrator)
       │ SessionEngine    │
       └─────────┬────────┘
                 │
                 ▼
       ┌──────────────────┐       ┌──────────────────┐
       │ Data Feedback    │       │ Explainability   │
       │ Loop             │       │ Engine           │
       └──────────────────┘       └──────────────────┘
```

---

## 🎯 Integration Strategy

### Progressive Enhancement (Backward Compatible)

All new Elite v2 fields are **optional** on existing types:

```typescript
// AdaptiveInput — v1 fields still work, v2 adds optional enrichment
interface AdaptiveInput {
  readonly user: UserState;       // unchanged
  readonly skills: SkillState;    // unchanged
  readonly session: SessionContext; // unchanged
  readonly history: HistoryEntry[];  // unchanged

  // v2 (optional)
  readonly confidenceScores?: ConfidenceScore[];
  readonly learnerProfile?: LearnerProfile;
  readonly zoneState?: ZoneState;
  readonly engagementState?: EngagementState;
}
```

### Feature Flag: `useNBQ`

```typescript
interface AdaptiveEngineConfig {
  // ... existing config ...
  /** Enable Next Best Question engine (replaces priority chain) */
  readonly useNBQ?: boolean;
  /** Enable engagement intelligence */
  readonly useEngagementIntelligence?: boolean;
  /** Enable predictive promotion */
  readonly usePredictivePromotion?: boolean;
}
```

When `useNBQ = true`, the NBQ engine replaces the 4-strategy priority chain.
When `false` (default), existing behavior is preserved.

---

## 🧪 Testing Strategy

Each module ships with its own `__tests__/` folder:

| Module | Test Focus |
|--------|-----------|
| ConfidenceScorer | Category classification accuracy |
| MicroSkillGraph | Graph building, prerequisite checking |
| LearnerProfile | Archetype derivation, need detection |
| AdaptiveZones | Zone transitions, dynamic thresholds |
| NBQ Engine | Score computation, ranking |
| Intervention | Trigger detection, rate limiting |
| Engagement Intelligence | Signal detection thresholds |
| Predictive Promotion | Readiness scoring, guard rails |
| Data Feedback Loop | Question flagging, pattern discovery |
| Explainability | Insight generation, narrative building |

---

## 📊 Data Flow: Single Question Lifecycle

```
1. UI serves question
2. Child interacts → InteractionEvent[] collected by UI
3. Child submits answer → AnswerSubmission (includes interactionEvents)
4. SessionEngine receives submission:
   a. ConfidenceScorer.score(metrics) → ConfidenceScore
   b. EngagementIntelligence.processEvent(events) → EngagementState
   c. AdaptiveZoneEngine.assess(scores, accuracy) → ZoneAssessment
   d. InterventionEngine.evaluate(zone, signals, profile) → Strategy?
5. AnswerRecord stored with confidence + engagement signals
6. SessionEngine calls nextQuestion():
   a. Build enriched AdaptiveInput (v2 fields populated)
   b. If useNBQ:
      - NBQEngine.selectNext(candidates, context) → best question
   c. Else:
      - Priority chain: spacing → weakness → coverage → age-band → ZPD
   d. Return QuestionDelivery + interventions
7. After session ends:
   a. LearnerProfileEngine.updateProfile(history, scores)
   b. PredictivePromotionEngine.predict(readiness)
   c. ExplainabilityEngine.generateInsights(profile, mastery)
8. Periodically (async, batch):
   a. DataFeedbackLoop.generateLearnings(stats)
   b. System actions applied (flag/reorder/adjust)
```

---

## 🛡️ Safety Guards

| Guard | Rule |
|-------|------|
| Intervention rate limit | Max 4 per session, 60s cooldown per type |
| Zone transition stability | Must be in zone 60s to be "stable" |
| Predictive promotion | Min 3 sets + 3 sessions before early promote |
| Confidence thresholds | Minimum 3 data points before zone assessment |
| Engagement detection | Sliding window, configurable thresholds |
| Profile confidence | Scales from 0.2 (new) to 0.9 (30+ sessions) |
| NBQ fallback | Falls back to priority chain if no candidates |

---

## 🚀 Rollout Phases

### Phase 1: Signal Collection (Immediate)
- ✅ Confidence scoring on every answer
- ✅ Engagement signal detection
- ✅ Micro-skill tagging in question data

### Phase 2: Intelligence Layer
- ✅ Learner profile building after sessions
- ✅ Adaptive zone engine replacing static ZPD thresholds
- ✅ Intervention engine for dynamic strategy switching

### Phase 3: Optimization
- ✅ NBQ scoring system for question selection
- ✅ Predictive promotion for fast learners

### Phase 4: Self-Improvement
- ✅ Data feedback loop for system learning
- ✅ Explainability engine for parent dashboard
- ✅ Intervention effectiveness tracking

---

## 📝 Design Principles

1. **Pure functions**: All engines are stateless. State is passed in, decisions are returned.
2. **No I/O in domain**: Engines never read/write to storage or network.
3. **Progressive enhancement**: All v2 features are opt-in via optional fields.
4. **Child-first**: Every intervention prioritizes emotional safety (NEVER "wrong").
5. **Explainable**: Every decision includes a human-readable `reason`.
6. **Data-driven**: Thresholds are configurable, not hardcoded.
7. **Age-aware**: All engines respect cognitive load limits per age band.

