# 📚 PEDAGOGY REFERENCE
## Think-Feel-Play — The Science Behind the System

**Version:** 3.0  
**Created:** February 1, 2026  
**Updated:** June 24, 2026  
**Status:** Active — Binding Pedagogical Foundation  
**Authors:** Child Psychologist + Education Specialist + Co-Founder Team  
**Part of:** 18-Document Architecture (Layer 4 — Doc #10)

---

> **Purpose:** This document is the pedagogical foundation for every design decision in Think-Feel-Play. Every age band, every question type, every feedback mechanism, and every skill progression is rooted in developmental psychology, learning science, and evidence-based education research.

---

> **Change log (v2.1 → v3.0 — June 2026):**
> 1. **Structural fixes:** Resolved duplicated §13 (Implementation Bridge vs. Elite Adaptive Pedagogy — Elite is now §24). Moved §18 Bloom to §12 (immediately after Applied Pedagogy per Age Band) so depth axis appears before visual summary and implementation bridge. TOC fully refreshed.
> 2. **Research corrections:** Removed misleading Pashler et al. (2009) citation under Learner Profiles (the paper actually *debunked* modality-based learning styles); reframed Learner Archetypes as pacing/scaffolding/tone adaptation, not modality matching. Added nuance to growth mindset (Sisk et al. 2018, Yeager et al. 2019). Replaced "10,000 hours" framing with deliberate practice + Macnamara et al. (2014). Anchored working memory to Cowan 4±1.
> 3. **New §17 Executive Function Development** (Diamond 2013, Center on the Developing Child 2014, Zelazo 2015).
> 4. **New §18 CASEL Framework for SEL** (CASEL 2020, Durlak et al. 2011) — maps EQ sub-skills to CASEL 5.
> 5. **New §19 Multisensory & Embodied Learning** (Goldin-Meadow 2014, Kontra et al. 2015).
> 6. **New §20 Universal Design for Learning** (CAST UDL Guidelines 3.0, 2024).
> 7. **New §21 Child Rights, Safety & Safeguarding** (UNCRC Art. 12, disclosure-of-harm protocol, PII handling).
> 8. **Modern research updates** added inline: Carpenter, Pan & Butler (2022) for spacing+retrieval; Kapur (2014) productive failure; Sweller et al. (2019) worked-example effect; Bandura (1997) self-efficacy; Ames (1992) mastery vs performance goals; Perry trauma-informed sequencing; Bronfenbrenner (1979) ecological systems.
> 9. **New Appendix A — Author Pedagogy Checklist + Language Guide + Smoke Test.**
> 10. **Citations refreshed and regrouped** (refs [22]–[40] added).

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
12. [Bloom's Revised Taxonomy — The Vertical Depth Layer](#12-blooms-revised-taxonomy--the-vertical-depth-layer) *(moved from §18 in v2.1)*
13. [Visual Summary — Age Band Quick Reference](#13-visual-summary--age-band-quick-reference)
14. [Implementation Bridge — Pedagogy → Code](#14-implementation-bridge--pedagogy--code)
15. [Assessment Rubrics Per Pillar](#15-assessment-rubrics-per-pillar)
16. [Engagement Monitoring & Disengagement Protocol](#16-engagement-monitoring--disengagement-protocol)
17. [Executive Function Development](#17-executive-function-development) *(NEW v3.0)*
18. [CASEL Framework for SEL](#18-casel-framework-for-sel) *(NEW v3.0)*
19. [Multisensory & Embodied Learning](#19-multisensory--embodied-learning) *(NEW v3.0)*
20. [Universal Design for Learning](#20-universal-design-for-learning) *(NEW v3.0)*
21. [Child Rights, Safety & Safeguarding](#21-child-rights-safety--safeguarding) *(NEW v3.0)*
22. [Do-Not Zones — Explicit UI/UX Constraints](#22-do-not-zones--explicit-uiux-constraints)
23. [Elite Adaptive Pedagogy](#23-elite-adaptive-pedagogy) *(renumbered from duplicated §13)*
24. [Evidence Base & Citations](#24-evidence-base--citations)
25. [Appendix A — Operational Tools](#appendix-a--operational-tools) *(NEW v3.0)*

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

**Productive Failure (Kapur, 2014) [22]:** Letting children struggle with a problem *before* direct instruction produces deeper learning than instruction-then-practice. Our Reflection Gate operationalises this: the child attempts, encounters consequence, then receives scaffolded reframing.

---

### 1.2 Socio-Cultural Learning (Vygotsky) + Scaffolding (Wood, Bruner & Ross)
**Core Principle:** Learning is socially constructed. The "Zone of Proximal Development" (ZPD) is where learning happens — tasks just beyond current ability, achievable with **scaffolding** (Wood, Bruner & Ross, 1976) [23].

**Fading Scaffolding (Pea, 2004) [24]:** Support must decrease as competence increases. Permanent scaffolding becomes a crutch.

**How We Apply It:**
- **Adaptive difficulty:** Questions are always in the child's ZPD
- **Scaffolding:** Hints and reflection prompts guide without giving the answer
- **Hint level decreases as mastery rises** (see §14.3 ZPD zones)
- **Cultural tools:** Culturally relevant scenarios (Singapore: hawker centers; Finland: saunas; India: chai; UAE: souks)

**ZPD Detection:**
```
- ≥90% accuracy → BELOW ZPD (too easy) → Increase difficulty
- <40% accuracy → ABOVE ZPD (too hard) → Decrease difficulty / scaffold
- 60-80% accuracy → IN ZPD → Maintain
```

---

### 1.3 Growth Mindset (Dweck) — With Modern Nuance
**Core Principle:** Intelligence is malleable. Effort and strategy matter more than innate talent. Praise the process, not the trait.

**Research nuance (added v3.0):** Dweck's original effect sizes have been challenged. Sisk et al. (2018) [25] meta-analysis found small average effects (d ≈ 0.08) on academic outcomes. Yeager et al. (2019, *Nature*) [26] showed mindset interventions are **most effective for lower-achieving students** and when delivered with fidelity.

**Our position:** We use growth-mindset language not because we expect dramatic IQ gains, but because the **language itself is consequence-based, non-shaming, and identity-affirming** — aligned with Commandment #1. This is defensible regardless of effect-size debate.

**Self-Efficacy (Bandura, 1997) [27]:** Distinct from self-esteem; it is the belief "I can do this specific task." Built through mastery experiences. Our adaptive engine deliberately engineers mastery experiences in the ZPD.

**Mastery vs Performance Goals (Ames, 1992; Elliot, 1999) [28, 29]:** Our platform is explicitly **mastery-oriented** — children are compared only to their past selves; no peer leaderboards.

**Example Feedback Language:**
```typescript
// WRONG (fixed mindset, trait praise):
"You're a genius at logic!" ❌

// RIGHT (growth mindset, process praise + self-comparison):
"Your planning time doubled this week — that means you're thinking deeper. Keep it up!" ✅
```

---

## 1.4 The Think-Feel-Play Synthesis

| Pedagogical Pillar | What It Means for Our Platform |
|-------------------|-------------------------------|
| **Constructivism + Productive Failure** | Child discovers through action; struggle precedes instruction |
| **Socio-Cultural + Scaffolding** | Adaptive ZPD; fading hints; culturally relevant content |
| **Growth Mindset + Self-Efficacy + Mastery Goals** | Process praise, self-comparison, identity language |

---

# 2. DEVELOPMENTAL PSYCHOLOGY FOUNDATIONS

## 2.1 Piaget's Stages of Cognitive Development

| Age | Piaget Stage | Can Do | Can't Do Yet | Design Response |
|-----|-------------|--------|--------------|-----------------|
| **3-5** | Preoperational | Symbolic thought, language, imagination | Abstract logic, conservation, reversibility | Concrete visuals, drag-and-drop, emotion faces |
| **5-7** | Preoperational → Concrete Operational | Beginning logic, classification, ordering | Hypothetical thinking, formal logic | Simple if-then, cause-effect, concrete problems |
| **8-10** | Concrete Operational | Logical reasoning with concrete objects | Abstract hypothetical reasoning | Multi-step problems, strategy games |
| **11-13** | Concrete → Formal Operational | Beginning abstract thought, hypotheticals | Fully mature abstract reasoning | Ethics, systems thinking, hypothetical dilemmas |
| **14-17** | Formal Operational | Abstract logic, hypothetical, metacognition | (Frontal lobe still developing — impulse control) | Complex ethics, formal logic, self-reflection |

### Key Takeaway: Never ask a 5-year-old to think hypothetically.

```
Age 5-7: ❌ "What would happen IF you didn't eat breakfast?"
         ✅ "You skipped breakfast. Your tummy hurts. What do you do?"

Age 14-17: ✅ "What would happen IF climate change continues for 50 years?"
```

---

## 2.2 Erikson's Psychosocial Stages

> **Note (v3.0):** Age boundaries below are adapted slightly to match our platform's age bands. Classic Erikson uses 3-6 (Initiative vs Guilt), 6-11 (Industry vs Inferiority), 12-18 (Identity vs Role Confusion).

| Age | Erikson Stage | Task | Our EQ Content |
|-----|--------------|------|----------------|
| **3-5** | Initiative vs Guilt | "Can I make things happen?" | Autonomy, trying new things |
| **5-7** | Initiative → Industry | Transition to "Am I good at things?" | Beginning competence |
| **8-10** | Industry vs Inferiority | Building skills, peer comparison | Skill-building, handling failure |
| **11-13** | Identity vs Role Confusion | "Who am I?" | Self-awareness, values, peer pressure |
| **14-17** | Identity vs Role Confusion | Identity formation, autonomy | Ethics, relationships, future planning |

---

## 2.3 Theory of Mind Development

> **v3.0 update:** Wellman & Liu (2004) [30] provide a 5-stage scale that is more granular than the 4-stage summary below; consider it for fine-grained EQ design.

| Age | ToM Capability | Design Response |
|-----|---------------|-----------------|
| **3-4** | Emerging — others have feelings | Simple emotion recognition |
| **5-6** | False belief understanding | Perspective-taking |
| **7-8** | Second-order ToM | Complex empathy |
| **9+** | Recursive ToM | Conflict resolution, mediation |

---

## 2.4 Bronfenbrenner's Ecological Systems (added v3.0) [31]

Bronfenbrenner (1979) frames child development inside nested systems:

- **Microsystem** — direct relationships (family, classroom)
- **Mesosystem** — interactions between microsystems (parent-teacher)
- **Exosystem** — settings the child does not directly participate in (parent's workplace)
- **Macrosystem** — culture, values, laws

**Why this matters:** Our Parent Dashboard and Teacher Dashboard are not just product features; they pedagogically activate the **mesosystem** by connecting the child's home and school microsystems through shared insights.

---

# 3. COGNITIVE DEVELOPMENT THEORY

## 3.1 Information Processing & Working Memory

> **v3.0 anchor:** We anchor working memory to **Cowan 4±1** (Cowan, 2001, 2010) [8, 32], not Miller's 7±2. Miller's original 7 referred to chunks under recoding; modern research shows raw item capacity is closer to 4. Treat the numbers below as upper bounds.

| Age | Working Memory | Design |
|-----|---------------|--------|
| **3-5** | 2-3 items | Max 3 choices, max 3 items to sort |
| **5-7** | 3-4 items | Max 4 choices, 4-5 step sequences |
| **8-10** | ~5 items | Max 5-6 choices, 5-7 step problems |
| **11-13** | 4-6 items (approaching adult) | 5-7 variables |
| **14-17** | 4-6 items (adult) | Complex multi-variable problems |

**Cognitive Load Theory (Sweller, 1988; Sweller, van Merriënboer & Paas, 2019) [7, 33]:**
- **Minimize extraneous load** — clean UI, no distractions
- **Manage intrinsic load** — age-appropriate complexity, scaffolding
- **Maximize germane load** — reflection, metacognitive questions

**Worked-Example Effect (Sweller et al., 2019) [33]:** For novices, worked examples beat problem-solving practice. As expertise rises, the effect *reverses* (the expertise-reversal effect). Implication: low-mastery children benefit from showing the solution first; high-mastery children benefit from solving cold.

---

## 3.2 Attention Development

| Age | Sustained Attention | Session Design |
|-----|---------------------|----------------|
| **3-5** | 5-10 min | 10-15 min, 3-4 questions |
| **5-7** | 10-15 min | 15-20 min, 4-5 questions |
| **8-10** | 15-25 min | 20-25 min, 5-6 questions |
| **11-13** | 20-30 min | 25-30 min, 6-7 questions |
| **14-17** | 30-45 min | 30-40 min, 7-8 questions |

**Design Principle:** End BEFORE attention wanes. Leave them wanting more.

---

# 4. LEARNING SCIENCE PRINCIPLES

## 4.1 Spacing + Retrieval — Combined Effects (v3.0)

> **Anchor reference:** Carpenter, Pan & Butler (2022) [34], *The science of effective learning with spacing and retrieval practice* — the definitive modern review.

**Spaced Repetition (Ebbinghaus; Bjork, 1994) [4]:** Information is forgotten unless reviewed at strategic intervals. Spacing > massed practice for long-term retention.

**Retrieval Practice / Testing Effect (Roediger & Karpicke, 2006) [5]:** Actively recalling beats passive review.

**Combined (Carpenter et al., 2022) [34]:** Spacing + retrieval together produces the strongest long-term retention. No universal interval exists; the principle is to *return after the child has forgotten some, but not all,* of the material.

**Our implementation:**
```
Day 1: Learn LOGIC_PATTERNS
Day 3: First retrieval review
Day 7: Second review
Day 14: Third review
Day 30: Fourth review
```

---

## 4.2 Interleaving vs Blocking

**Research:** Interleaving improves **long-term retention** and **transfer** at the cost of short-term performance.

**Our approach:**
- **Ages 3-7:** Blocked practice — cognitive load management
- **Ages 8+:** Interleaved — better long-term learning

---

## 4.3 Retrieval Practice (Testing Effect)
See §4.1 combined section.

---

## 4.4 Elaborative Interrogation
Asking "why" and "how" deepens understanding. Operationalised through Reflection prompts.

---

## 4.5 Desirable Difficulties (Bjork)
Learning should be *slightly* difficult — too easy = no learning; too hard = quit.

---

# 5. SKILL ACQUISITION MODELS

## 5.1 Bloom's Taxonomy (Revised)

Brief summary here — **full vertical depth treatment in §12.**

| Level | Example |
|-------|---------|
| Remember | "Which coin is 5 cents?" |
| Understand | "Why is the plant sad?" |
| Apply | "Plan your Saturday schedule" |
| Analyze | "What pattern do you see?" |
| Evaluate | "Which budget is better? Why?" |
| Create | "Design a fair way to split this" |

---

## 5.2 Mastery Learning (Bloom)

Every child can master every skill given enough time. No time limits on learning; mastery threshold ≥80% across 3+ sessions.

---

## 5.3 Deliberate Practice (Ericsson) — With Modern Nuance (v3.0)

> **v3.0 correction:** We previously framed expertise as "10,000 hours of deliberate practice." Ericsson himself rejected the simplistic 10,000-hour framing (popularised by Gladwell). Macnamara et al. (2014) [35] meta-analysis found deliberate practice explained only ~26% of variance in education skill domains — important, but not deterministic.

**Refined principle:** Focused, effortful, feedback-rich practice in the ZPD predicts skill growth — but practice is necessary, not sufficient. Quality of feedback, scaffolding, motivation, and prior knowledge all matter.

---

# 6. FEEDBACK & ASSESSMENT THEORY

## 6.1 Formative vs Summative
- **Every question = formative** (immediate feedback)
- **End of cycle = summative** ("You mastered 8/12 skills")

## 6.2 Feedback Timing & Specificity (Hattie & Timperley, 2007) [11]

Effective feedback is **immediate, specific, process-focused, actionable**.

| ❌ Ineffective | ✅ Effective |
|---------------|-------------|
| "Good job!" | "Great strategy! You checked the fuel before leaving." |
| "Wrong." | "The car stopped. What might you have forgotten to check?" |
| "You're smart!" | "You tried 3 times before you got it — that's persistence!" |

## 6.3 Feedback Sandwich
1. Affirm effort
2. Identify gap
3. Guide next step

---

# 7. MOTIVATION & ENGAGEMENT

## 7.1 Self-Determination Theory (Deci & Ryan) [9]

Three needs: **Autonomy, Competence, Relatedness.**

| Need | How We Fulfill It |
|------|-------------------|
| Autonomy | Child chooses game mode, breaks, duration |
| Competence | Adaptive ZPD success zone (60-80%), visible mastery progress (vs. past self) |
| Relatedness | Conversation starters, parent/teacher dashboards |

## 7.2 Intrinsic vs Extrinsic — Mastery Goals (Ames, 1992) [28]

Over-reliance on extrinsic rewards undermines intrinsic motivation. Our platform uses **mastery goals**, not performance goals — no points, coins, leaderboards, or peer comparison.

## 7.3 Flow State (Csikszentmihalyi)
Adaptive difficulty = flow maintenance.

---

# 8. TRANSFER OF LEARNING

**Near vs Far Transfer (Barnett & Ceci, 2002) [15]:**
- Free tier (EQ, LOGIC) → near transfer
- Premium tier (FIN, LIFE, TECH, CIVIC) → far transfer

How to teach for transfer: abstract principles, varied contexts, explicit connections, reflection on strategy.

---

# 9. METACOGNITION DEVELOPMENT

## 9.1 What Is Metacognition?
Thinking about thinking. Knowledge + regulation of one's own thought.

| Age | Stage |
|-----|-------|
| 3-5 | Proto-metacognition (see §9.3) |
| 5-7 | Emerging — binary "I know" vs "I guess" |
| 8-10 | Developing — can explain simple strategies |
| 11-13 | Functional — plan, monitor, adjust |
| 14-17 | Advanced — analyze own biases |

## 9.2 How We Teach Metacognition
Age-appropriate reflection prompts (see Visual Summary §13).

## 9.3 Proto-Metacognition for Ages 3-5 (Whitebread, 2009; Marulis, 2016) [20, 21]
- ✅ Prediction, not reflection
- ✅ Concrete, visible objects
- ✅ Binary response (👍/👎)
- ❌ NEVER "Why did you choose that?" at ages 3-5

---

# 10. CULTURAL & CONTEXTUAL LEARNING

**Situated Cognition + Funds of Knowledge (Moll et al., 1992; Rogoff, 2003) [16, 17]:**
- Multilingual: 5 languages (en, es, hi, ar, de)
- Diverse characters, foods, scenarios
- Parent conversation starters activate family knowledge
- Cultural relevance is a **content rule**, not just translation

---

# 11. APPLIED PEDAGOGY PER AGE BAND

## Ages 3-5: Tiny Explorers
- Concrete visuals, drag-and-drop, emotion faces, TTS mandatory
- ❌ NO abstracts, hypotheticals, multi-step logic

## Ages 5-7: Early Explorers
- Cause-effect, simple sequences, binary reflection, TTS mandatory
- ❌ NO abstract hypotheticals

## Ages 8-10: Young Thinkers
- Multi-step problems, real-world scenarios, strategy reflection, TTS optional
- Interleaved practice begins

## Ages 11-13: Preteens
- Ethical dilemmas, hypotheticals, systems thinking, open text reflection
- Complex multi-variable (5-7 vars)

## Ages 14-17: Teens
- Formal logic, metacognition, complex ethics, long-term planning
- Expert difficulty (8-10 vars)

---

# 12. BLOOM'S REVISED TAXONOMY — THE VERTICAL DEPTH LAYER

> **Source:** Anderson & Krathwohl (2001) [36], *A Taxonomy for Learning, Teaching, and Assessing.*  
> **Authoritative spec:** `doc/BLOOM_TAXONOMY_LAYER.md` (P0 binding).  
> **Moved to §12 in v3.0** — depth axis must be understood before Visual Summary (§13) and Implementation Bridge (§14).

## 12.1 Why we need a depth axis

Sub-skills tell us *what*; age bands tell us *for whom*. Without a depth axis, two questions tagged `EQ_EMPATHY @ 8-10` can be cognitively miles apart:
- "Which face is sad?" (recall, ~1 sec)
- "Design a way to help an excluded classmate" (synthesis, minutes)

Bloom makes that depth explicit, gates it by age, and lets the engine progress a child *up the depth ladder within a sub-skill*.

## 12.2 The 6 levels (low → high)

| # | Level | Cognitive demand | Example (EQ_EMPATHY) |
|---|-------|------------------|----------------------|
| 1 | REMEMBER   | recognize, recall | "Which face is sad?" |
| 2 | UNDERSTAND | explain, classify | "Why might Maya feel sad?" |
| 3 | APPLY      | use, choose | "Choose what you would say to Maya." |
| 4 | ANALYZE    | compare, infer | "Compare Maya's and Aarav's perspectives." |
| 5 | EVALUATE   | judge, justify | "Which response best supports Maya, and why?" |
| 6 | CREATE     | design, generate | "Write an ending where everyone feels included." |

## 12.3 Competencies — named "movement" within a sub-skill

```
EQ_EMPATHY
├── EMOTION_RECOGNITION       → REMEMBER, UNDERSTAND
├── PERSPECTIVE_TAKING        → APPLY, ANALYZE
└── SOCIAL_DECISION_MAKING    → EVALUATE, CREATE
```

## 12.4 Age × Bloom — pedagogical justification

| Age | Allowed Bloom Levels | Reason |
|-----|----------------------|--------|
| 3-5  | REMEMBER, UNDERSTAND | Preoperational — symbolic recall + simple causal explanation |
| 5-7  | + APPLY              | Can act on a known rule |
| 8-10 | + ANALYZE            | Decomposition + contrast become available |
| 11-13 | + EVALUATE          | Multi-criterion judgement |
| 14-17 | + CREATE            | Graded synthesis of original responses |

> **`CREATE` is reserved for graded synthesis at 14+** — younger children *make* things in Creative Lab, but those tasks are tagged APPLY or ANALYZE.

## 12.5 Authoring rules
- Vary depth, not just topic.
- Per-set composition: ≥2 distinct competencies, ≥2 Bloom levels (when eligible), lowest first.
- Coverage: ≥2 questions per (competency × Bloom × age) triple.
- Adaptive progression: walk REMEMBER → UNDERSTAND → APPLY → … advancing on ≥70% qualityRank ∈ {0,1} over last 3 attempts.

## 12.6 Research basis
- Anderson & Krathwohl (2001) [36] — verbs over nouns; cognitive acts are what we assess.
- Krathwohl (2002) [37] — explicit Bloom tagging exposes hidden depth bias (most authored questions cluster at REMEMBER/UNDERSTAND).
- Aligns with ZPD (§1.2): Bloom is the *vertical* axis of ZPD; difficulty is the *horizontal*.

---

# 13. VISUAL SUMMARY — AGE BAND QUICK REFERENCE

## 13.1 Master Progression Table

| Age | Working Memory | Activity Types | Reflection | Feedback | Session |
|-----|---------------|----------------|------------|----------|---------|
| **3-5** | 2-3 | Image-choice, Drag-drop, Emotion-face | "Which do you think?" + 😊😐😢 | Animation + TTS, positive | 10-15 min, 3-4 Qs |
| **5-7** | 3-4 | Scenario-choice, Sequence-ordering, Pattern | "Did you know or guess?" | Specific, process-focused | 15-20 min, 4-5 Qs |
| **8-10** | 5 | Multi-step, Strategy, Slider | "How did you figure it out?" [MC] | Strategy praise, growth | 20-25 min, 5-6 Qs |
| **11-13** | 5-7 | Ethical-dilemma, Case-study, Debate | "What was your strategy?" [Text] | Challenge assumptions | 25-30 min, 6-7 Qs |
| **14-17** | 7 | + Formal-logic, Argument-construction | "Patterns in your thinking?" [Open] | Peer-level metacognitive | 30-40 min, 7-8 Qs |

## 13.2 Learning Loop

```
┌─────────────────────────────────────────────────────────────────────┐
│                CHILD THINKING OS — LEARNING LOOP                    │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────┐    ┌──────────────┐    ┌──────────────┐              │
│  │ ASSESS   │───▶│ ADAPTIVE     │───▶│ PRESENT      │              │
│  │ (ZPD)    │    │ ENGINE       │    │ QUESTION     │              │
│  └──────────┘    └──────────────┘    └──────┬───────┘              │
│       ▲                                      │                      │
│  ┌──────────┐    ┌──────────────┐    ┌──────▼───────┐              │
│  │ UPDATE   │◀───│ REFLECT      │◀───│ CHILD        │              │
│  │ MASTERY  │    │ (age-approp) │    │ RESPONDS     │              │
│  └──────────┘    └──────────────┘    └──────────────┘              │
└─────────────────────────────────────────────────────────────────────┘
```

## 13.3 Feedback Style Progression

```
Ages 3-5:   🎉 Animation + Sound + TTS   →  "Yay! The pattern continues!"
Ages 5-7:   🎯 Specific + TTS            →  "You saw the ABAB pattern!"
Ages 8-10:  🧩 Strategy-focused           →  "You planned 3 steps ahead!"
Ages 11-13: 🤔 Challenge assumptions      →  "Is there another way to see this?"
Ages 14-17: 🔬 Peer-level metacognitive   →  "What assumptions are you making?"
```

---

# 14. IMPLEMENTATION BRIDGE — PEDAGOGY → CODE

## 14.1 AdaptiveEngine — Pedagogy → Code Mapping

| Pedagogy Principle | Code Implementation | File |
|--------------------|---------------------|------|
| Vygotsky's ZPD (§1.2) | `ZPDStrategy.assess()` | `packages/pedagogy/src/adaptive-engine/ZPDStrategy.ts` |
| Spacing (§4.1) | `SpacedRepetitionStrategy` | `SpacedRepetitionStrategy.ts` |
| Desirable Difficulties (§4.5) | `AdaptiveDifficultyStrategy` | `strategies/AdaptiveDifficultyStrategy.ts` |
| Interleaving (§4.2) | `coverageTargetPerSession: 3` | `AdaptiveEngine.ts` |
| Deliberate Practice (§5.3) | `weaknessThreshold: 0.6` | `AdaptiveEngine.ts` |
| Bloom depth (§12) | `pickLowestUnmasteredBloomForSkill()` | `AdaptiveEngine.ts` |

## 14.2 Decision Priority

```
1. SPACING — mastered skill overdue → schedule review
2. WEAKNESS — skill <60% accuracy → prioritize
3. COVERAGE — interleave new sub-skills
4. ZPD FALLBACK — adjust difficulty by zone
   + 4b. BLOOM PROGRESSION — climb depth ladder within sub-skill
```

## 14.3 ZPD Zones

```
accuracy > 85%  │  COMFORT  →  Increase difficulty
accuracy 55-85% │  ZPD      →  Maintain  (target ~70%)
accuracy < 55%  │  FRUSTRA  →  Decrease / scaffold
```

## 14.4 TTS Rules

| Age | TTS | Config |
|-----|-----|--------|
| 3-5 | Auto, no delay | `{ mode: 'auto', delay: 0 }` |
| 5-7 | Auto, 3s delay | `{ mode: 'auto', delay: 3000 }` |
| 8-10 | Tap to hear | `{ mode: 'on-demand' }` |
| 11-13 | Optional | `{ mode: 'on-demand' }` |
| 14-17 | Rarely needed | `{ mode: 'off', available: true }` |

---

# 15. ASSESSMENT RUBRICS PER PILLAR

## 15.1 Universal Principles

We use `qualityRank` (0 = best), NOT `isCorrect`.

```
qualityRank 0: Optimal — full understanding
qualityRank 1: Good — partial understanding
qualityRank 2: Developing — significant gap
qualityRank 3: Needs scaffolding — misconception or guess
```

**Mastery:** ≥80% at qualityRank 0-1 across 3+ sessions.

## 15.2 LOGIC Rubric

| Dimension | qR 0 | qR 1 | qR 2 | qR 3 |
|-----------|------|------|------|------|
| Pattern Recognition | First-attempt | After 1 hint | 2+ hints | Random |
| Cause-Effect | Correct + precise | Related but imprecise | Cause right, effect wrong | No causal reasoning |
| Sequence | Correct order | 1 swap | 2+ swaps | Random |
| Deductive | Correct + valid reasoning | Correct, weak reasoning | Wrong, some valid steps | No logic |

## 15.3 EQ Rubric

| Dimension | qR 0 | qR 1 | qR 2 | qR 3 |
|-----------|------|------|------|------|
| Emotion Recognition | Correct + context | Correct, no context | Related (sad→disappointed) | Unrelated |
| Perspective-Taking | Accurate other's view | Partial | Own projected | None |
| Empathy Response | Appropriate + compassionate | Surface-level | Mismatched | Dismissive |
| Self-Regulation | Strategy + timing | Strategy only | Need recognized, no strategy | None |

## 15.4 FIN Rubric

| Dimension | qR 0 | qR 1 | qR 2 | qR 3 |
|-----------|------|------|------|------|
| Budgeting | Balanced + prioritized | Works, suboptimal | Overspent 1 cat | No logic |
| Saving | Explains + plans | Understands, no plan | "Good" only | None |
| Spending | Weighs trade-offs | Slight impulse | Want > Need always | Random |

## 15.5 Frequency

| Type | When | Pedagogy |
|------|------|----------|
| Formative | Every Q | §6.1 [11, 12] |
| Spacing Review | SM-2 triggered | §4.1 [34] |
| Coverage Checkpoint | End of cycle | §4.2 |
| Summative | After all sub-skills covered | §6.1 |

---

# 16. ENGAGEMENT MONITORING & DISENGAGEMENT PROTOCOL

> **Trauma-Informed Sequencing (Perry, 2014) [38]:** Sensory regulation → relational safety → cognitive task. Order matters. Our micro-break activities (breathing buddy) operationalise this.

## 16.1 Disengagement Signals

| Signal | Threshold | Severity |
|--------|-----------|----------|
| Response time spike | 2× rolling avg, 3 consecutive | ⚠️ Medium |
| Accuracy cliff | >30% drop, 3 consecutive | 🔴 High |
| Inactivity | Age-adjusted timeout | ⚠️ Medium |
| Rage-tapping | <800ms + qR 3, 3 consecutive | 🔴 High |
| Session fatigue | >80% age max | 🟡 Low |
| Repeated failure | Same qR 3, same skill, 3× | 🔴 High |

## 16.2 Age-Adjusted Timeouts

| Age | Inactivity | Max Session |
|-----|------------|-------------|
| 3-5 | 20s | 15 min |
| 5-7 | 25s | 20 min |
| 8-10 | 30s | 25 min |
| 11-13 | 45s | 30 min |
| 14-17 | 60s | 40 min |

## 16.3 Response Protocol

- **Inactivity** → "Still thinking? Take your time! 💭"
- **Accuracy cliff** → decrease difficulty + insert hint + effort-praise
- **Rage-tapping** → micro-break (breathing buddy) → easier question
- **Session fatigue** → wind-down celebration
- **Repeated failure** → switch to stronger skill (confidence) + schedule review

## 16.4 Micro-Breaks

| Age | Break |
|-----|-------|
| 3-5 | Breathing buddy 10s |
| 5-7 | "Silly octopus shake" 8s |
| 8-10 | Fun fact 12s |
| 11-13 | "You grew 3 skills this week" 10s |
| 14-17 | "Persistence score top 10%" 8s |

---

# 17. EXECUTIVE FUNCTION DEVELOPMENT *(NEW v3.0)*

> **Anchor reference:** Diamond, A. (2013). "Executive Functions." *Annual Review of Psychology, 64*, 135-168 [39] — the definitive modern review.  
> **Center on the Developing Child, Harvard (2014)** [40] — applied EF practice guide.  
> **Zelazo (2015)** [41] — Dimensional Change Card Sort.

## 17.1 Why EF Deserves Its Own Section

Executive Function (EF) predicts academic success **more strongly than IQ** in early childhood (Diamond, 2013). EF is rapidly developing ages 3-7 and continues through adolescence (frontal lobe maturation). Many of our activities — rule-switch sorting, "wait-listen-choose," Tower of Hanoi — ARE EF training, but were not previously named as such.

## 17.2 The Three Core EF Components (Diamond, 2013)

| Component | Definition | Our Activities |
|-----------|------------|----------------|
| **Working Memory** | Hold + manipulate info in mind | Memory tiles, sequence recall, "remember 3 magic words" |
| **Inhibitory Control** | Suppress dominant response | "Listen-before-tap," Stroop-style games, "wait for the signal" |
| **Cognitive Flexibility** | Switch rules/perspectives | Rule-switch sorting, perspective-take, "now sort by colour, now by shape" |

## 17.3 Higher-Order EF (Built on the Three Core)

- **Planning** — multi-step task ordering
- **Problem-Solving** — goal-directed reasoning
- **Self-Regulation** — emotional + behavioural control

## 17.4 EF by Age Band

| Age | Working Memory | Inhibitory Control | Cognitive Flexibility | Design |
|-----|---------------|--------------------|-----------------------|--------|
| 3-5 | 2-3 items | Emerging — wait 5-10s | Single rule | "Wait, listen, choose," 1-rule sort |
| 5-7 | 3-4 items | Wait 10-15s | 2-rule switch | "Find what changed," simple sort-switch |
| 8-10 | ~5 items | Sustained inhibition | Multi-rule | Multi-step plan, strategy comparison |
| 11-13 | 5-6 | Adult-like | Flexible, abstract | Abstract rule-switch, multi-criterion |
| 14-17 | 6-7 | Adult | Adult | Independent planning, revision scheduling |

## 17.5 EF Game Family (cross-pillar)

- **Listen-before-tap** — inhibition
- **Remember the sequence** — working memory
- **Switch the sorting rule** — cognitive flexibility
- **Plan the sentence/mission** — planning
- **Find the changed clue** — working memory + attention
- **Ignore the distractor** — inhibition

## 17.6 EF + Other Pillars

EF underlies every other skill. A child failing LOGIC_PATTERNS may not have a pattern-recognition deficit — they may have an EF deficit (cannot hold 3 items in mind while comparing). Future versions of the adaptive engine should distinguish "skill weakness" from "EF load too high."

---

# 18. CASEL FRAMEWORK FOR SEL *(NEW v3.0)*

> **Anchor reference:** CASEL (Collaborative for Academic, Social, and Emotional Learning) Framework [42].  
> **Durlak et al. (2011)** [43] meta-analysis — SEL programs improved academic outcomes by 11 percentile points.

## 18.1 Why CASEL Matters

Every educator and school district in the US (and increasingly globally) knows CASEL. Mapping our EQ pillar to CASEL 5 makes the platform **immediately legible to school buyers and curriculum directors**.

## 18.2 The CASEL 5 Competencies

1. **Self-Awareness** — recognizing one's emotions, strengths, values
2. **Self-Management** — regulating emotions, managing stress, goal-setting
3. **Social Awareness** — empathy, perspective-taking, respect for diversity
4. **Relationship Skills** — communication, cooperation, conflict resolution
5. **Responsible Decision-Making** — ethical, constructive choices

## 18.3 EQ Sub-Skill → CASEL Mapping

| EQ Sub-Skill | Primary CASEL | Secondary CASEL |
|--------------|---------------|------------------|
| EQ_EMOTION_RECOGNITION | Self-Awareness | Social Awareness |
| EQ_EMPATHY | Social Awareness | Relationship Skills |
| EQ_SELF_REGULATION | Self-Management | Self-Awareness |
| EQ_CONFLICT_RESOLUTION | Relationship Skills | Responsible Decision-Making |
| EQ_VALUES_ETHICS | Responsible Decision-Making | Self-Awareness |

## 18.4 CASEL in the Reflection Gate

The Reflection Gate (validate → reframe → invite) is the platform's primary SEL surface:
- **Validate** activates Self-Awareness
- **Reframe** activates Social Awareness + Responsible Decision-Making
- **Invite** activates Self-Management + Relationship Skills

## 18.5 SEL Research Snapshot

- Durlak et al. (2011) [43]: SEL programs → 11-percentile-point academic gain, improved social behaviour, reduced emotional distress.
- Mahoney et al. (2018) [44]: long-term follow-up — effects persist into adulthood (income, education, mental health).

---

# 19. MULTISENSORY & EMBODIED LEARNING *(NEW v3.0)*

> **Anchor references:**  
> Goldin-Meadow, S. (2014). "How gesture works to change our minds." *Trends in Neuroscience and Education* [45].  
> Kontra, C., Lyons, D., Fischer, S., & Beilock, S. (2015). "Physical experience enhances science learning." *Psychological Science* [46].

## 19.1 Why Embodied Learning Matters

For ages 3-9, the body IS the learning instrument. Embodied cognition research (Lakoff & Johnson, 1980; Wilson, 2002) shows abstract concepts are grounded in sensorimotor experience. **Tap-only learning is weak for young children.**

## 19.2 Modality by Age

| Age | Primary Modalities | Activities |
|-----|--------------------|------------|
| 3-5 | Voice, gesture, song, drawing, physical action | Sing-along, gesture-along, "stand and say," draw-the-answer |
| 5-7 | Voice, tactile, drawing, light movement | Finger-trace letters, rhythm sentences, mimic games |
| 8-10 | Voice, drawing, light movement + visual | Voice missions, draw-to-explain |
| 11-13 | Voice + visual primary; gesture optional | Voice debate, sketch reasoning |
| 14-17 | Mostly visual/text; voice still beneficial | Pronunciation coaching, voice argument |

## 19.3 IMPORTANT: Learning Styles ≠ Multisensory

> **Critical clarification (v3.0):** Multisensory learning is NOT learning-styles matching. Pashler et al. (2009) [47] and Rogowsky et al. (2015) [48] showed assigning learners to a preferred modality (visual/auditory/kinesthetic) does NOT improve outcomes.
>
> What IS supported: presenting the **same content in multiple modalities simultaneously** (dual coding, Mayer's multimedia learning, Paivio's dual-coding theory) [49, 50]. This benefits ALL learners regardless of preference.

## 19.4 Design Rules

- ✅ Pair audio with visual (dual coding)
- ✅ Allow voice response where age-appropriate
- ✅ Include gesture/movement options for 3-9
- ✅ Drawing as a valid response mode
- ❌ Do NOT assign children to a "learning style"
- ❌ Do NOT claim modality preferences improve learning

---

# 20. UNIVERSAL DESIGN FOR LEARNING *(NEW v3.0)*

> **Anchor reference:** CAST Universal Design for Learning Guidelines 3.0 (2024) [51].  
> Required by IDEA (US) for IEP/SEND evidence; widely adopted in EU and Commonwealth schools.

## 20.1 The Three UDL Principles

| Principle | The "?" | What It Means |
|-----------|---------|---------------|
| **Engagement** | The WHY of learning | Recruit interest, sustain effort, support self-regulation |
| **Representation** | The WHAT of learning | Multiple ways to perceive, comprehend, build symbols |
| **Action & Expression** | The HOW of learning | Multiple ways to act, communicate, regulate executive function |

## 20.2 UDL in Think-Feel-Play

| UDL Principle | Our Implementation |
|---------------|--------------------|
| **Engagement** — recruit interest | Mission framing, character companions, choice of theme |
| **Engagement** — sustain effort | Adaptive ZPD, mastery progress, growth-mindset language |
| **Engagement** — self-regulation | Reflection Gate, regulation choices ("hint, slow mode, brain breath, switch") |
| **Representation** — perception | TTS auto-play (3-7), captions, audio + visual pairing |
| **Representation** — symbols | LocalizedString (en/hi/es), icons + text, low-stim mode |
| **Representation** — comprehension | Worked examples, scaffolded explanations, multiple examples |
| **Action** — physical action | Tap, drag-drop, voice, gesture, draw (multi-input) |
| **Action** — expression | qualityRank gradations, multiple-choice for young, open text for older |
| **Action** — executive function | Hints fade with mastery; planning prompts for 8+ |

## 20.3 IEP/SEND Mapping

For schools using IEPs/SEND plans, our platform supports:
- Multimodal input/output (UDL Action)
- Adjustable pacing (UDL Engagement)
- TTS + captions (UDL Representation)
- Mastery-based progression, not time-based
- Detailed `learning_event` data for IEP evidence

---

# 21. CHILD RIGHTS, SAFETY & SAFEGUARDING *(NEW v3.0)*

> **Anchor references:**  
> UN Convention on the Rights of the Child, Article 12 (right to be heard) [52].  
> UK ICO Age Appropriate Design Code [53].  
> US COPPA [54]; EU GDPR-K; Spain LOPDGDD (age 14) [55].

## 21.1 Why This Belongs in Pedagogy

Safeguarding is not just legal compliance — it is **pedagogical practice**. A child cannot learn in an environment where they fear surveillance, judgement, or unsafe disclosure handling.

## 21.2 UNCRC Article 12 — Child's Right to Be Heard

Children have the right to express their views on matters affecting them. Our platform operationalises this through:
- Metacognition prompts (the child's voice on their own learning)
- Reflection Gate (the child's perspective is validated before reframing)
- Choice of game mode, theme, break timing

## 21.3 Disclosure-of-Harm Protocol (ages 11+ open text)

When open-text input is enabled (ages 11+), the platform may receive disclosures of:
- Self-harm or suicidal ideation
- Abuse (physical, sexual, emotional, neglect)
- Bullying (online or in-person)
- Severe distress

**Required platform response:**

1. **Detect** — keyword + ML classifier (region-specific, multilingual).
2. **Acknowledge in-app** — "Thank you for sharing. What you wrote matters."
3. **Surface help resources** — region-appropriate hotlines (e.g., Childline UK, NIMH 988 US, ANAR Spain).
4. **Notify safeguarding lead** — for school tenants, alert the designated DSL (Designated Safeguarding Lead).
5. **Audit log** — immutable, GDPR-compliant disclosure record.
6. **No autonomous escalation to parents** without DSL review — parent may be the source of harm.

> **Critical:** Disclosure handling is NOT a feature to defer. It must ship the moment open-text input is enabled.

## 21.4 PII in Reflections — Detection & Redaction

Children may type their school name, address, phone, full name. Platform must:
- Run on-device PII redaction before transmission
- Never store raw PII in reflection logs
- Flag patterns for review (especially for ages 11-13 who may not understand privacy)

## 21.5 Child Safety Design Principles

- ✅ Age gate at first launch
- ✅ Parental consent (region-aware: COPPA <13, LOPDGDD <14, UK AADC)
- ✅ No behavioural ads to children, ever
- ✅ Safe family/friend invites (verified, moderated)
- ✅ Right to deletion via parent dashboard
- ✅ Audit log of all consent decisions
- ❌ NO public profiles
- ❌ NO peer messaging without moderation
- ❌ NO PII solicitation in any age band

## 21.6 Region-Specific Compliance

| Region | Age threshold | Key requirement |
|--------|---------------|-----------------|
| US | <13 | COPPA — verifiable parental consent |
| EU | <16 (varies by state) | GDPR-K |
| Spain | <14 | LOPDGDD |
| UK | <13 (signup); <18 (AADC) | Age Appropriate Design Code |
| India | <18 | DPDP Act 2023 — verifiable parental consent |

---

# 22. DO-NOT ZONES — EXPLICIT UI/UX CONSTRAINTS

## 22.1 Hard Blocks (System-Enforced)

| Feature | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 |
|---------|-----|-----|------|-------|-------|
| Abstract hypotheticals | 🚫 | 🚫 | ⚠️ concrete only | ✅ | ✅ |
| Ethical dilemmas | 🚫 | 🚫 | 🚫 | ✅ | ✅ |
| Open text input | 🚫 | 🚫 | ⚠️ short | ✅ | ✅ |
| Formal logic | 🚫 | 🚫 | 🚫 | ⚠️ emerging | ✅ |
| >3 choices | 🚫 | ⚠️ max 4 | ✅ max 6 | ✅ max 7 | ✅ max 10 |
| Multi-variable (5+) | 🚫 | 🚫 | 🚫 | ✅ | ✅ |
| Sessions > age max | 🚫 auto-end | 🚫 auto-end | 🚫 auto-end | 🚫 auto-end | 🚫 auto-end |
| TTS disabled | 🚫 forced on | 🚫 forced on | ✅ optional | ✅ optional | ✅ optional |

## 22.2 Soft Blocks (Design + Review)

| Pattern | Why Blocked | Alternative |
|---------|-------------|-------------|
| "You're so smart!" | Fixed mindset trait praise (§1.3) | "You worked hard on that!" |
| "Wrong" / "Incorrect" | Judgement-based feedback | "Hmm, what happened? Let's see!" |
| Points / coins / leaderboards | Extrinsic, performance goals (§7.2) | Mastery progress vs. past self; growth-mindset language |
| Peer comparison | Undermines self-comparison (§1.3) | "You improved 15% since last week!" |
| "What if...?" for 3-7 | Beyond cognitive capacity (§2.1) | "This happened. What comes next?" |
| Steps > working memory | Cognitive overload (§3.1, Cowan) | Reduce to age limit |
| Sarcasm, idioms | Literal-only comprehension | Direct language |
| "Why did you choose that?" at 3-5 | Cannot introspect (§9.3) | "Which do you think?" |
| Timer pressure | Anxiety, not flow (§7.3) | Self-paced |
| Modality assignment ("visual learner") | Not evidence-based (§19.3) [47] | Multi-modal presentation for ALL |

## 22.3 Enforcement (code)

```typescript
ContentRegistry.getQuestions({
  ageGroup: child.ageGroup,
  pillar: 'LOGIC',
  maxChoices: AGE_LIMITS[ageGroup].maxChoices,
  allowedTypes: AGE_LIMITS[ageGroup].questionTypes,
});

SessionEngine.configure({
  maxDurationMs: AGE_LIMITS[ageGroup].maxSessionMs,
  onTimeExceeded: 'gentle-wind-down',
});

TTSPort.configure({
  mode: AGE_LIMITS[ageGroup].ttsMode,
  delay: AGE_LIMITS[ageGroup].ttsDelay,
});
```

---

# 23. ELITE ADAPTIVE PEDAGOGY *(renumbered from duplicated §13)*

> **Full technical spec:** `doc/ADAPTIVE_LOGIC_ELITE.md`

## 23.1 Pedagogical Rationale

| Enhancement | Research Basis |
|-------------|----------------|
| Micro-Skill Graph | Precision teaching (Lindsley, 1964) [56] |
| Confidence Scoring | Self-regulated learning (Zimmerman, 2002) [57] |
| **Learner Archetypes (corrected v3.0)** | **Adaptive pacing, scaffolding intensity, and tone — NOT modality matching.** Pashler et al. (2009) [47] and Rogowsky et al. (2015) [48] showed modality-based learning styles are not supported by evidence. We adapt *how much* support is given, *how fast*, and *which encouragement style* — not visual-vs-auditory. |
| Adaptive Zones | Flow theory (Csikszentmihalyi, 1990) |
| NBQ Engine | Intelligent tutoring systems (VanLehn, 2011) [58] |
| Intervention Engine | Scaffolding (Wood, Bruner & Ross, 1976) [23] |
| Engagement Intelligence | Frustration detection (D'Mello & Graesser, 2012) [19] |
| Predictive Promotion | Mastery learning (Bloom, 1968) [59] |
| Data Feedback Loop | Learning analytics (Siemens, 2013) [60] |
| Explainability | Parent engagement → trust → subscription |

## 23.2 Child Safety in Interventions

All intervention messages follow NEVER rules:
- ❌ Never "You are wrong" → ✅ "Let's try something different"
- ❌ Never "Game Over" → ✅ "Your brain has been working hard!"
- ❌ Never score-based → ✅ Identity language: "You ARE a careful thinker"
- ❌ Never punitive → ✅ Consequence-based: "Let's explore what happens when..."

## 23.3 Learner Archetypes (Non-Stigmatizing)

> **v3.0 clarification:** These archetypes adapt **pacing, scaffolding intensity, and encouragement style** — not modality. They are NEVER shown to the child. Parent dashboard uses gentle language only.

| Archetype | Description | NOT labeled as |
|-----------|-------------|----------------|
| Careful Thinker | Takes time, considers options | "Slow learner" |
| Quick Explorer | Energetic, curious | "Impulsive" |
| Persistent Builder | Steady, never gives up | — |
| Cautious Learner | Thoughtful, needs encouragement | "Anxious" |
| Confident Achiever | Fast and accurate | "Gifted" (avoids pressure) |
| Sensitive Explorer | Creative, needs gentle support | "Struggling" |
| Balanced Learner | Well-rounded | — |

---

# 24. EVIDENCE BASE & CITATIONS

## Section → Citation Quick Reference

| Section | Citations |
|---------|-----------|
| §1 Core Philosophy | [1] Piaget, [2] Vygotsky, [10] Dweck, [22] Kapur, [23] Wood/Bruner/Ross, [24] Pea, [25] Sisk, [26] Yeager, [27] Bandura, [28] Ames, [29] Elliot |
| §2 Developmental | [1] Piaget, [3] Erikson, [30] Wellman & Liu, [31] Bronfenbrenner |
| §3 Cognitive | [7] Sweller, [8] Cowan, [32] Cowan 2010, [33] Sweller et al. 2019 |
| §4 Learning Science | [4] Bjork, [5] Roediger & Karpicke, [6] Dunlosky, [34] Carpenter Pan Butler |
| §5 Skill Acquisition | [6] Dunlosky, [35] Macnamara et al. |
| §6 Feedback | [11] Hattie & Timperley, [12] Black & Wiliam |
| §7 Motivation | [9] Deci & Ryan, [10] Dweck, [28] Ames |
| §8 Transfer | [15] Barnett & Ceci |
| §9 Metacognition | [13] Flavell, [14] Schraw, [20] Whitebread, [21] Marulis |
| §10 Cultural | [16] Moll, [17] Rogoff |
| §12 Bloom | [36] Anderson & Krathwohl, [37] Krathwohl |
| §16 Engagement | [18] Baker, [19] D'Mello, [38] Perry |
| §17 Executive Function | [39] Diamond, [40] Harvard CDC, [41] Zelazo |
| §18 CASEL/SEL | [42] CASEL, [43] Durlak, [44] Mahoney |
| §19 Embodied | [45] Goldin-Meadow, [46] Kontra, [47] Pashler, [48] Rogowsky, [49] Mayer, [50] Paivio |
| §20 UDL | [51] CAST |
| §21 Safety | [52] UNCRC, [53] UK ICO, [54] COPPA, [55] LOPDGDD |
| §23 Elite | [47] Pashler, [56] Lindsley, [57] Zimmerman, [58] VanLehn, [59] Bloom 1968, [60] Siemens |

## Full Reference List

### Developmental Psychology
1. Piaget, J. (1952). *The Origins of Intelligence in Children.* Norton.
2. Vygotsky, L. S. (1978). *Mind in Society.* Harvard University Press.
3. Erikson, E. H. (1950). *Childhood and Society.* Norton.

### Learning Science
4. Bjork, R. A. (1994). "Memory and metamemory considerations in the training of human beings." In *Metacognition: Knowing about knowing.*
5. Roediger, H. L., & Karpicke, J. D. (2006). "The power of testing memory." *Perspectives on Psychological Science, 1*(3), 181-210.
6. Dunlosky, J., et al. (2013). "Improving students' learning with effective learning techniques." *Psychological Science in the Public Interest, 14*(1), 4-58.

### Cognitive Load & Working Memory
7. Sweller, J. (1988). "Cognitive load during problem solving." *Cognitive Science, 12*, 257-285.
8. Cowan, N. (2001). "The magical number 4 in short-term memory." *Behavioral and Brain Sciences, 24*, 87-185.

### Motivation
9. Deci, E. L., & Ryan, R. M. (2000). "The 'what' and 'why' of goal pursuits." *Psychological Inquiry, 11*, 227-268.
10. Dweck, C. S. (2006). *Mindset: The New Psychology of Success.* Random House.

### Feedback & Assessment
11. Hattie, J., & Timperley, H. (2007). "The power of feedback." *Review of Educational Research, 77*(1), 81-112.
12. Black, P., & Wiliam, D. (1998). "Assessment and classroom learning." *Assessment in Education, 5*(1), 7-74.

### Metacognition
13. Flavell, J. H. (1979). "Metacognition and cognitive monitoring." *American Psychologist, 34*(10), 906-911.
14. Schraw, G., & Dennison, R. S. (1994). "Assessing metacognitive awareness." *Contemporary Educational Psychology, 19*, 460-475.

### Transfer
15. Barnett, S. M., & Ceci, S. J. (2002). "When and where do we apply what we learn?" *Psychological Bulletin, 128*(4), 612-637.

### Cultural & Contextual
16. Moll, L. C., et al. (1992). "Funds of knowledge for teaching." *Theory into Practice, 31*(2), 132-141.
17. Rogoff, B. (2003). *The Cultural Nature of Human Development.* Oxford University Press.

### Engagement & Affect
18. Baker, R. S. J. d., et al. (2010). "Better to be frustrated than bored." *IJHCS, 68*(4), 223-241.
19. D'Mello, S., & Graesser, A. (2012). "Dynamics of affective states during complex learning." *Learning and Instruction, 22*(2), 145-157.

### Proto-Metacognition
20. Whitebread, D., et al. (2009). "Observational tools for assessing metacognition." *Metacognition and Learning, 4*(1), 63-85.
21. Marulis, L. M., et al. (2016). "Metacognitive knowledge in 3-5 year olds." *Metacognition and Learning, 11*(3), 339-368.

### Modern Pedagogy (NEW v3.0)
22. Kapur, M. (2014). "Productive failure in learning math." *Cognitive Science, 38*(5), 1008-1022.
23. Wood, D., Bruner, J. S., & Ross, G. (1976). "The role of tutoring in problem solving." *Journal of Child Psychology and Psychiatry, 17*(2), 89-100.
24. Pea, R. D. (2004). "The social and technological dimensions of scaffolding." *Journal of the Learning Sciences, 13*(3), 423-451.
25. Sisk, V. F., et al. (2018). "To what extent and under which circumstances are growth mind-sets important to academic achievement?" *Psychological Science, 29*(4), 549-571.
26. Yeager, D. S., et al. (2019). "A national experiment reveals where a growth mindset improves achievement." *Nature, 573*, 364-369.
27. Bandura, A. (1997). *Self-Efficacy: The Exercise of Control.* W. H. Freeman.
28. Ames, C. (1992). "Classrooms: Goals, structures, and student motivation." *Journal of Educational Psychology, 84*, 261-271.
29. Elliot, A. J. (1999). "Approach and avoidance motivation and achievement goals." *Educational Psychologist, 34*, 169-189.
30. Wellman, H. M., & Liu, D. (2004). "Scaling of theory-of-mind tasks." *Child Development, 75*(2), 523-541.
31. Bronfenbrenner, U. (1979). *The Ecology of Human Development.* Harvard University Press.
32. Cowan, N. (2010). "The magical mystery four: How is working memory capacity limited, and why?" *Current Directions in Psychological Science, 19*(1), 51-57.
33. Sweller, J., van Merriënboer, J. J. G., & Paas, F. (2019). "Cognitive architecture and instructional design: 20 years later." *Educational Psychology Review, 31*, 261-292.
34. **Carpenter, S. K., Pan, S. C., & Butler, A. C. (2022). "The science of effective learning with spacing and retrieval practice." *Nature Reviews Psychology, 1*(9), 496-511.** https://doi.org/10.1038/s44159-022-00089-1
35. Macnamara, B. N., Hambrick, D. Z., & Oswald, F. L. (2014). "Deliberate practice and performance in music, games, sports, education, and professions: A meta-analysis." *Psychological Science, 25*(8), 1608-1618.

### Bloom
36. Anderson, L. W., & Krathwohl, D. R. (Eds.) (2001). *A Taxonomy for Learning, Teaching, and Assessing.* Longman.
37. Krathwohl, D. R. (2002). "A revision of Bloom's Taxonomy." *Theory into Practice, 41*(4), 212-218.

### Trauma-Informed
38. Perry, B. D. (2014). "The Neurosequential Model of Therapeutics." In *Handbook of Child Psychology and Developmental Science.*

### Executive Function (NEW v3.0)
39. **Diamond, A. (2013). "Executive functions." *Annual Review of Psychology, 64*, 135-168.**
40. Center on the Developing Child at Harvard University (2014). *Enhancing and Practicing Executive Function Skills with Children from Infancy to Adolescence.*
41. Zelazo, P. D. (2015). "Executive function: Reflection, iterative reprocessing, complexity, and the developing brain." *Developmental Review, 38*, 55-68.

### SEL / CASEL (NEW v3.0)
42. CASEL (2020). *CASEL's SEL Framework: What Are the Core Competence Areas and Where Are They Promoted?* https://casel.org/
43. Durlak, J. A., et al. (2011). "The impact of enhancing students' social and emotional learning: A meta-analysis." *Child Development, 82*(1), 405-432.
44. Mahoney, J. L., et al. (2018). "An update on social and emotional learning outcome research." *Phi Delta Kappan, 100*(4), 18-23.

### Embodied & Multisensory (NEW v3.0)
45. Goldin-Meadow, S. (2014). "How gesture works to change our minds." *Trends in Neuroscience and Education, 3*(1), 4-6.
46. Kontra, C., Lyons, D. J., Fischer, S. M., & Beilock, S. L. (2015). "Physical experience enhances science learning." *Psychological Science, 26*(6), 737-749.
47. **Pashler, H., McDaniel, M., Rohrer, D., & Bjork, R. (2009). "Learning styles: Concepts and evidence." *Psychological Science in the Public Interest, 9*(3), 105-119.** *(This paper DEBUNKS modality-based learning styles.)*
48. Rogowsky, B. A., Calhoun, B. M., & Tallal, P. (2015). "Matching learning style to instructional method." *Journal of Educational Psychology, 107*(1), 64-78.
49. Mayer, R. E. (2009). *Multimedia Learning* (2nd ed.). Cambridge University Press.
50. Paivio, A. (1986). *Mental Representations: A Dual Coding Approach.* Oxford University Press.

### UDL (NEW v3.0)
51. CAST (2024). *Universal Design for Learning Guidelines 3.0.* https://udlguidelines.cast.org/

### Child Safety (NEW v3.0)
52. United Nations (1989). *Convention on the Rights of the Child*, Article 12.
53. UK Information Commissioner's Office. *Age Appropriate Design Code.*
54. US FTC. *Children's Online Privacy Protection Rule (COPPA).*
55. Spain. *Ley Orgánica 3/2018 (LOPDGDD).*

### Adaptive Systems
56. Lindsley, O. R. (1964). "Direct measurement and prosthesis of retarded behavior." *Journal of Education, 147*, 62-81.
57. Zimmerman, B. J. (2002). "Becoming a self-regulated learner: An overview." *Theory into Practice, 41*(2), 64-70.
58. VanLehn, K. (2011). "The relative effectiveness of human tutoring, intelligent tutoring systems, and other tutoring systems." *Educational Psychologist, 46*(4), 197-221.
59. Bloom, B. S. (1968). "Learning for mastery." *Evaluation Comment, 1*(2).
60. Siemens, G. (2013). "Learning analytics: The emergence of a discipline." *American Behavioral Scientist, 57*(10), 1380-1400.

---

# Appendix A — Operational Tools *(NEW v3.0)*

> **Purpose:** Practical, copy-pasteable checklists for content authors, reviewers, and engineers. Print these. Pin them next to your monitor.

## A.1 Content Author Pedagogy Checklist

Run this before submitting a question to review.

```
QUESTION METADATA
- [ ] Pillar identified (EQ / LOGIC / FIN / LIFE / TECH / CIVIC)
- [ ] Sub-skill identified
- [ ] Competency identified (§12.3)
- [ ] Bloom level tagged (§12.2)
- [ ] Age band tagged
- [ ] qualityRank rubric defined for all choices (§15)

PEDAGOGICAL FIT
- [ ] Bloom level allowed for this age (§12.4)
- [ ] Cognitive load within working memory limit (§3.1 Cowan)
- [ ] Choices ≤ age max (3-5: 3, 5-7: 4, 8-10: 6, 11-13: 7, 14-17: 10)
- [ ] No abstract hypothetical for ages 3-7
- [ ] No ethical dilemma for ages <11
- [ ] No formal logic for ages <13

LANGUAGE
- [ ] No banned words: "wrong", "incorrect", "failed", "game over", "smart"
- [ ] Process praise, not trait praise
- [ ] Direct language (no sarcasm, idioms for ages 3-7)
- [ ] Reflection prompt age-appropriate (§9)
- [ ] No "Why did you choose that?" for ages 3-5

CULTURAL & ACCESSIBILITY
- [ ] LocalizedString complete (en + hi + es minimum)
- [ ] Cultural relevance check passed
- [ ] Multi-modal: audio + visual + (optional) gesture
- [ ] TTS rendering verified for age band
- [ ] Low-stim option respected

SAFETY
- [ ] No PII solicitation in any open field
- [ ] No request for child's full name, address, phone, school
- [ ] Disclosure-of-harm protocol active (if open text)
- [ ] No behavioural-ad surfaces
- [ ] Tenant consent scope respected

TRANSFER & ENGAGEMENT
- [ ] Connects to real-life context where possible
- [ ] Memory pull moment present (retrieval, not just recognition)
- [ ] Feedback is specific, immediate, actionable
- [ ] Consequence-based, not judgement-based
```

## A.2 Age-Appropriate Language Guide

| Age | Affirm Effort | Identify Gap | Guide Next |
|-----|---------------|--------------|------------|
| 3-5 | "You tried!" / "You did it!" | "Hmm, look again." | "Try this one!" |
| 5-7 | "You worked hard." / "Good thinking!" | "It didn't match. Let's see why." | "What about this?" |
| 8-10 | "Nice strategy!" / "You planned that out." | "The pattern was X. Yours was Y." | "What would you try next time?" |
| 11-13 | "Your reasoning was clear." | "This part of your argument has a gap." | "How might you strengthen it?" |
| 14-17 | "Sophisticated analysis." | "Your assumption A may not hold because..." | "What evidence would you need to test it?" |

## A.3 Pedagogy Smoke Test — Reject-on-Sight Patterns

If you see ANY of these in a draft, reject immediately:

- 🚫 Score shown to child during session
- 🚫 "You're so smart" or any trait praise
- 🚫 >3 choices for ages 3-5
- 🚫 Hypothetical "what if" for ages 3-7
- 🚫 Timer pressure or countdown
- 🚫 Public leaderboard or peer comparison
- 🚫 Open text input under age 8
- 🚫 PII solicitation in any age
- 🚫 Disclosure-of-harm capability with no escalation path
- 🚫 "Wrong" / "Incorrect" / "Failed" / "Game Over" in any UI
- 🚫 Modality assignment ("you're a visual learner")
- 🚫 Behavioural ads, coins, points, gem economies
- 🚫 Reflection question demanding introspection from ages 3-5

## A.4 Worked Example — Annotated Question (LOGIC, Age 8-10)

```yaml
question:
  id: logic_patterns_84_v3
  pillar: LOGIC
  sub_skill: LOGIC_PATTERNS
  competency: PATTERN_RECOGNITION_NUMERIC
  bloom_level: ANALYZE              # §12 — appropriate for 8-10
  age_band: '8-10'
  modality_primary: visual
  modality_secondary: audio (TTS optional)

  prompt:
    en: "What number comes next? 2, 4, 8, 16, ?"
    hi: "अगला नंबर क्या है? 2, 4, 8, 16, ?"
    es: "¿Qué número sigue? 2, 4, 8, 16, ?"

  choices:
    - value: 32
      quality_rank: 0           # ANALYZE: identified doubling pattern
    - value: 24
      quality_rank: 1           # Saw progression but used wrong rule
    - value: 20
      quality_rank: 2           # Some logic but distant from rule
    - value: 17
      quality_rank: 3           # No pattern recognized

  feedback:
    qr_0: "Nice strategy! You spotted that each number doubles. That's a multiplicative pattern."
    qr_1: "You saw it was growing — good observation. But check: how MUCH does it grow each time?"
    qr_2: "You noticed there's a pattern. Let's compare: 2→4 is +2. But 4→8 is +4. What's changing?"
    qr_3: "Let's look at the numbers together: 2, 4, 8, 16. What do you notice about each one compared to the last?"

  reflection:
    type: multiple_choice           # §9 — strategy awareness for 8-10
    prompt:
      en: "How did you figure that out?"
    options:
      - "I added the same number each time"
      - "I multiplied"
      - "I saw it doubled"
      - "I guessed"

  cognitive_load_check: PASS    # 5 numbers, 1 rule, 4 choices — within Cowan 4±1
  banned_words_check: PASS
  pii_check: PASS               # No PII requested
  bloom_age_gate: PASS          # ANALYZE allowed at 8-10
  cultural_neutral: PASS        # Pure numbers
```

## A.5 Disclosure-of-Harm Response Template (ages 11+ open text)

When the disclosure classifier triggers:

```yaml
trigger_categories:
  - self_harm
  - suicidal_ideation
  - abuse_physical
  - abuse_sexual
  - abuse_emotional
  - neglect
  - bullying_severe
  - severe_distress

immediate_in_app_response:
  acknowledge:
    en: "Thank you for sharing that. What you wrote matters, and you're not alone."
  resources:
    region_us:
      - "988 Suicide & Crisis Lifeline (call or text 988)"
    region_uk:
      - "Childline 0800 1111"
    region_es:
      - "ANAR 900 20 20 10"
    region_in:
      - "iCall 9152987821"
  next_step:
    en: "Would you like to talk to someone you trust? You can also tap here to see more help."

backend_actions:
  - log_disclosure_event(immutable, GDPR_compliant)
  - notify_designated_safeguarding_lead(if_school_tenant)
  - DO_NOT_auto_notify_parent  # Parent may be source
  - flag_for_human_review_within_24h
  - preserve_child_session  # Do NOT abruptly end

audit_requirements:
  - encrypted_at_rest
  - access_logged
  - retention_per_regional_law
  - deletable_per_parent_or_DSL_request_post_review
```

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Feb 1, 2026 | Child Psychologist + Education Specialist + Co-Founder Team | Initial specification. |
| 2.0 | Apr 9, 2026 | Co-Founder Team | Visual Summary, Implementation Bridge, Assessment Rubrics, Proto-Metacognition, Engagement Monitoring, Do-Not Zones. TOC expanded from 12 to 17. |
| 2.1 | Apr 24, 2026 | Pedagogy + Engineering | Added §18 Bloom's Revised Taxonomy. |
| **3.0** | **Jun 24, 2026** | **Pedagogy + Engineering + Child Safety Lead** | **Option B upgrade: (1) Structural fixes — renumbered duplicated §13, moved Bloom to §12; (2) Removed mis-cited Pashler (learning styles debunk), added research nuance to growth mindset (Sisk, Yeager), refined deliberate practice (Macnamara), anchored working memory to Cowan 4±1; (3) NEW §17 Executive Function (Diamond 2013, Harvard CDC, Zelazo); (4) NEW §18 CASEL Framework (Durlak meta-analysis); (5) NEW §19 Multisensory & Embodied Learning (Goldin-Meadow, Kontra) with explicit "modality assignment ≠ multisensory" clarification; (6) NEW §20 Universal Design for Learning (CAST UDL 3.0); (7) NEW §21 Child Rights, Safety & Safeguarding (UNCRC Art. 12, disclosure-of-harm protocol, PII handling); (8) Inline modern research: Carpenter Pan Butler 2022, Kapur productive failure, Sweller worked-example, Bandura self-efficacy, Ames mastery goals, Perry trauma-informed, Bronfenbrenner ecological systems; (9) NEW Appendix A — Author Pedagogy Checklist, Language Guide, Smoke Test, Worked Example, Disclosure-of-Harm Template; (10) Citations refreshed and regrouped, refs [22]-[60] added.** |

---

**This document is the pedagogical backbone of Think-Feel-Play. Every design decision in every other document MUST align with the principles defined here. When in doubt, ask: "What does the research say?"**

**Now go build learning experiences that are scientifically sound AND delightful. 🧠✨**
