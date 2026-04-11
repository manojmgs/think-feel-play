# Thinking OS — Master Design Document
### EQ Question Engine + Reflection Gate + Adaptive Logic
*Compiled from design sessions with world-class primary teacher, child psychologist & brain trainer*

---

## Table of Contents

1. [What We Are Building](#1-what-we-are-building)
2. [Age Bands](#2-age-bands)
3. [EQ Topics by Age Band](#3-eq-topics-by-age-band)
4. [Mindfulness Skills by Age Band](#4-mindfulness-skills-by-age-band)
5. [The Core Brain Principle](#5-the-core-brain-principle)
6. [Session Architecture](#6-session-architecture)
7. [The Adaptive Engine](#7-the-adaptive-engine)
8. [The Reflection Gate](#8-the-reflection-gate)
9. [Question Dimension System](#9-question-dimension-system)
10. [Question Schema](#10-question-schema)
11. [Randomizer Logic](#11-randomizer-logic)
12. [Question Bank Plan](#12-question-bank-plan)
13. [Build Order](#13-build-order)
14. [Key Design Decisions Log](#14-key-design-decisions-log)

---

## 1. What We Are Building

A **Thinking OS** — not a quiz app, not a grading system with animal characters.

The goal is a **safe exploratory space** where children develop genuine emotional intelligence through structured variety, adaptive sequencing, and shame-free reflection.

### Core Philosophy

```
A child should never feel assessed.
They should feel like they are playing with ideas.
```

The engine meets the child where they ARE neurologically and emotionally — not where their birthday says they should be.

---

## 2. Age Bands

```typescript
export const AGE_BANDS = {
  TINY_EXPLORERS:  '3-5',
  EARLY_EXPLORERS: '5-7',
  YOUNG_THINKERS:  '8-10',
  PRETEENS:        '11-13',
  TEENS:           '14-17',
}
```

When a child profile is created, their age band is set automatically. The engine then serves questions from that band's topic pool. The band shifts dynamically based on performance — up or down — without the child ever knowing.

---

## 3. EQ Topics by Age Band

### 3-5 Tiny Explorers (17 topics)
```
feelings recognition       emotion expression
calm-down skills           sharing
turn-taking                helping
kindness                   apology
mistakes and repair        fairness
friendship                 listening
waiting and patience       boundaries
inclusion                  basic gratitude
gentle self-talk
```

### 5-7 Early Explorers (27 topics)
All 3-5 topics plus:
```
mixed feelings             conflict resolution
responsibility             gratitude
confidence                 perspective-taking
simple problem-solving     emotion words with reasons
friend group dynamics      basic self-control
basic growth mindset       simple self-control strategies
```

### 8-10 Young Thinkers (38 topics)
All 5-7 topics plus:
```
deeper perspective-taking  peer pressure
team behavior              frustration tolerance
resilience                 honesty
cooperation under rules    comparison and self-image
fairness vs equality       beginning digital manners
growth mindset             digital kindness
asking for help
```

### 11-13 Preteens (44 topics)
All 8-10 topics plus:
```
identity                   belonging
conflict negotiation       shame vs responsibility
trust and loyalty          emotional triggers
deeper social inclusion    leadership
digital behavior           self-compassion
emotional triggers & coping healthy digital boundaries
```

### 14-17 Teens (50 topics)
All 11-13 topics plus:
```
self-worth                 values
long-term consequences     romantic boundaries
consent                    stress regulation
social pressure            repair after serious conflict
online reputation          ethics and advocacy
self-worth & self-compassion
healthy romantic relationships & consent
mental health awareness & help-seeking
ethical decision-making & advocacy
```

---

## 4. Mindfulness Skills by Age Band

Mindfulness is a **tool that serves EQ** — not an EQ skill itself. It runs as a parallel layer alongside EQ questions.

### 3-5
```
belly breathing                    noticing feelings in body
simple self-kindness               gratitude pause
present-moment listening           mindful senses (see/hear/feel)
gentle movement                    transition breath
```
> Note: "calm-down transitions" renamed to "transition breath" — a context is not a skill. A 3-year-old practices a breath DURING a transition.

### 5-7
```
belly breathing + counting         body scan
self-kind words                    daily gratitude
mindful listening & speaking       5-4-3-2-1 grounding
mindful eating                     animal yoga & movement
waiting breath                     loving-kindness wishes
```

### 8-10
```
box breathing / 4-7-8              full body scan
growth-mindset self-talk           gratitude journal
active mindful listening           5-4-3-2-1 + emotion naming
mindful walking                    nature connection
frustration tolerance breath       celebrating small wins mindfully
```

### 11-13
```
advanced breathing techniques      emotion surfing
self-compassion breaks             gratitude practice for challenges
mindful conflict pause             digital mindfulness
body-mind connection for stress    loving-kindness for self & others
mindful transitions between school/home
```

### 14-17
```
stress-regulation toolbox          self-compassion in tough times
values-based mindfulness           digital detox awareness
consent & boundary mindfulness     long-term consequence visualisation
mindful advocacy & ethics          restorative mindfulness after conflict
mental health check-ins
```

---

## 5. The Core Brain Principle

> **Regulation is the prerequisite for social cognition.**
> A dysregulated child literally cannot access empathy circuits.

This is the single most important clinical principle in the entire engine design.

```
WRONG approach:
Serve empathy question → child is flooded → picks randomly → 
engine interprets as wrong answer → reflection gate fires →
child gets more stimulation → more dysregulated

CORRECT approach:
Check regulation state → serve mindfulness Q if needed →
THEN serve EQ question → child is regulated →
genuine emotional learning occurs
```

### The Universal Session Rule
```
REGULATE BEFORE YOU RELATE
```

Every session, every age band, no exceptions.

---

## 6. Session Architecture

### The Session Arc
```
ARRIVE → REGULATE → CONNECT → CHALLENGE → REFLECT
```

### Session Blueprint by Age Band

**3-5 Tiny Explorers**
```
Q1: Mindfulness/regulation (ALWAYS first)
Q2: Core EQ topic (rotating)
Q3: Social application of same topic
────────────────────────────────
Maximum 3 questions per session
Attention window: 3-7 minutes
```

**5-7 Early Explorers**
```
Q1: Mindfulness anchor
Q2-Q3: EQ topic pair (same skill)
Q4: Simple reflection moment
────────────────────────────────
Maximum 4 questions
```

**8-10 Young Thinkers**
```
Q1: Mindfulness anchor
Q2-Q3: EQ topic pair (rising complexity)
Q4: Cross-topic transfer question
Q5: Reflection moment
────────────────────────────────
Maximum 5 questions
```

**11-13 & 14-17**
```
Q1: Mindfulness anchor
Q2-Q4: EQ topic cluster (same theme)
Q5: Cross-topic or perspective challenge
Q6: Reflection + real-world application
────────────────────────────────
Maximum 6 questions
```

---

## 7. The Adaptive Engine

### The Dimension-Based Adaptive Grid

The engine does NOT use easy/normal/hard/expert difficulty labels.

**Why not:**
- Difficulty labels create performance anxiety in a safe space
- They imply some children are "below baseline"
- Emotionally, concept difficulty is irrelevant — emotional proximity creates the real challenge
- A sharing question with a stranger = cognitively easy
- A sharing question with your best friend = genuinely hard emotionally

**What we use instead: 3 Dimensions**

See Section 9 for full dimension system.

### Band Movement Logic

```
UPGRADE TRIGGER (topic level):
─────────────────────────────────────────────
3 consecutive high-helpfulness answers (score 4-5)
ON THE SAME topic
→ promote that topic's proximity/perspective up

FULL BAND UPGRADE:
─────────────────────────────────────────────
80% of topics at current band showing mastery
→ shift default band up one level

BAND DOWN TRIGGER:
─────────────────────────────────────────────
Wrong/low-helpfulness answer
→ Reflection gate fires
→ Topic steps back in emotional proximity
→ If pattern persists across 2+ topics:
   full band steps down one level
```

### The 2D Adaptive Grid

```
              STRANGER  FRIEND  FAMILY  SELF
3-5     →       ✓         ✓       ✓     opt
5-7     →       ✓         ✓       ✓      ✓
8-10    →       ✓         ✓       ✓      ✓
11-13   →       ✓         ✓       ✓      ✓
14-17   →       ✓         ✓       ✓      ✓
```

Horizontal axis = emotional proximity (advances with mastery)
Vertical axis = age band (advances with sustained mastery)

### Critical Framing Rule for Band-Down

A child who drops to a lower band's questions must NEVER feel like they went backward.

```
❌ NEVER SAY:  "Let's try something easier"
❌ NEVER SAY:  "Let's go back to basics"

✅ ALWAYS SAY: "Let's look at this a different way"
✅ ALWAYS SAY: "Here's how Bear thinks about it first..."
```

Same content. Zero shame signal.

---

## 8. The Reflection Gate

### When It Fires
On any wrong answer or low-helpfulness choice (score 1-2).

### The Three-Exit Gate

```
Wrong / Low helpfulness answer
              ↓
       Reflection Gate
   (warm, positive framing)
              ↓
    ┌─────────┼─────────┐
    ↓         ↓         ↓
 RETRY    MICRO-     DEDICATED
          LESSON      COURSE
(hint     (30-60s    (deep dive
shown)    animation)  redirect)
```

### Gate Language — The Three-Step Formula

Every reflection gate response must follow this exact sequence:

```
STEP 1: VALIDATE the child's choice
"That's one way to think about it..."

STEP 2: REFRAME without shame
"Bear tried something different and look what happened..."

STEP 3: INVITE curiosity
"Want to see how Bear felt better?"
```

### Positive Suggestion Tone by Age Band

```
3-5:
"Ooh! Want to see what Teddy does?
 Let's watch together! 🐻"

5-7:
"Good thinking! There's another idea too —
 want to find out?"

8-10:
"Interesting choice. Here's what happened
 when Maya tried something different..."

11-13:
"That's a real way people handle it.
 Check out how this plays out..."

14-17:
"Valid perspective. Here's another angle
 worth considering."
```

Pattern: younger ages use character + curiosity, older ages use social reality + perspective. Shame-free tone constant across all bands.

### The Course Redirect Rule

Never redirect to a generic course. The engine passes a precision parameter:

```typescript
reflectionGate.trigger({
  questionId: 'tiny-sharing-2',
  skill: 'empathy',
  subSkill: 'sharing',
  ageBand: current,
  suggestedCourse: getCourseBySkill('empathy', 'sharing', currentAgeBand)
})
```

A child struggling with **boundaries** gets the boundaries micro-course — not a general EQ course.

### The Return Loop (Critical)

When a child completes a course and returns:

```
1. Serve THE SAME QUESTION again
   (retrieval practice — clinically essential)

2. Warm welcome back message:
   "Welcome back! Let's try Bear's story again
    with fresh eyes 👀"

3. Track whether post-course answer improves
   (most valuable data point in the engine)
```

This closes the learning cycle. It's what separates a learning engine from a quiz app.

### For Ages Under 7 — Active Reflection Rule

Passive reflection does NOT consolidate learning for under-7s. They must DO something.

```
❌ Watch a video explanation alone
✅ Watch + tap the correct answer when shown
✅ Watch + choose what happens next
✅ Watch + repeat the calm-down breath shown
```

### Data to Capture at Every Gate Event

```typescript
reflectionEvent = {
  childId,
  questionId,
  skill,
  subSkill,
  ageBandAtTime,
  choiceMade,           // what they picked
  helpfulnessScore,     // 1-5
  gateTriggered,        // true
  redirectChoice,       // 'retry' | 'micro' | 'course'
  postGateAnswer,       // if retry
  courseCompleted,      // if redirected
  timeSpent,
  sessionId
}
```

This data over time reveals which skills consistently need the gate across your whole user base — becoming your content development roadmap.

---

## 9. Question Dimension System

### Why Not Difficulty Levels

The brain develops EQ through three mechanisms — none of which are "difficulty":

```
1. REPETITION WITH VARIATION
   Same concept, different context
   Same emotion, different relationship
   Same skill, different consequence

2. PERSPECTIVE ROTATION
   First encounter  → you are the helper
   Second encounter → you are the one who needs help
   Third encounter  → you are the bystander

3. EMOTIONAL PROXIMITY GRADIENT
   Far (animal stranger)
   → Near (animal friend)
   → Very near (family character)
   → Self
```

### The 3-Dimension Tag System

#### Dimension 1: Context
```
playground
classroom
home
new place
online          (older bands only)
```

#### Dimension 2: Perspective
```
actor       → child IS the one deciding
observer    → child watches character decide
recipient   → child is the one affected
bystander   → child sees it happen to others
```

#### Dimension 3: Emotional Proximity
```
stranger    → unknown animal character
friend      → named recurring character
family      → mama/papa/sibling character
self        → "you" framing directly
```

### Regulation Required Tag

Each question also carries a `regulationRequired` score:

```
1 = low    (safe emotional distance, easy to engage)
2 = medium (some emotional activation expected)
3 = high   (close proximity, strong emotional engagement)
```

Engine checks child's regulation state before serving a level-3 question.

---

## 10. Question Schema

```typescript
{
  id: string,                    // e.g. 'tiny-sharing-2'

  scenario: {
    setup: string,               // the story setup
    character: string,           // main character
    emotion: string,             // character's starting emotion
    otherCharacters?: string[],  // supporting characters
    visualAsset: string,         // illustration key
  },

  challenge: string,             // the question asked

  choices: [
    {
      id: 'a' | 'b' | 'c',
      action: string,            // what the character does
      consequence: {
        immediate: string,       // what happens right away
        characterReaction: string,
        situationChange: 'improves' | 'worsens' | 'stays-same',
        longTermHint?: string,   // only on positive/partial choices
      },
      thinkingPattern: string,   // labels the EQ pattern
      helpfulness: 1 | 2 | 3 | 4 | 5,
      emoji: string,
    }
  ],

  // Classification
  skill: string,                 // primary EQ skill
  subSkill: string,              // specific topic
  ageGroup: string,              // age band
  tags: string[],

  // NEW DIMENSION TAGS
  context: 'playground' | 'classroom' | 'home' | 'new-place' | 'online',
  perspective: 'actor' | 'observer' | 'recipient' | 'bystander',
  emotionalProximity: 'stranger' | 'friend' | 'family' | 'self',
  regulationRequired: 1 | 2 | 3,

  // Timing
  optimalTimeSeconds: number,
}
```

---

## 11. Randomizer Logic

```typescript
getNextQuestion(childProfile) {

  // Rule 1: Never repeat same context twice in a row
  exclude: lastQuestion.context

  // Rule 2: Rotate perspectives across session
  prioritize: perspectiveNotSeenThisSession

  // Rule 3: Emotional proximity follows regulation state
  if (childRegulationScore < 3) {
    serve: proximity === 'stranger'   // safe emotional distance
  } else {
    serve: proximity === 'friend' | 'family'  // richer
  }

  // Rule 4: Topic rotation
  exclude: lastTwoTopics

  // Rule 5: Start every session at stranger proximity
  if (sessionQuestionIndex === 0) {
    serve: mindfulnessQuestion
  }
  if (sessionQuestionIndex === 1) {
    serve: proximity === 'stranger'
  }

}
```

### Why This Works for Randomness

```
17 topics
× 10 questions per topic
× 4 proximity levels
× 4 perspective types
× 5 contexts
= thousands of unique session combinations

Every session feels different.
Clinical sequencing is always correct.
No child ever gets the same session twice.
```

---

## 12. Question Bank Plan

### Questions Per Topic Per Age Band

```
Age Band    Questions/Topic    Topics    Total
──────────────────────────────────────────────
3-5              10              17       170
5-7              12              27       324
8-10             12              38       456
11-13            15              44       660
14-17            15              50       750
──────────────────────────────────────────────
TOTAL                                   2,360
```

### 3-5 Current Build Status

```
TOPIC                    BUILT   STILL NEEDED
──────────────────────────────────────────────
feelings recognition       6          4
emotion expression         3          7
calm-down skills           6          4
sharing                    3          7
turn-taking                2          8
helping                    3          7
kindness                   6          4
apology/mistakes/repair    2          8
fairness                   1          9
friendship                 4          6
listening                  2          8
waiting and patience       3          7
boundaries                 4          6
inclusion                  2          8
basic gratitude            4          6
gentle self-talk           2          8
──────────────────────────────────────────────
TOTAL BUILT              ~53
TOTAL STILL NEEDED       ~103 (for age 3-5 completion)
```

### Question Distribution Per Topic (10 questions)

Each topic's 10 questions should cover:

```
3 × proximity: stranger
3 × proximity: friend
3 × proximity: family
1 × proximity: self (optional/stretch for 3-5)

Across all 4 perspectives (actor/observer/recipient/bystander)
Across at least 3 different contexts
```

---

## 13. Build Order

```
PHASE 1 — NOW
Complete all EQ questions for age band 3-5
─────────────────────────────────────────
17 topics × 10 questions = 170 total
Tag each with context/perspective/proximity/regulationRequired

PHASE 2 — AFTER 3-5 COMPLETE
EQ questions for remaining age bands
─────────────────────────────────────────
5-7   → 27 topics × 12 = 324
8-10  → 38 topics × 12 = 456
11-13 → 44 topics × 15 = 660
14-17 → 50 topics × 15 = 750

PHASE 3 — PARALLEL LAYER
Mindfulness questions same structure
─────────────────────────────────────────
Per age band mindfulness skills × questions

PHASE 4 — BUILT ON TOP OF QUESTION DATA
Courses built topic by topic
─────────────────────────────────────────
Each course maps directly to skill where
gate data shows highest drop-off rate
Courses are precision-targeted, not generic
```

### Within Each Topic — Writing Order

```
Write questions in emotional proximity order:

First  → 3 stranger proximity questions
Then   → 3 friend proximity questions
Then   → 3 family proximity questions
Last   → 1 self proximity (stretch)

Vary perspective and context across all 10.
```

---

## 14. Key Design Decisions Log

| Decision | Choice Made | Reason |
|---|---|---|
| Difficulty levels | ❌ Removed | Creates performance anxiety; emotional proximity is the real variable |
| Randomness method | ✅ 3-dimension tags | Context + Perspective + Proximity = thousands of unique combinations |
| Character type (3-5) | ✅ Animal characters | Safe emotional distance; reduces threat response |
| Character type (8+) | 🔲 TBD | Human characters (Maya, Sam) vs animal vs child-chosen avatar |
| Session length (3-5) | ✅ 3 questions max | Attention window 3-7 minutes |
| First question type | ✅ Always mindfulness | Regulate before you relate — non-negotiable |
| Reflection gate type | ✅ 3-exit (retry/micro/course) | Respects different learning needs in same moment |
| Course redirect | ✅ Precision by subskill | Generic courses don't work; children know when something is irrelevant |
| Return after course | ✅ Same question again | Retrieval practice; closes the learning cycle |
| Under-7 reflection | ✅ Must be interactive | Passive reflection doesn't consolidate learning under age 7 |
| Band-down language | ✅ Reframe, never "easier" | Zero shame signal is non-negotiable for self-worth |
| Mastery threshold | ✅ 3 consecutive 4-5 scores per topic; 80% topics for full band up | Topic mastery before band mastery |

---

*Document version: 1.0*
*Status: Active design — Phase 1 in progress (3-5 age band EQ questions)*
*Next action: Complete remaining ~103 questions for age band 3-5 with full dimension tags*
