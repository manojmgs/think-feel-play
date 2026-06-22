# 📚 PEDAGOGY REFERENCE
## Think-Feel-Play — The Science Behind the System

**Version:** 2.0  
**Created:** February 1, 2026  
**Updated:** April 9, 2026  
**Status:** Active — Binding Pedagogical Foundation  
**Authors:** Child Psychologist + Education Specialist + Co-Founder Team  
**Part of:** 18-Document Architecture (Layer 4 — Doc #10)

---

> **Purpose:** This document is the pedagogical foundation for every design decision in Think-Feel-Play. Every age band, every question type, every feedback mechanism, and every skill progression is rooted in developmental psychology, learning science, and evidence-based education research.

---

## 📋 TABLE OF CONTENTS

1. [Core Pedagogical Philosophy](#1-core-pedagogical-philosophy)
2. [Developmental Psychology Foundations](#2-developmental-psychology-foundations)
3. [Cognitive Development Theory](#3-cognitive-development-theory)
4. [Learning Science Principles](#4-learning-science-principles)
5. [Skill Acquisition Models](#5-skill-acquisition-models)
6. [Feedback & Assessment Theory](#6-feedback--assessment-theory)
7. [Motivation & Engagement](#7-motivation--engagement)
8. [Transfer of Learning](#8-transfer-of-learning)
9. [Metacognition Development](#9-metacognition-development)
10. [Cultural & Contextual Learning](#10-cultural--contextual-learning)
11. [Applied Pedagogy Per Age Band](#11-applied-pedagogy-per-age-band)
12. [Visual Summary — Age Band Quick Reference](#12-visual-summary--age-band-quick-reference) *(NEW v2.0)*
13. [Implementation Bridge — Pedagogy → Code](#13-implementation-bridge--pedagogy--code) *(NEW v2.0)*
14. [Assessment Rubrics Per Pillar](#14-assessment-rubrics-per-pillar) *(NEW v2.0)*
15. [Engagement Monitoring & Disengagement Protocol](#15-engagement-monitoring--disengagement-protocol) *(NEW v2.0)*
16. [Do-Not Zones — Explicit UI/UX Constraints](#16-do-not-zones--explicit-uiux-constraints) *(NEW v2.0)*
17. [Evidence Base & Citations](#17-evidence-base--citations)

---

# 1. CORE PEDAGOGICAL PHILOSOPHY

## Our Position: Constructivist + Socio-Cultural + Growth Mindset

Think-Feel-Play synthesizes three major educational paradigms:

### 1.1 Constructivism (Piaget, Bruner)
**Core Principle:** Children construct knowledge through active experience, not passive reception.

**How We Apply It:**
- ❌ **NOT:** "Here's the rule for patterns. Memorize it."
- ✅ **YES:** Child interacts with patterns, discovers the rule themselves, then articulates it.
- Every question is **discovery-based** — the child figures it out through action and consequence.

**Example:**
```
LOGIC_PATTERNS (Age 5-7):
Setup: Show sequence [🔴 🔵 🔴 🔵 🔴 ?]
Child action: Taps which shape comes next
Consequence: If correct → pattern continues with animation, "You found the pattern!"
            If incorrect → shows what happens when pattern breaks, "Hmm, does that fit?"
Reflection: "What pattern did you notice? Can you say it out loud?"
```

The child **constructs** the pattern recognition skill through trial, feedback, and reflection — not through being told "it's an ABAB pattern."

---

### 1.2 Socio-Cultural Learning (Vygotsky)
**Core Principle:** Learning is socially constructed. The "Zone of Proximal Development" (ZPD) is where learning happens — tasks just beyond current ability, achievable with scaffolding.

**How We Apply It:**
- **Adaptive difficulty:** Questions are always in the child's ZPD (not too easy, not too hard)
- **Scaffolding:** Hints and reflection prompts guide without giving the answer
- **Social context:** Conversation starters bridge game → family discussion
- **Cultural tools:** We use culturally relevant scenarios (Singapore: hawker centers; Finland: saunas; India: chai; UAE: souks)

**Example:**
```
ZPD Detection:
- Child consistently scores 90%+ at current level → TOO EASY (below ZPD)
  → System increases difficulty
- Child consistently scores <40% at current level → TOO HARD (above ZPD)
  → System decreases difficulty or adds scaffolding
- Child scores 60-80% → IN THE ZPD (optimal learning zone)
  → System maintains this level
```

---

### 1.3 Growth Mindset (Dweck)
**Core Principle:** Intelligence is malleable. Effort and strategy matter more than innate talent. Praise the process, not the trait.

**How We Apply It:**
- ❌ **NEVER:** "You're so smart!"
- ✅ **ALWAYS:** "You worked hard on that!" / "Great strategy!" / "You're improving!"
- **Self-comparison only:** Progress is always relative to the child's own past performance
- **Effort attribution:** "You tried 3 times before you got it — that's persistence!"
- **Mistakes are learning:** "Every mistake teaches your brain something new"

**Example Feedback Language:**
```typescript
// WRONG (fixed mindset):
"You're a genius at logic!" ❌

// RIGHT (growth mindset):
"You're getting better at logic every day! Your planning time doubled this week — 
that means you're thinking deeper. Keep it up!" ✅
```

---

## 1.4 The Think-Feel-Play Synthesis

| Pedagogical Pillar | What It Means for Our Platform |
|-------------------|-------------------------------|
| **Constructivism** | Child discovers through action, not instruction |
| **Socio-Cultural** | Adaptive difficulty keeps child in ZPD; culturally relevant content |
| **Growth Mindset** | Process praise, self-comparison, mistakes = learning |

**Result:** A platform where children learn by doing, are challenged just enough, and develop a love of learning through mastery experiences.

---

# 2. DEVELOPMENTAL PSYCHOLOGY FOUNDATIONS

## 2.1 Piaget's Stages of Cognitive Development

Our age bands align with Piagetian stages:

| Age Range | Piaget Stage | What the Child Can Do | What They Can't Do Yet | Our Design Response |
|-----------|-------------|----------------------|----------------------|-------------------|
| **3-5** | **Preoperational** | Symbolic thought, language, imagination | Abstract logic, conservation, reversibility | Concrete visuals, drag-and-drop, emotion faces, no abstract math |
| **5-7** | **Preoperational → Concrete Operational** | Beginning logical thought, classification, ordering | Hypothetical thinking, formal logic | Introduce simple if-then, cause-effect, concrete problems |
| **8-10** | **Concrete Operational** | Logical reasoning with concrete objects, conservation, reversibility | Abstract hypothetical reasoning | Multi-step problems, strategy games, real-world scenarios |
| **11-13** | **Concrete → Formal Operational** | Beginning abstract thought, hypothetical reasoning | Fully mature abstract reasoning | Introduce ethics, systems thinking, hypothetical dilemmas |
| **14-17** | **Formal Operational** | Abstract logic, hypothetical reasoning, metacognition | (Frontal lobe still developing — impulse control, long-term planning) | Complex ethics, formal logic, meta-cognition, self-reflection |

### Key Takeaway for Design:
**Never ask a 5-year-old to think hypothetically.** They can't. Their brain isn't there yet. Instead, ask them about what IS — concrete, visible, present.

**Example:**
```
Age 5-7: ❌ "What would happen IF you didn't eat breakfast?" (hypothetical)
         ✅ "You skipped breakfast. Now your tummy hurts. What do you do?" (concrete consequence)

Age 14-17: ✅ "What would happen IF climate change continues for 50 years?" (hypothetical)
```

---

## 2.2 Erikson's Psychosocial Stages

Our emotional content aligns with Erikson's developmental tasks:

| Age Range | Erikson Stage | Developmental Task | Our EQ Content |
|-----------|--------------|-------------------|----------------|
| **3-5** | Initiative vs Guilt | "Can I make things happen?" | Autonomy, trying new things, managing frustration |
| **5-7** | Industry vs Inferiority | "Am I good at things?" | Mastery, competence, "I can do this!" |
| **8-10** | Industry vs Inferiority | Building skills, peer comparison | Skill-building, teamwork, handling failure |
| **11-13** | Identity vs Role Confusion | "Who am I?" | Self-awareness, values, peer pressure, identity |
| **14-17** | Identity vs Role Confusion | Identity formation, autonomy | Ethics, relationships, boundaries, future planning |

### Key Takeaway for Design:
**Ages 3-7:** Focus on "I can do it!" (autonomy, initiative)  
**Ages 8-10:** Focus on "I'm good at things!" (competence, mastery)  
**Ages 11-17:** Focus on "Who am I?" (identity, values, ethics)

---

## 2.3 Theory of Mind Development

**Theory of Mind (ToM):** The ability to understand that others have thoughts, feelings, and perspectives different from your own.

| Age | ToM Capability | Our Design Response |
|-----|---------------|-------------------|
| **3-4** | Emerging ToM — beginning to understand others have feelings | Simple emotion recognition: "Is this person happy or sad?" |
| **5-6** | False belief understanding — understands others can believe incorrect things | Perspective-taking: "Why is your friend upset?" |
| **7-8** | Second-order ToM — "I know that you know that..." | Complex empathy: "Your friend didn't invite you to the party. How do they feel? How do YOU feel?" |
| **9+** | Recursive ToM — multiple layers of perspective | Conflict resolution, mediation, understanding social dynamics |

### Key Takeaway for Design:
**Don't ask a 4-year-old to mediate a conflict.** They can barely understand that their friend has a different perspective. But they CAN recognize emotions in faces.

---

# 3. COGNITIVE DEVELOPMENT THEORY

## 3.1 Information Processing Theory

**Core Idea:** The brain is an information processor. Learning = encoding, storing, retrieving information.

**Implications for Design:**

### Working Memory Limits (Miller's 7±2, Cowan's 4±1)
- **Ages 3-5:** Working memory holds ~2-3 items
  - **Design:** Max 3 choices per question, max 3 items to sort
- **Ages 5-7:** Working memory holds ~3-4 items
  - **Design:** Max 4 choices, simple sequences (4-5 steps)
- **Ages 8-10:** Working memory holds ~5 items
  - **Design:** Max 5-6 choices, multi-step problems (5-7 steps)
- **Ages 11+:** Working memory holds ~5-7 items (approaching adult capacity)
  - **Design:** Complex problems with 7-10 variables

**Example:**
```
Age 3-5: "Which one is different?" [Show 3 objects: 2 red, 1 blue]
         → Working memory load: 3 items ✓

Age 14-17: "Budget €100 across 8 categories: rent, food, transport, 
            entertainment, savings, charity, phone, clothes."
            → Working memory load: 8 items (manageable at this age) ✓
```

### Cognitive Load Theory (Sweller)
**Intrinsic Load:** Complexity of the content itself  
**Extraneous Load:** Unnecessary cognitive burden (confusing UI, distractions)  
**Germane Load:** Effort spent on actual learning

**Our Design:**
- ✅ **Minimize extraneous load:** Clean UI, no distractions, clear instructions
- ✅ **Manage intrinsic load:** Age-appropriate difficulty, scaffolding
- ✅ **Maximize germane load:** Reflection prompts, metacognitive questions

---

## 3.2 Attention Development

| Age | Sustained Attention Span | Our Session Design |
|-----|--------------------------|-------------------|
| **3-5** | 5-10 minutes | Sessions: 10-15 min, 3-4 questions |
| **5-7** | 10-15 minutes | Sessions: 15-20 min, 4-5 questions |
| **8-10** | 15-25 minutes | Sessions: 20-25 min, 5-6 questions |
| **11-13** | 20-30 minutes | Sessions: 25-30 min, 6-7 questions |
| **14-17** | 30-45 minutes | Sessions: 30-40 min, 7-8 questions |

**Design Principle:** End sessions BEFORE attention wanes. Leave them wanting more, not exhausted.

---

# 4. LEARNING SCIENCE PRINCIPLES

## 4.1 Spaced Repetition (Ebbinghaus Forgetting Curve)

**Principle:** Information is forgotten over time unless reviewed at strategic intervals.

**How We Apply It:**
```
Day 1: Child learns LOGIC_PATTERNS
Day 3: System re-introduces LOGIC_PATTERNS (first review)
Day 7: Second review
Day 14: Third review
Day 30: Fourth review
```

**Coverage Tracker Integration:**
- System ensures ALL sub-skills are covered before repeating any
- Once covered, spacing algorithm determines when to review
- Mastered skills (≥80%) reviewed less frequently
- Struggling skills (<60%) reviewed more frequently

---

## 4.2 Interleaving vs Blocking

**Blocking:** Practice one skill repeatedly (A-A-A-A, then B-B-B-B)  
**Interleaving:** Mix skills within a session (A-B-A-C-B)

**Research:** Interleaving improves **long-term retention** and **transfer** at the cost of **short-term performance**.

**Our Approach:**
- **Ages 3-7:** Blocked practice (one skill per session) — cognitive load management
- **Ages 8+:** Interleaved practice (2-3 skills per session) — better long-term learning

**Example Session (Age 10):**
```
Question 1: LOGIC_PATTERNS
Question 2: EQ_EMPATHY
Question 3: LOGIC_PATTERNS (same skill, different question)
Question 4: LOGIC_DEDUCTIVE (new skill)
Question 5: EQ_EMPATHY (review)
```

---

## 4.3 Retrieval Practice (Testing Effect)

**Principle:** Actively recalling information strengthens memory more than passive review.

**How We Apply It:**
- Every question is **retrieval practice** — child must recall/apply knowledge
- No "review mode" where we just show the answer
- Reflection prompts = forced retrieval: "Why did you choose that?"

**Example:**
```
NOT retrieval practice: "Here's how patterns work. Got it?" ❌
Retrieval practice: "What comes next in this pattern?" ✅
```

---

## 4.4 Elaborative Interrogation

**Principle:** Asking "why" and "how" questions deepens understanding.

**How We Apply It:**
- **Reflection prompts** after every question: "Why did that happen?"
- **Conversation starters** for parents: "Ask your child: How did you figure that out?"
- **Ages 8+:** Open-response reflection boxes

**Example:**
```
After child solves LOGIC_CAUSE_EFFECT:
System: "You predicted that the plant would die without water. Why did you think that?"
Child (age 8+): [Types answer]
Child (age 5-7): [Taps emotion face: 😊 I knew it! / 😐 I guessed / 😕 I'm not sure]
```

---

## 4.5 Desirable Difficulties (Bjork)

**Principle:** Learning should be *slightly* difficult. Too easy = no learning. Too hard = frustration and quitting.

**Our Adaptive Difficulty:**
```
IF child's mastery ≥ 90% for 3 sessions → Increase difficulty
IF child's mastery < 40% for 3 sessions → Decrease difficulty OR add scaffolding
ELSE → Maintain current difficulty (60-80% = optimal)
```

**Example:**
```
Sofia (age 7) is at LOGIC_PATTERNS - Easy
Session 1: 95% correct
Session 2: 92% correct
Session 3: 90% correct
→ System: "Too easy! Move to Medium difficulty."

Session 4 (Medium): 70% correct
→ System: "Perfect! She's in the Zone of Proximal Development. Stay here."
```

---

# 5. SKILL ACQUISITION MODELS

## 5.1 Bloom's Taxonomy (Revised)

Every question targets a specific cognitive level:

| Level | What the Child Does | Example Question Types |
|-------|-------------------|----------------------|
| **Remember** | Recall facts | "Which coin is 5 cents?" (Ages 3-5) |
| **Understand** | Explain concepts | "Why is the plant sad?" (Ages 5-7) |
| **Apply** | Use knowledge in new context | "Plan your Saturday schedule" (Ages 8-10) |
| **Analyze** | Break down into parts | "What pattern do you see?" (Ages 8-10) |
| **Evaluate** | Judge, compare | "Which budget is better? Why?" (Ages 11-13) |
| **Create** | Generate new solutions | "Design a fair way to split this" (Ages 14-17) |

**Our Progression:**
- **Ages 3-7:** Remember, Understand, Apply
- **Ages 8-10:** Apply, Analyze
- **Ages 11+:** Analyze, Evaluate, Create

---

## 5.2 Mastery Learning (Bloom)

**Principle:** Every child can master every skill given enough time and appropriate instruction.

**How We Apply It:**
- **No time limits on learning** — child progresses when READY, not on a schedule
- **Mastery threshold: ≥80%** across 3+ sessions
- **Unlimited attempts** — failure is part of learning
- **Adaptive pacing** — fast learners progress quickly, slower learners get more practice

**Example:**
```
Sofia (age 7) is learning LOGIC_PATTERNS:
Week 1: 45% mastery (struggling)
Week 2: 60% mastery (improving)
Week 3: 75% mastery (almost there)
Week 4: 85% mastery → ✓ MASTERED
→ System unlocks next skill: LOGIC_COMPARING

Liam (age 7) is learning LOGIC_PATTERNS:
Week 1: 80% mastery
Week 2: 90% mastery → ✓ MASTERED
→ System unlocks next skill immediately

Both children master the skill. Sofia took 4 weeks, Liam took 2 weeks. BOTH are successful.
```

---

## 5.3 Deliberate Practice (Ericsson)

**Principle:** Expertise requires 10,000 hours of **deliberate practice** — focused, effortful, feedback-rich practice.

**How We Apply It:**
- **Focused practice:** Each session targets specific sub-skills
- **Immediate feedback:** After every question
- **Reflection:** Forces metacognition
- **Just beyond current ability:** Adaptive difficulty keeps child in ZPD

**Example:**
```
NOT deliberate practice: Child plays random questions aimlessly ❌
Deliberate practice: 
  1. System identifies child is weak in LOGIC_CAUSE_EFFECT
  2. Session focuses on LOGIC_CAUSE_EFFECT (3 questions)
  3. Immediate feedback after each question
  4. Reflection prompt: "What caused that to happen?"
  5. Next session: Spaced repetition of LOGIC_CAUSE_EFFECT
  → This is deliberate practice ✅
```

---

# 6. FEEDBACK & ASSESSMENT THEORY

## 6.1 Formative vs Summative Assessment

| Type | Purpose | When | How We Use It |
|------|---------|------|--------------|
| **Formative** | Improve learning during the process | Every question | Immediate feedback, hints, reflection prompts |
| **Summative** | Evaluate learning at the end | End of cycle | Mastery badges, progress reports |

**Our System:**
- **Every question = formative assessment** — feedback helps the child learn
- **End of coverage cycle = summative assessment** — "You mastered 8/12 skills this cycle"

---

## 6.2 Feedback Timing & Specificity (Hattie & Timperley)

**Effective Feedback:**
1. **Immediate** (not delayed)
2. **Specific** (not generic)
3. **Process-focused** (not person-focused)
4. **Actionable** (tells them what to do next)

**Our Feedback Design:**

| ❌ INEFFECTIVE | ✅ EFFECTIVE |
|---------------|-------------|
| "Good job!" | "Great strategy! You checked the fuel before leaving — that's planning ahead!" |
| "Wrong." | "Hmm, the car stopped. What might you have forgotten to check?" |
| "You're smart!" | "You tried 3 times before you got it — that's persistence!" |
| [No feedback] | "You noticed the pattern changed! How did you figure that out?" |

**Example:**
```typescript
// WRONG:
if (correct) { showMessage("Correct!"); } ❌

// RIGHT:
if (correct) { 
  showMessage(
    `Great thinking! You saw that ${specificReason}. 
     That's ${skillName} in action!`
  ); 
} ✅
```

---

## 6.3 The Feedback Sandwich (Constructive Criticism)

When a child struggles:
1. **Affirm effort:** "You tried hard on that!"
2. **Identify the gap:** "The pattern was ABAB, but you chose C for the third spot."
3. **Guide next step:** "Look at the first two again. What do you notice?"

**Never:** "Wrong. Try again." ❌  
**Always:** Effort → Gap → Guidance ✅

---

# 7. MOTIVATION & ENGAGEMENT

## 7.1 Self-Determination Theory (Deci & Ryan)

**Three Psychological Needs:**
1. **Autonomy:** Control over one's learning
2. **Competence:** Feeling capable
3. **Relatedness:** Connection to others

**How We Apply It:**

| Need | How We Fulfill It |
|------|------------------|
| **Autonomy** | Child chooses which game mode to play, when to take breaks, how long to play |
| **Competence** | Adaptive difficulty keeps child in success zone (60-80%), mastery badges celebrate wins |
| **Relatedness** | Conversation starters connect child to parent, teacher assignments connect to class |

---

## 7.2 Intrinsic vs Extrinsic Motivation

**Intrinsic:** Doing something because it's inherently enjoyable  
**Extrinsic:** Doing something for a reward

**Research:** Over-reliance on extrinsic rewards **undermines** intrinsic motivation.

**Our Design:**
- ✅ **Intrinsic:** The game is fun, satisfying, and challenging
- ✅ **Extrinsic (minimal):** Mastery badges, milestones (celebrate achievement, not just participation)
- ❌ **NO:** Points, coins, leaderboards, "beat other kids" mechanics

**Example:**
```
WRONG: "You earned 100 points! Keep playing to get 1000 points!" ❌
       → This creates addiction to points, not love of learning

RIGHT: "You mastered LOGIC_PATTERNS! That's a thinking skill you'll use forever. 
        Ready to try something new?" ✅
       → This celebrates mastery, not points
```

---

## 7.3 Flow State (Csikszentmihalyi)

**Flow:** The optimal state of engagement where challenge and skill are balanced.

```
      High Challenge
           │
   Anxiety │ FLOW
           │
───────────┼──────────── Skill
           │
    Boredom│
           │
      Low Challenge
```

**Our Adaptive Difficulty = Flow Maintenance:**
- Too easy → Boredom → Increase difficulty
- Too hard → Anxiety → Decrease difficulty
- Just right → Flow → Maintain

---

# 8. TRANSFER OF LEARNING

## 8.1 Near vs Far Transfer

**Near Transfer:** Applying skill in similar context (logic patterns → number patterns)  
**Far Transfer:** Applying skill in very different context (logic patterns → budgeting)

**Our Approach:**
- **Free tier (EQ, LOGIC):** Near transfer — pattern recognition in different visual formats
- **Premium tier (FIN, LIFE, TECH, CIVIC):** Far transfer — applying thinking skills to real-world domains

**Example:**
```
Near Transfer (Free):
LOGIC_PATTERNS (shapes) → LOGIC_PATTERNS (colors) → LOGIC_PATTERNS (numbers)

Far Transfer (Premium):
LOGIC_PATTERNS (shapes) → FIN_BUDGETING (financial planning) 
→ System insight: "Your pattern recognition helps you spot spending patterns!"
```

---

## 8.2 Promoting Transfer

**How to teach for transfer:**
1. **Teach abstract principles** (not just specific examples)
2. **Practice in varied contexts**
3. **Make connections explicit**
4. **Reflection on strategy**

**Our Implementation:**
```typescript
// After child masters LOGIC_PATTERNS:
showInsight(
  "You're great at spotting patterns! This skill helps you:
   • Notice what happens over and over (cause-effect)
   • Plan ahead (if this pattern continues...)
   • Budget money (spending patterns)
   • Code computers (programming is all patterns!)
   Let's try using it in a new way..."
);
```

---

# 9. METACOGNITION DEVELOPMENT

## 9.1 What Is Metacognition?

**Metacognition:** Thinking about thinking. Awareness and control of one's own thought processes.

**Components:**
1. **Metacognitive knowledge:** Knowing what strategies work
2. **Metacognitive regulation:** Planning, monitoring, evaluating your thinking

**Development Timeline:**
- **Ages 3-5:** Proto-metacognition — can make simple predictions about concrete outcomes; cannot reflect on own thinking process *(updated v2.0, see §9.3)*
- **Ages 5-7:** Emerging — can say "I don't know" vs "I know"; beginning calibration
- **Ages 8-10:** Developing — can explain simple strategies
- **Ages 11-13:** Functional — can plan, monitor, adjust strategies
- **Ages 14-17:** Advanced — can analyze own cognitive biases

---

## 9.2 How We Teach Metacognition

**Reflection Prompts (Age-Appropriate):**

| Age | Prompt Complexity | Example |
|-----|------------------|---------|
| **3-5** | Proto-metacognition (prediction) | "Which one do you think first?" + 😊😐😢 emotion check |
| **5-7** | Binary metacognition | "Did you know the answer or did you guess?" |
| **8-10** | Strategy awareness | "How did you figure that out?" [Multiple choice] |
| **11-13** | Strategy explanation | "What was your strategy?" [Text box] |
| **14-17** | Meta-analysis | "What patterns do you notice in your own thinking?" [Open response] |

**Example:**
```
Age 7: After solving LOGIC_CAUSE_EFFECT
System: "How did you know the plant would grow?"
Child: [Multiple choice]
  A) I remembered from science class
  B) I guessed
  C) I thought about what plants need
  D) I tried each answer until one worked

Age 14: After solving LOGIC_SYSTEMS
System: "Reflect on your problem-solving process. What strategy did you use? 
         Would you use a different approach next time?"
Child: [Open text box]
```

---

## 9.3 Proto-Metacognition for Ages 3-5 *(NEW v2.0)*

**Research Basis:** Whitebread et al. (2009) and Marulis et al. (2016) demonstrate that children as young as 3-4 show **precursors** to metacognitive awareness through prediction and confidence calibration tasks.

**Key Insight:** A 4-year-old cannot "think about thinking," but CAN:
- **Predict** concrete outcomes before acting
- **Express confidence** (pointing, nodding, hesitation)
- **Compare** their prediction to the result

**This is NOT metacognition. It is proto-metacognition** — building the *habit* of pausing, predicting, and noticing, which scaffolds true metacognition at ages 7+.

### Micro-Metacognition Prompt Examples (Ages 3-5)

| Context | Prompt | Interaction | Why It Works |
|---------|--------|-------------|-------------|
| Block stacking | "Which block do you think will fall first?" | Child taps a block | Concrete prediction, visible result |
| Pattern matching | "Which one do you think comes next?" | Child points/taps | Prediction before action |
| Sorting animals | "Where do you think the duck goes?" | Child drags to category | Forces pause before acting |
| Emotion faces | "How do you think she feels?" [show face] | Child taps emoji | Prediction about visible state |
| After answer | "Did you think that would happen?" | Child nods/shakes or taps 👍/👎 | Post-hoc confidence check |

### Design Rules for Proto-Metacognition (Ages 3-5)
- ✅ **Always use concrete, visible objects** (blocks, animals, patterns)
- ✅ **Prediction, not reflection** — "What do you think?" NOT "How did you think?"
- ✅ **Binary response** — 👍 or 👎, tap-to-choose, point (no text)
- ✅ **Immediate comparison** — show result right after prediction
- ✅ **Celebrate the act of predicting** — "You made a guess! Let's see what happens!"
- ❌ **NEVER** ask "Why did you choose that?" (too abstract at this age)
- ❌ **NEVER** ask about thinking process (they can't introspect yet)

---

# 10. CULTURAL & CONTEXTUAL LEARNING

## 10.1 Situated Cognition Theory

**Principle:** Learning is inseparable from context. Knowledge is constructed in authentic situations.

**Our Approach:**
- **Use culturally relevant scenarios** (Singapore hawker centers, Finland saunas, UAE souks)
- **Real-life skill pillars** (FIN, LIFE, TECH, CIVIC) ground abstract thinking in concrete reality
- **Parent-reported real-world activities** bridge game → life

**Example:**
```
Spain: "You have €10 at the mercado. Tomatoes cost €3/kg, bread costs €2..."
India: "You have ₹100 at the bazaar. Samosas cost ₹20 each, chai costs ₹10..."
UAE: "You have 50 AED at the souk. Dates cost 15 AED, juice costs 10 AED..."
```

Same skill (FIN_BUDGETING), culturally situated.

---

## 10.2 Funds of Knowledge (Moll et al.)

**Principle:** Children bring cultural and familial knowledge to learning. Honor it.

**Our Approach:**
- **Multilingual:** 5 languages (en, es, hi, ar, de)
- **Diverse characters:** Names, foods, scenarios reflect global diversity
- **No single cultural norm:** Cooking scenarios include samosas, tacos, shawarma, pasta
- **Parent involvement:** Conversation starters activate family funds of knowledge

---

# 11. APPLIED PEDAGOGY PER AGE BAND

## Ages 3-5: Tiny Explorers

**Cognitive Capabilities:**
- Symbolic thought, language
- Beginning logical categories
- Egocentric (can't take others' perspective yet)
- 2-3 item working memory
- 5-10 min attention span

**Pedagogical Design:**
- ✅ **Concrete visuals:** Big, colorful images
- ✅ **Drag-and-drop:** Simple motor interaction
- ✅ **Immediate feedback:** Instant animations
- ✅ **Emotion faces:** 😊😐😢 for reflection
- ✅ **TTS mandatory:** All text is spoken
- ❌ **NO:** Abstract concepts, hypotheticals, multi-step logic

---

## Ages 5-7: Early Explorers

**Cognitive Capabilities:**
- Concrete operational thinking emerging
- Can classify, order, compare
- Beginning perspective-taking
- 3-4 item working memory
- 10-15 min attention span

**Pedagogical Design:**
- ✅ **Cause-effect:** "If you water the plant, it grows"
- ✅ **Simple sequences:** 4-5 step ordering
- ✅ **Binary reflection:** "Did you know or guess?"
- ✅ **TTS mandatory:** All text is spoken
- ❌ **NO:** Abstract hypotheticals, complex multi-variable problems

---

## Ages 8-10: Young Thinkers

**Cognitive Capabilities:**
- Concrete operational mastery
- Logical reasoning with tangible objects
- Multi-step problem-solving
- 5 item working memory
- 15-25 min attention span

**Pedagogical Design:**
- ✅ **Multi-step problems:** Tower of Hanoi, planning puzzles
- ✅ **Real-world scenarios:** Budgeting, scheduling
- ✅ **Strategy reflection:** "How did you solve it?" [Multiple choice]
- ✅ **TTS optional:** Tap-to-hear icon
- ✅ **Interleaved practice:** Mix skills within sessions

---

## Ages 11-13: Preteens

**Cognitive Capabilities:**
- Formal operational thinking emerging
- Abstract reasoning
- Hypothetical thinking
- Systems thinking
- 5-7 item working memory
- 20-30 min attention span

**Pedagogical Design:**
- ✅ **Ethical dilemmas:** "Is it fair to...?"
- ✅ **Hypotheticals:** "What if...?"
- ✅ **Systems thinking:** Feedback loops, interconnections
- ✅ **Open text reflection:** Full sentences
- ✅ **Complex multi-variable:** 5-7 variables

---

## Ages 14-17: Teens

**Cognitive Capabilities:**
- Formal operational mastery
- Abstract logic, metacognition
- Moral reasoning
- Future planning
- 7 item working memory (adult capacity)
- 30-45 min attention span

**Pedagogical Design:**
- ✅ **Formal logic:** Syllogisms, fallacies
- ✅ **Meta-cognition:** "Analyze your own thinking"
- ✅ **Complex ethics:** Multi-perspective dilemmas
- ✅ **Long-term planning:** Goal-setting, future scenarios
- ✅ **Expert difficulty:** 8-10 variables

---

# 12. VISUAL SUMMARY — AGE BAND QUICK REFERENCE *(NEW v2.0)*

> **Purpose:** One-page glanceable table for designers and content creators. Print this. Pin it to the wall.

## 12.1 Master Progression Table

| Age Band | Working Memory | Activity Types | Reflection Prompt | Feedback Style | Assessment | Session Limits |
|----------|---------------|----------------|-------------------|----------------|------------|----------------|
| **3-5** | 2-3 items | Image-choice, Drag-drop (2-3 cat), Yes-No, Emotion-face | "Which one do you think?" + 😊😐😢 | Immediate animation + TTS, positive only, consequence-based | Mastery ≥80% over 3 sessions, 3-4 Qs | 10-15 min, 3-4 Qs |
| **5-7** | 3-4 items | Scenario-choice, Sequence-ordering (4-5 steps), Pattern-completion, What-next | "Did you know or guess?" | Specific + process-focused, TTS auto-play | Mastery ≥80% over 3 sessions, 4-5 Qs | 15-20 min, 4-5 Qs |
| **8-10** | 5 items | Multi-step-consequence, Strategy-game, Slider-allocation, Timeline-planning | "How did you figure that out?" [MC] | Strategy praise, growth mindset, metacognitive | Mastery ≥80%, interleaved review, rubric-scored | 20-25 min, 5-6 Qs |
| **11-13** | 5-7 items | Ethical-dilemma, Case-study, Debate, System-diagram, Multi-variable | "What was your strategy?" [Text] | Challenge assumptions, connect to identity | Mastery ≥80%, rubric + self-assessment | 25-30 min, 6-7 Qs |
| **14-17** | 7 items | All types incl. Formal-logic, Argument-construction, Source-evaluation | "What patterns in your thinking?" [Open] | Peer-level, metacognitive challenge | Mastery ≥80%, portfolio + rubric | 30-40 min, 7-8 Qs |

## 12.2 Skill Progression Flowchart (Per Age Band)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    CHILD THINKING OS — LEARNING LOOP                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────┐    ┌──────────────┐    ┌──────────────┐              │
│  │ ASSESS   │───▶│ ADAPTIVE     │───▶│ PRESENT      │              │
│  │ (ZPD     │    │ ENGINE       │    │ QUESTION     │              │
│  │  zone)   │    │ .decide()    │    │              │              │
│  └──────────┘    └──────────────┘    └──────┬───────┘              │
│       ▲                                      │                      │
│       │                                      ▼                      │
│  ┌──────────┐    ┌──────────────┐    ┌──────────────┐              │
│  │ UPDATE   │◀───│ REFLECT      │◀───│ CHILD        │              │
│  │ MASTERY  │    │ (age-        │    │ RESPONDS     │              │
│  │ + SPACE  │    │  appropriate)│    │              │              │
│  └──────────┘    └──────────────┘    └──────────────┘              │
│                                                                     │
│  If mastery ≥80% (3 sessions) ──▶ UNLOCK next skill                │
│  If attention waning ──▶ ENGAGEMENT PROTOCOL (§15)                  │
│  If session time exceeded ──▶ GENTLE WIND-DOWN                      │
└─────────────────────────────────────────────────────────────────────┘
```

## 12.3 Feedback Style Progression

```
Ages 3-5:   🎉 Animation + Sound + TTS   →  "Yay! The pattern continues!"
Ages 5-7:   🎯 Specific + TTS            →  "You saw the ABAB pattern!"
Ages 8-10:  🧩 Strategy-focused           →  "You planned 3 steps ahead — strategic!"
Ages 11-13: 🤔 Challenge assumptions      →  "Is there another way to see this?"
Ages 14-17: 🔬 Peer-level metacognitive   →  "What assumptions are you making?"
```

---

# 13. IMPLEMENTATION BRIDGE — PEDAGOGY → CODE *(NEW v2.0)*

> **Purpose:** Engineers read this section to understand how pedagogical principles map to actual platform code in `packages/pedagogy/`.

## 13.1 AdaptiveEngine — The 4-Strategy Pipeline

**Pedagogical Principle → Code Mapping:**

| Pedagogy Principle | Code Implementation | File | Config Parameter |
|-------------------|---------------------|------|-----------------|
| **Vygotsky's ZPD** (§1.2) | `ZPDStrategy.assess()` | `packages/pedagogy/src/adaptive-engine/ZPDStrategy.ts` | `zpd.targetAccuracy: 0.70` |
| **Spaced Repetition** (§4.1) | `SpacedRepetitionStrategy.shouldReview()` | `packages/pedagogy/src/adaptive-engine/SpacedRepetitionStrategy.ts` | SM-2: interval × 2.0 on correct, × 0.5 on lapse |
| **Desirable Difficulties** (§4.5) | `AdaptiveDifficultyStrategy.recommend()` | `packages/pedagogy/src/strategies/AdaptiveDifficultyStrategy.ts` | difficulty: easy → medium → hard → expert |
| **Interleaving** (§4.2) | `coverageTargetPerSession: 3` | `AdaptiveEngine.ts` | Ages 8+: 2-3 distinct skills per session |
| **Deliberate Practice** (§5.3) | `weaknessThreshold: 0.6` | `AdaptiveEngine.ts` | Accuracy < 60% = "weak" → prioritized |

## 13.2 Decision Priority (Pseudo-Code)

```
FUNCTION AdaptiveEngine.decide(input):
  
  // Priority 1: SPACING (Ebbinghaus Forgetting Curve, §4.1)
  // "Is any mastered skill overdue for review?"
  FOR EACH skill IN masteryMap WHERE mastery = 'mastered':
    IF timeSinceLastReview > spacingInterval:
      RETURN { skill, difficulty: lastDifficulty, reason: "spaced review" }
  
  // Priority 2: WEAKNESS-FIRST (Deliberate Practice, §5.3)
  // "Are there skills below 60% accuracy?"
  FOR EACH skill IN weakSkills (accuracy < weaknessThreshold):
    IF skill NOT YET covered this session:
      zpd = ZPDStrategy.assess(historyForSkill)
      RETURN { skill, difficulty: zpd.suggestedDifficulty, reason: "weakness focus" }
  
  // Priority 3: COVERAGE (Interleaving, §4.2)
  // "Have we covered enough distinct skills this session?"
  IF skillsCoveredThisSession.count < coverageTargetPerSession (default: 3):
    nextUncovered = findUncoveredSkill(allSkills, coveredSkills)
    RETURN { nextUncovered, difficulty: ageDefault, reason: "coverage rotation" }
  
  // Priority 4: ZPD FALLBACK (Vygotsky, §1.2)
  // "Continue current skill, adjust difficulty by zone"
  zpd = ZPDStrategy.assess(recentHistory)
  IF accuracy > 85%:  RETURN { currentSkill, difficulty: HARDER, zone: "comfort" }
  IF accuracy 55-85%: RETURN { currentSkill, difficulty: SAME,   zone: "zpd" }
  IF accuracy < 55%:  RETURN { currentSkill, difficulty: EASIER, zone: "frustration" }
```

## 13.3 ZPD Zones — Mapped to UI Behavior

```
┌────────────────────────────────────────────────────────┐
│                    ZONE MAP                             │
│                                                         │
│  accuracy > 85%  │  COMFORT ZONE                        │
│                  │  → Increase difficulty                │
│                  │  → "You're ready for a challenge!"    │
│──────────────────┼──────────────────────────────────────│
│  accuracy 55-85% │  ZPD (OPTIMAL)                       │
│                  │  → Maintain current level             │
│                  │  → Target: ~70% accuracy              │
│                  │  → "You're learning!"                 │
│──────────────────┼──────────────────────────────────────│
│  accuracy < 55%  │  FRUSTRATION ZONE                    │
│                  │  → Decrease difficulty OR scaffold     │
│                  │  → "Let's try a different way!"       │
│                  │  → Add hints, simplify choices         │
└────────────────────────────────────────────────────────┘
```

## 13.4 Interleaving Algorithm (Ages 8+)

```
FUNCTION buildInterleavedSession(skills, ageGroup, sessionLength):
  IF ageGroup IN ['3-5', '5-7']:
    // BLOCKED practice — one skill per session (§4.2, cognitive load)
    RETURN repeatSkill(pickWeakestOrNext(skills), sessionLength)
  
  ELSE:  // Ages 8+
    // INTERLEAVED practice — mix 2-3 skills weighted by mastery
    targetSkillCount = min(3, availableSkills.length)
    weights = skills.map(s => 1.0 - s.mastery)  // lower mastery = higher weight
    selected = weightedSample(skills, weights, targetSkillCount)
    
    // Arrange: A-B-A-C-B pattern (not A-A-A-B-B-B)
    session = []
    FOR i IN range(sessionLength):
      session.push(selected[i % targetSkillCount])
    RETURN shuffle(session)  // randomize within interleaving constraint
```

## 13.5 TTS Integration Rules

| Age Band | TTS Behavior | Code Config | Pedagogy Basis |
|----------|-------------|-------------|----------------|
| **3-5** | Auto-play ALL text, no delay | `tts: { mode: 'auto', delay: 0 }` | Cannot read (§2.1) [1] |
| **5-7** | Auto-play after 3s pause | `tts: { mode: 'auto', delay: 3000 }` | Emergent reading (§3.1) [1] |
| **8-10** | Tap 💬 icon to hear | `tts: { mode: 'on-demand' }` | Fluent readers (§4.1) |
| **11-13** | Optional, hidden unless enabled | `tts: { mode: 'on-demand' }` | Adult fluency |
| **14-17** | Rarely needed | `tts: { mode: 'off', available: true }` | Expert fluency |

---

# 14. ASSESSMENT RUBRICS PER PILLAR *(NEW v2.0)*

> **Purpose:** Content creators use these rubrics to ensure consistent scoring. Engineers use them to validate `qualityRank` assignment.

**Research Basis:** Black & Wiliam (1998) — formative assessment frameworks; Hattie & Timperley (2007) — feedback specificity. [11, 12]

## 14.1 Universal Assessment Principles

**We use `qualityRank` (0 = best), NOT `isCorrect` (true/false).**

Choices have gradations of quality, not binary right/wrong. This aligns with Commandment #1: consequence-based feedback, not judgment.

```
qualityRank 0: Optimal response — demonstrates full understanding
qualityRank 1: Good response — partial understanding, minor gap
qualityRank 2: Developing response — shows effort but significant gap
qualityRank 3: Needs scaffolding — reveals misconception or random guess
```

**Mastery Definition (Universal):**
- **Mastered:** ≥80% of responses at qualityRank 0-1 across 3+ sessions
- **Developing:** 60-79% at qualityRank 0-1
- **Novice:** <60% at qualityRank 0-1
- **Not Started:** No data

## 14.2 LOGIC Pillar Rubric

| Dimension | qualityRank 0 | qualityRank 1 | qualityRank 2 | qualityRank 3 |
|-----------|--------------|--------------|--------------|--------------|
| **Pattern Recognition** | Identifies pattern on first attempt | Identifies after 1 hint | Needs 2+ hints | Random / no pattern seen |
| **Cause-Effect** | Predicts correct consequence | Predicts related but imprecise | Identifies cause but wrong effect | No causal reasoning |
| **Sequence Ordering** | Correct order, first attempt | 1 swap error | 2+ swap errors | Random ordering |
| **Deductive Reasoning** | Correct conclusion + valid reasoning | Correct conclusion, weak reasoning | Wrong conclusion, some valid steps | No logical connection |

## 14.3 EQ Pillar Rubric

| Dimension | qualityRank 0 | qualityRank 1 | qualityRank 2 | qualityRank 3 |
|-----------|--------------|--------------|--------------|--------------|
| **Emotion Recognition** | Correct emotion + context | Correct emotion, no context | Related emotion (sad→disappointed) | Unrelated emotion |
| **Perspective-Taking** | Accurately describes other's view | Partially correct perspective | Own perspective projected | No perspective attempt |
| **Empathy Response** | Appropriate + compassionate | Appropriate but surface-level | Well-meaning but mismatched | Dismissive or unrelated |
| **Self-Regulation** | Names strategy + explains when | Names strategy only | Recognizes need but no strategy | No regulation awareness |

## 14.4 FIN Pillar Rubric (Premium)

| Dimension | qualityRank 0 | qualityRank 1 | qualityRank 2 | qualityRank 3 |
|-----------|--------------|--------------|--------------|--------------|
| **Budgeting** | Balanced budget, prioritized needs | Budget works, suboptimal priorities | Overspent in 1 category | No budget logic |
| **Saving Concept** | Explains why + plans | Understands but no plan | Identifies as "good" | No saving awareness |
| **Spending Decisions** | Weighs trade-offs, defers gratification | Considers trade-offs, slightly impulsive | Always chooses "want" over "need" | Random spending |

## 14.5 LIFE / TECH / CIVIC Pillar Rubrics

*Follow same `qualityRank 0-3` pattern. Content creators: define dimension-specific rubrics when authoring questions for these pillars. Each question MUST include rubric annotations in the content JSON.*

## 14.6 Assessment Frequency & Type

| Assessment Type | When | What's Measured | Output | Pedagogy Basis |
|----------------|------|-----------------|--------|----------------|
| **Formative** (every Q) | After each response | qualityRank + time + hints | Real-time feedback + mastery update | §6.1 [11, 12] |
| **Spacing Review** | SM-2 interval triggered | Retention of mastered skills | Maintained/decayed mastery | §4.1 [4, 6] |
| **Coverage Checkpoint** | End of coverage cycle | % sub-skills attempted | Coverage report for parents | §4.2 [6] |
| **Summative** (cycle end) | After all sub-skills covered 1+ times | Mastery distribution per pillar | Badge + parent dashboard | §6.1 [12] |

---

# 15. ENGAGEMENT MONITORING & DISENGAGEMENT PROTOCOL *(NEW v2.0)*

> **Purpose:** How the platform detects waning attention and responds before the child disengages. This is the "heartbeat monitor" of the Thinking OS.

**Research Basis:** Baker et al. (2010) — automated detection of off-task behavior; D'Mello & Graesser (2012) — affect-aware tutoring systems. [18, 19]

## 15.1 Disengagement Signals

| Signal | Detection Method | Threshold | Severity |
|--------|-----------------|-----------|----------|
| **Response time spike** | `responseTimeMs > 2× rollingAverage` | 3 consecutive questions | ⚠️ Medium |
| **Accuracy cliff** | Accuracy drops >30% from session average | 3 consecutive questions | 🔴 High |
| **Inactivity** | No interaction for `ageTimeout` | 1 occurrence (age-adjusted) | ⚠️ Medium |
| **Rage-tapping** | `responseTimeMs < 800ms` + `qualityRank 3` | 3 consecutive | 🔴 High |
| **Session fatigue** | `elapsedMs > 80% of ageMaxSession` | Approaching limit | 🟡 Low |
| **Repeated failure** | Same qualityRank 3 on same skill 3× | 3 consecutive | 🔴 High |

### Age-Adjusted Inactivity Timeouts

| Age Band | Inactivity Timeout | Max Session | Basis |
|----------|-------------------|-------------|-------|
| 3-5 | 20 seconds | 15 minutes | §3.2 Attention spans [8] |
| 5-7 | 25 seconds | 20 minutes | §3.2 |
| 8-10 | 30 seconds | 25 minutes | §3.2 |
| 11-13 | 45 seconds | 30 minutes | §3.2 |
| 14-17 | 60 seconds | 40 minutes | §3.2 |

## 15.2 Response Protocol (Pseudo-Code)

```
FUNCTION onDisengagementDetected(signal, severity, childAge):

  CASE signal = "inactivity":
    speak("Still thinking? Take your time! 💭")
    IF still inactive after 2nd timeout:
      speak("Want to take a break? You can come back anytime! 🌈")
      offerSessionPause()

  CASE signal = "accuracy_cliff":
    // Child is struggling — scaffold (Vygotsky, §1.2)
    decreaseDifficulty()
    insertHint(currentQuestion)
    switchFeedback("effort-praise")  // "You're working hard on this!"
    
  CASE signal = "rage_tapping":
    // Child is frustrated — pause and reset
    insertMicroBreak(animation: "breathing-buddy", duration: 10s)
    speak("Let's take a deep breath together! 🫧")
    THEN resumeWithEasierQuestion()

  CASE signal = "session_fatigue":
    // Natural wind-down (respect attention spans, §3.2)
    remainingQuestions = max(1, 2)
    speak("Almost done! Just {remainingQuestions} more!")
    insertCelebration(sessionSummary)

  CASE signal = "repeated_failure":
    // Skill is too hard — pivot for confidence
    switchToStrongerSkill()  // mastery experience (§5.2)
    scheduleReview(currentSkill, delay: "next_session")
    speak("Let's try something different! You can come back to this one later.")
```

## 15.3 Micro-Break Activities (Age-Appropriate)

| Age Band | Micro-Break | Duration | Purpose |
|----------|------------|----------|---------|
| **3-5** | Breathing buddy animation (expand/contract) | 10s | Calm + reset attention |
| **5-7** | "Shake your hands like a silly octopus!" | 8s | Physical movement reset |
| **8-10** | "Fun fact: Did you know...?" (curiosity hook) | 12s | Re-engage via novelty |
| **11-13** | Progress visualization: "You've grown 3 skills this week!" | 10s | Intrinsic motivation (§7.2) |
| **14-17** | Insight: "Your persistence score is top 10% this week" | 8s | Autonomy + competence (§7.1) |

## 15.4 Analytics Integration

```typescript
// Events published for engagement tracking
// Analytics package subscribes — SessionEngine publishes automatically
type EngagementEvent = {
  signal: 'accuracy_cliff' | 'inactivity' | 'rage_tapping' | 'session_fatigue' | 'repeated_failure';
  severity: 'low' | 'medium' | 'high';
  responseAction: 'scaffold' | 'micro_break' | 'difficulty_decrease' | 'session_end' | 'skill_switch';
  childAge: number;
  ageGroup: AgeGroup;
  sessionElapsedMs: number;
  questionsAnswered: number;
};
```

---

# 16. DO-NOT ZONES — EXPLICIT UI/UX CONSTRAINTS *(NEW v2.0)*

> **Purpose:** Explicit list of what MUST be hidden, greyed out, or blocked per age. Pin this next to your monitor.

## 16.1 Hard Blocks (System-Enforced)

| Feature | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 | Enforcement |
|---------|-----|-----|------|-------|-------|-------------|
| Abstract hypotheticals | 🚫 | 🚫 | ⚠️ Concrete only | ✅ | ✅ | `ContentRegistry` age-gate |
| Ethical dilemmas | 🚫 | 🚫 | 🚫 | ✅ | ✅ | Question type filter |
| Open text input | 🚫 | 🚫 | ⚠️ Short only | ✅ | ✅ | Input component age-gate |
| Formal logic (p→q) | 🚫 | 🚫 | 🚫 | ⚠️ Emerging | ✅ | `SKILL_TAXONOMY.minAge` |
| >3 choices | 🚫 | ⚠️ max 4 | ✅ max 6 | ✅ max 7 | ✅ max 10 | UI constraint |
| Multi-variable (5+) | 🚫 | 🚫 | 🚫 | ✅ | ✅ | Complexity filter |
| Sessions > age max | 🚫 AUTO-END | 🚫 AUTO-END | 🚫 AUTO-END | 🚫 AUTO-END | 🚫 AUTO-END | `SessionEngine` timer |
| TTS disabled | 🚫 FORCE ON | 🚫 FORCE ON | ✅ Optional | ✅ Optional | ✅ Optional | TTS config per age |

## 16.2 Soft Blocks (Design-Enforced, Review-Checked)

| Content Pattern | Why It's Blocked | Applies To | Alternative |
|----------------|-----------------|------------|-------------|
| "You're so smart!" | Fixed mindset praise (§1.3) [10] | ALL ages | "You worked hard on that!" |
| "Wrong" / "Incorrect" | Judgment-based feedback | ALL ages | "Hmm, what happened? Let's see!" |
| Points / coins / leaderboards | Extrinsic motivation (§7.2) [9] | ALL ages | Mastery badges only |
| Comparing to peers | Undermines self-comparison (§1.3) | ALL ages | "You improved 15% since last week!" |
| "What if...?" | Hypothetical > cognitive capacity (§2.1) [1] | 3-7 | "This happened. What comes next?" |
| Steps > working memory | Cognitive overload (§3.1) [7, 8] | Per age | Reduce to age limit |
| Sarcasm / idioms | Literal comprehension only | 3-7 | Simple, direct language |
| "Why did you choose that?" | Cannot introspect (§9.3) | 3-5 | "Which one do you think?" |
| Timer pressure / countdowns | Anxiety, not flow (§7.3) | 3-10 | Self-paced, no time pressure |

## 16.3 Implementation: How Blocks Are Enforced

```typescript
// Content Registry — age-filtered before reaching UI
ContentRegistry.getQuestions({
  ageGroup: child.ageGroup,        // filters by SKILL_TAXONOMY minAge/maxAge
  pillar: 'LOGIC',
  maxChoices: AGE_LIMITS[ageGroup].maxChoices,      // from §12.1
  allowedTypes: AGE_LIMITS[ageGroup].questionTypes,  // from AGE_COGNITIVE_PROFILES §8
});

// Session Engine — enforces session time limits
SessionEngine.configure({
  maxDurationMs: AGE_LIMITS[ageGroup].maxSessionMs,  // from §3.2
  onTimeExceeded: 'gentle-wind-down',  // NOT abrupt cutoff
});

// TTS Port — age-gated behavior
TTSPort.configure({
  mode: AGE_LIMITS[ageGroup].ttsMode,   // 'auto' | 'on-demand' | 'off'
  delay: AGE_LIMITS[ageGroup].ttsDelay, // 0 | 3000 | null
});
```

---

# 17. EVIDENCE BASE & CITATIONS *(Updated v2.0 — grouped by section)*

## Section → Citation Quick Reference

| Section | Key Citations |
|---------|--------------|
| §1 Core Philosophy | [1] Piaget, [2] Vygotsky, [10] Dweck |
| §2 Developmental Psychology | [1] Piaget, [2] Vygotsky, [3] Erikson |
| §3 Cognitive Development | [7] Sweller, [8] Cowan |
| §4 Learning Science | [4] Bjork, [5] Roediger & Karpicke, [6] Dunlosky |
| §5 Skill Acquisition | [6] Dunlosky, [5] Roediger & Karpicke |
| §6 Feedback & Assessment | [11] Hattie & Timperley, [12] Black & Wiliam |
| §7 Motivation & Engagement | [9] Deci & Ryan, [10] Dweck |
| §8 Transfer of Learning | [15] Barnett & Ceci |
| §9 Metacognition | [13] Flavell, [14] Schraw & Dennison, [20] Whitebread, [21] Marulis |
| §10 Cultural & Contextual | [16] Moll, [17] Rogoff |
| §15 Engagement Monitoring | [18] Baker, [19] D'Mello & Graesser |

## Full Reference List

### Developmental Psychology
1. **Piaget, J. (1952).** *The Origins of Intelligence in Children.* Norton.
2. **Vygotsky, L. S. (1978).** *Mind in Society.* Harvard University Press.
3. **Erikson, E. H. (1950).** *Childhood and Society.* Norton.

### Learning Science
4. **Bjork, R. A. (1994).** "Memory and metamemory considerations in the training of human beings." *Metacognition: Knowing about knowing.*
5. **Roediger, H. L., & Karpicke, J. D. (2006).** "The power of testing memory: Basic research and implications for educational practice." *Perspectives on Psychological Science, 1*(3), 181-210.
6. **Dunlosky, J., et al. (2013).** "Improving students' learning with effective learning techniques." *Psychological Science in the Public Interest, 14*(1), 4-58.

### Cognitive Load & Working Memory
7. **Sweller, J. (1988).** "Cognitive load during problem solving: Effects on learning." *Cognitive Science, 12*, 257-285.
8. **Cowan, N. (2001).** "The magical number 4 in short-term memory." *Behavioral and Brain Sciences, 24*, 87-185.

### Motivation
9. **Deci, E. L., & Ryan, R. M. (2000).** "The 'what' and 'why' of goal pursuits: Human needs and the self-determination of behavior." *Psychological Inquiry, 11*, 227-268.
10. **Dweck, C. S. (2006).** *Mindset: The New Psychology of Success.* Random House.

### Feedback & Assessment
11. **Hattie, J., & Timperley, H. (2007).** "The power of feedback." *Review of Educational Research, 77*(1), 81-112.
12. **Black, P., & Wiliam, D. (1998).** "Assessment and classroom learning." *Assessment in Education, 5*(1), 7-74.

### Metacognition
13. **Flavell, J. H. (1979).** "Metacognition and cognitive monitoring: A new area of cognitive–developmental inquiry." *American Psychologist, 34*(10), 906-911.
14. **Schraw, G., & Dennison, R. S. (1994).** "Assessing metacognitive awareness." *Contemporary Educational Psychology, 19*, 460-475.

### Transfer of Learning
15. **Barnett, S. M., & Ceci, S. J. (2002).** "When and where do we apply what we learn? A taxonomy for far transfer." *Psychological Bulletin, 128*(4), 612-637.

### Cultural & Contextual
16. **Moll, L. C., et al. (1992).** "Funds of knowledge for teaching." *Theory into Practice, 31*(2), 132-141.
17. **Rogoff, B. (2003).** *The Cultural Nature of Human Development.* Oxford University Press.

### Engagement & Affect Detection *(NEW v2.0)*
18. **Baker, R. S. J. d., et al. (2010).** "Better to be frustrated than bored: The incidence, persistence, and impact of learners' cognitive-affective states during interactions with three different computer-based learning environments." *International Journal of Human-Computer Studies, 68*(4), 223-241.
19. **D'Mello, S., & Graesser, A. (2012).** "Dynamics of affective states during complex learning." *Learning and Instruction, 22*(2), 145-157.

### Proto-Metacognition in Young Children *(NEW v2.0)*
20. **Whitebread, D., et al. (2009).** "The development of two observational tools for assessing metacognition and self-regulated learning in young children." *Metacognition and Learning, 4*(1), 63-85.
21. **Marulis, L. M., et al. (2016).** "Assessing metacognitive knowledge in 3–5 year olds: the development of a metacognitive knowledge interview." *Metacognition and Learning, 11*(3), 339-368.

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| **1.0** | **Feb 1, 2026** | **Child Psychologist + Education Specialist + Co-Founder Team** | **Initial specification.** |
| **2.0** | **Apr 9, 2026** | **Co-Founder Team** | **Major update: (1) §12 Visual Summary — age band quick-reference table + learning loop flowchart + feedback progression; (2) §13 Implementation Bridge — pedagogy-to-code mapping, AdaptiveEngine pseudo-code, ZPD zone diagram, interleaving algorithm, TTS rules; (3) §14 Assessment Rubrics — qualityRank system, per-pillar rubrics for LOGIC/EQ/FIN, assessment frequency table; (4) §9.3 Proto-Metacognition — micro-metacognition for ages 3-5 with prediction prompts (Whitebread 2009, Marulis 2016); (5) §15 Engagement Monitoring — disengagement signals, response protocol, micro-break activities, analytics integration (Baker 2010, D'Mello 2012); (6) §16 Do-Not Zones — hard/soft blocks per age band with enforcement code; (7) §17 Citations regrouped by section with 4 new references [18-21]. TOC expanded from 12 to 17 sections.** |
| **2.1** | **Apr 24, 2026** | **Pedagogy + Engineering** | **Added §18 — Bloom's Revised Taxonomy as the Vertical Depth Layer (Anderson & Krathwohl 2001). Defines competency decomposition per sub-skill, age × Bloom hard gates, set composition rules, and adaptive Bloom progression. Full spec: `doc/BLOOM_TAXONOMY_LAYER.md`.** |

---

## 18. Bloom's Revised Taxonomy — The Vertical Depth Layer

> **Added:** April 24, 2026 · **Source:** Anderson & Krathwohl (2001),
> *A Taxonomy for Learning, Teaching, and Assessing*.
> **Authoritative spec:** `doc/BLOOM_TAXONOMY_LAYER.md` (P0 binding).
> This section is the *pedagogical justification*; the linked doc is the *operational contract*.

### 18.1 Why we need a depth axis

Sub-skills (`EQ_EMPATHY`, `LOGIC_DEDUCTIVE`, …) tell us *what* is being trained.
Age bands tell us *for whom*. Without a third axis, two questions tagged
`EQ_EMPATHY @ 8-10` can be cognitively miles apart:

- "Which face is sad?" — recognition, ~1 second of thought
- "Design a way to help a classmate who feels excluded." — synthesis, multi-minute thought

Authors silently mix these depths and the adaptive engine cannot tell whether
a child is practising **recall** or **constructing original responses**. Bloom
makes that depth explicit, gates it by age, and lets the engine progress a
child *up the depth ladder within a sub-skill*, not just laterally across
difficulty bands.

### 18.2 The 6 levels (low → high)

| # | Level | Cognitive demand | Example (EQ_EMPATHY) |
|---|-------|------------------|----------------------|
| 1 | **REMEMBER**   | recognize, recall | "Which face is sad?" |
| 2 | **UNDERSTAND** | explain, classify | "Why might Maya feel sad?" |
| 3 | **APPLY**      | use, choose | "Choose what you would say to Maya." |
| 4 | **ANALYZE**    | compare, infer | "Compare Maya's and Aarav's perspectives." |
| 5 | **EVALUATE**   | judge, justify | "Which response best supports Maya, and why?" |
| 6 | **CREATE**     | design, generate | "Write your own ending where everyone feels included." |

Order is binding. The adaptive engine NEVER serves a higher level for a
sub-skill until the child is *proficient* at the lower one for the current age band.

### 18.3 Competencies — the named "movement" within a sub-skill

Each sub-skill is decomposed into 2–4 **competencies**, each owning 1–2 Bloom levels:

```
EQ_EMPATHY
├── EMOTION_RECOGNITION       → REMEMBER, UNDERSTAND
├── PERSPECTIVE_TAKING        → APPLY, ANALYZE
└── SOCIAL_DECISION_MAKING    → EVALUATE, CREATE
```

Stored under `subSkills.<ID>.competencies[]` in `doc/skill-taxonomy.master.json` v1.3.
Identifier format: `<SUB_SKILL_ID>.<COMPETENCY_NAME_UPPER_SNAKE>`.

### 18.4 Age × Bloom — pedagogical justification

The cumulative gates below align with §2.1 (Piaget) and §9 (Metacognition):

| Age | Allowed Bloom Levels | Pedagogical reason |
|-----|----------------------|--------------------|
| 3-5  | REMEMBER, UNDERSTAND | Preoperational — symbolic recall + simple causal explanation; cannot hold 2 mental models |
| 5-7  | + APPLY              | Pre→Concrete — can act on a known rule; choice within a known frame |
| 8-10 | + ANALYZE            | Concrete Operational — decomposition + contrast become available |
| 11-13 | + EVALUATE          | Concrete→Formal — multi-criterion judgement with reasoned justification |
| 14-17 | + CREATE            | Formal Operational — sustained synthesis of original responses graded against criteria |

> **`CREATE` is reserved for graded synthesis at 14+** — younger children of course
> *make* things in Creative Lab, but those tasks are tagged `APPLY` (using divergent
> thinking) or `ANALYZE` (combining ideas). The label denotes *evaluative depth*,
> not the *act of making*. This avoids contradicting §16 Do-Not Zones for ages 3-5.

### 18.5 Pedagogical implications for authoring

- **Vary depth, not just topic.** Two REMEMBER questions on different scenarios are
  still both shallow — author must *also* climb the Bloom ladder over a session.
- **Per-set composition.** A set of 5 must contain ≥2 distinct competencies AND
  (when eligible) ≥2 distinct Bloom levels, lowest first as warm-up.
- **Coverage rule.** ≥2 questions per `(competency × Bloom × age)` triple — small
  pool, repeated practice within depth, then advance.
- **Adaptive progression.** The engine walks REMEMBER → UNDERSTAND → APPLY → … in
  order, advancing only when ≥70% qualityRank ∈ {0,1} on the last 3 attempts at
  the current level. Spaced reviews retain their original Bloom level.

### 18.6 What the research says

- **Anderson & Krathwohl (2001)** — the revised taxonomy reframes the original
  1956 nouns as verbs (REMEMBER vs. KNOWLEDGE) precisely because cognitive *acts*
  are what we assess, not static knowledge states.
- **Bloom et al. (1956)** — established that mastery of lower levels is a
  prerequisite for higher levels; skipping levels produces fragile understanding.
- **Krathwohl (2002)** — argues for explicit Bloom tagging at the question level
  to expose hidden depth biases in curricula (most authored questions cluster at
  REMEMBER/UNDERSTAND because they are easier to write).
- This aligns with our existing **scaffolded progression** (§1.1) and **ZPD**
  (§1.2) — Bloom is the *vertical* axis of ZPD; difficulty is the *horizontal*.

### 18.7 What this changes in code

| Surface | Change |
|---------|--------|
| `QuestionSchema` | adds `competencyId` + `bloomLevel` (optional Phase 1-3, required Phase 4) |
| `skill-taxonomy.master.json` | bumped to v1.3 — `subSkills.<id>.competencies[]` block |
| `@pequemente/shared/types/bloom` | new — `BLOOM_LEVELS`, `BLOOM_GATING_BY_AGE`, helpers |
| `AdaptiveEngine.decide()` | new step `pickLowestUnmasteredBloomForSkill()` |
| `SkillMastery` | replaces scalar mastery with `bloomMasteryMap` per sub-skill |
| Compliance tests | new Rule 10 in `TEST_BIBLE.md` |

> Anything above that contradicts `doc/BLOOM_TAXONOMY_LAYER.md` is wrong;
> the linked doc wins. Then update both in the same PR.

---

## 13. ELITE ADAPTIVE PEDAGOGY (April 2026)

> **Full technical spec:** `doc/ADAPTIVE_LOGIC_ELITE.md`

### 13.1 Pedagogical Rationale

| Enhancement | Research Basis |
|---|---|
| **Micro-Skill Graph** | Precision teaching (Lindsley, 1964): diagnose at the atomic skill level |
| **Confidence Scoring** | Self-regulated learning (Zimmerman, 2002): confident vs. lucky ≠ same mastery |
| **Learner Profiles** | Learning styles as adaptive strategy (Pashler et al., 2009) — not fixed, but dynamic |
| **Adaptive Zones** | Flow theory (Csikszentmihalyi, 1990): balance challenge vs. skill dynamically |
| **NBQ Engine** | Intelligent tutoring systems (VanLehn, 2011): best next step ≠ random |
| **Intervention Engine** | Scaffolding (Wood, Bruner & Ross, 1976): timely support, not constant support |
| **Engagement Intelligence** | Frustration detection (D'Mello & Graesser, 2012): affect-aware tutoring |
| **Predictive Promotion** | Mastery learning (Bloom, 1968): advance when ready, not after fixed time |
| **Data Feedback Loop** | Learning analytics (Siemens, 2013): system improves from aggregate patterns |
| **Explainability** | Parent engagement research: transparency → trust → subscription |

### 13.2 Child Safety in Interventions

All intervention messages follow the NEVER rules:
- ❌ Never "You are wrong" → ✅ "Let's try something different"
- ❌ Never "Game Over" → ✅ "Your brain has been working hard!"
- ❌ Never score-based → ✅ Identity language: "You ARE a careful thinker"
- ❌ Never punitive → ✅ Consequence-based: "Let's explore what happens when..."

### 13.3 Learner Archetypes (Non-Stigmatizing)

| Archetype | Description | NOT labeled as |
|---|---|---|
| Careful Thinker | Takes time, considers options | "Slow learner" |
| Quick Explorer | Energetic, curious | "Impulsive" to the child |
| Persistent Builder | Steady, never gives up | — |
| Cautious Learner | Thoughtful but needs encouragement | "Anxious" |
| Confident Achiever | Fast and accurate | "Gifted" (avoids pressure) |
| Sensitive Explorer | Creative, needs gentle support | "Struggling" |
| Balanced Learner | Well-rounded | — |

> **Rule:** Archetypes are INTERNAL classification for adaptation logic. They are NEVER shown to the child. Parent dashboard uses gentle language only.

---

**This document is the pedagogical backbone of Think-Feel-Play. Every design decision in every other document MUST align with the principles defined here. When in doubt, ask: "What does the research say?"**

**Now go build learning experiences that are scientifically sound AND delightful. 🧠✨**
