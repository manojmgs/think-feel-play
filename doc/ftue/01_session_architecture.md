# Session Architecture & Adaptive Engine
**Source:** `THINKING_OS_DESIGN_MASTER.md §6, §7, §8` | **Status:** Binding

---

## The Universal Rule

> **REGULATE BEFORE YOU RELATE**
> Every session. Every age band. No exceptions.
> A dysregulated child literally cannot access empathy circuits.

---

## Session Arc

```
ARRIVE → REGULATE → CONNECT → CHALLENGE → REFLECT
```

---

## Session Blueprint by Age Band

### 3–5 Tiny Explorers
```
Q1: Mindfulness/regulation (ALWAYS first)
Q2: Core EQ topic (rotating)
Q3: Social application of same topic
─────────────────────────────────────────
Maximum 3 questions per session
Attention window: 3–7 minutes
```

### 5–7 Early Explorers
```
Q1: Mindfulness anchor
Q2–Q3: EQ topic pair (same skill)
Q4: Simple reflection moment
─────────────────────────────────────────
Maximum 4 questions
```

### 8–10 Young Thinkers
```
Q1: Mindfulness anchor
Q2–Q3: EQ topic pair (rising complexity)
Q4: Cross-topic transfer question
Q5: Reflection moment
─────────────────────────────────────────
Maximum 5 questions
```

### 11–13 & 14–17
```
Q1: Mindfulness anchor
Q2–Q4: EQ topic cluster (same theme)
Q5: Cross-topic or perspective challenge
Q6: Reflection + real-world application
─────────────────────────────────────────
Maximum 6 questions
```

---

## Adaptive Engine — Decision Priority

Checked in order on every `nextQuestion()` call:

| Priority | Strategy | Trigger | Output |
|---|---|---|---|
| 1 | Spaced Repetition | Mastered skill overdue for review | Review that skill |
| 2 | Weakness Focus | Accuracy < 60% on a skill | Drill at ZPD difficulty |
| 2.5 | Bloom Progression | Lowest unmastered Bloom level for skill | Serve that Bloom level |
| 3 | Coverage | Skills not yet touched this session | Rotate to uncovered skill |
| 4 | ZPD (default) | None of above triggered | Continue current skill, adjust difficulty |

---

## ZPD Configuration

```
Comfort zone:     accuracy > 85%  → increase challenge
ZPD sweet spot:   accuracy 55–85% → maintain (optimal learning)
Frustration zone: accuracy < 55%  → decrease challenge
Target accuracy:  70%
```

---

## Randomizer Rules

```typescript
getNextQuestion(childProfile) {
  // Rule 1: Never repeat same context twice in a row
  exclude: lastQuestion.context

  // Rule 2: Rotate perspectives across session
  prioritize: perspectiveNotSeenThisSession

  // Rule 3: Emotional proximity follows regulation state
  if (childRegulationScore < 3) {
    serve: proximity === 'stranger'   // safe distance
  } else {
    serve: proximity === 'friend' | 'family'
  }

  // Rule 4: Topic rotation
  exclude: lastTwoTopics

  // Rule 5: Session start rules
  if (sessionQuestionIndex === 0) serve: mindfulnessQuestion
  if (sessionQuestionIndex === 1) serve: proximity === 'stranger'
}
```

---

## The Reflection Gate

### When It Fires
On any wrong answer or low-helpfulness choice (score 1–2).

### Three-Exit Gate

```
Wrong / Low helpfulness answer
              ↓
       Reflection Gate
   (warm, positive framing)
              ↓
    ┌─────────┼──────────┐
    ↓         ↓          ↓
 RETRY    MICRO-      DEDICATED
          LESSON       COURSE
(hint    (30–60s      (deep dive
shown)   animation)    redirect)
```

### Gate Language — Three-Step Formula

```
STEP 1: VALIDATE the child's choice
"That's one way to think about it..."

STEP 2: REFRAME without shame
"Bear tried something different — look what happened..."

STEP 3: INVITE curiosity
"Want to see how Bear felt better?"
```

### Gate Language by Age Band

| Age | Language |
|---|---|
| 3–5 | "Ooh! Want to see what Teddy does? Let's watch together! 🐻" |
| 5–7 | "Good thinking! There's another idea too — want to find out?" |
| 8–10 | "Interesting choice. Here's what happened when Maya tried something different..." |
| 11–13 | "That's a real way people handle it. Check out how this plays out..." |
| 14–17 | "Valid perspective. Here's another angle worth considering." |

---

## Band Movement Logic

### Upgrade (topic level)
3 consecutive helpfulness scores of 4–5 on the **same topic** → promote that topic's proximity/perspective up.

### Full Band Upgrade
80% of topics at current band showing mastery → shift default band up one level.

### Band Down
Wrong/low-helpfulness answer → Reflection Gate fires → topic steps back in proximity.
Pattern across 2+ topics → full band steps down one level.

### Band-Down Language (NEVER shame)
```
❌ NEVER: "Let's try something easier"
❌ NEVER: "Let's go back to basics"
✅ ALWAYS: "Let's look at this a different way"
✅ ALWAYS: "Here's how Bear thinks about it first..."
```

---

## SessionEngine in Demo Mode

Demo sessions MUST use the real `SessionEngine`. No static question lists. No engine bypass.

```typescript
// Demo session config:
const demoSession = SessionEngine.create({
  contentProvider: new ContentProviderAdapter({
    registry: contentRegistry,
    ageBand: demoProfile.ageGroup,
    startAtStranger: true,           // enforce proximity rules
    startWithMindfulness: true,      // regulate before relate
    maxQuestions: 3,                 // demo arc
  }),
  masteryStore: new DemoLocalMasteryStore(demoProfile.id),  // localStorage adapter
  eventSink: new DemoEventSink(demoProfile.id),             // localStorage, not MariaDB
});
```

This is non-negotiable. The demo must show the real product, not a simulation.
