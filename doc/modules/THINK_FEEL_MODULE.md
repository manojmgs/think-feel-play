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
  scenario: LocalizedString;        // The scene/story (en + hi + es)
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
| 330 sets (11 skills × 5 bands × 6 sets) | ~15 sets | ~315 sets |
| 1,650 questions | ~75 questions | ~1,575 questions |

**Priority:** Generate EQ_EMOTION_AWARENESS and EQ_SELF_REGULATION sets first (most foundational).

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
- [ ] All LocalizedString have en + hi + es
- [ ] No banned words in any content
- [ ] Module doc (this file) matches implementation
