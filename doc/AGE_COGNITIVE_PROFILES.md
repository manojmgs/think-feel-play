# 👶🧒👦👧🧑 AGE-SPECIFIC COGNITIVE PROFILES
## Think-Feel-Play — What Children Can (and Can't) Do at Each Age

**Version:** 2.1  
**Created:** February 1, 2026  
**Updated:** June 24, 2026  
**Status:** Active — Binding Developmental Reference  
**Authors:** Child Psychologist + Education Specialist + Co-Founder Team  
**Part of:** 18-Document Architecture (Layer 4 — Doc #11)

> **This document is the developmental companion to `doc/PEDAGOGY_REFERENCE.md` v3.0 and `doc/PEQUEMENTE_PLATFORM_OVERVIEW.md` v2.1.** When the three docs disagree, **Pedagogy Reference wins on theory; Platform Overview wins on architecture; this doc wins on per-age operational limits.**

---

> **Purpose:** This document provides detailed cognitive, emotional, social, executive-function, multisensory, SEL, motor, and safety profiles for each age band. Every designer, content creator, and engineer MUST reference this before creating content for a specific age.

---

> **Change log (v1.0 → v2.0 — June 2026):**
> 1. **Working memory anchored to Cowan 4±1** (was Miller 7±2). Ages 11-13 and 14-17 numbers corrected to 4-6 items (was 5-7 / 7).
> 2. **Proto-metacognition added for ages 3-5** (Whitebread 2009, Marulis 2016) — prediction-based, not introspective.
> 3. **NEW per-age sections (added to every age band):**
>    - Executive Function (working memory, inhibitory control, cognitive flexibility) per Diamond (2013)
>    - Multisensory Modes (audio/visual/voice/gesture/draw/touch/text) per Goldin-Meadow (2014), Kontra (2015)
>    - CASEL Focus (which CASEL 5 competencies are developmentally available)
>    - Safety Notes (disclosure-of-harm, PII, open input gates)
>    - Anchor References (2-4 per age for deeper dive)
>    - Banned Words/Patterns mini-tables (reject-on-sight, aligned with Pedagogy v3.0 Smoke Test)
>    - Reflection prompt templates per age
>    - Feedback language examples per age
>    - Mistake-Repair behavior per age
> 4. **NEW cross-cutting matrices:**
>    - Bloom × Age (binding gate, cross-linked to BLOOM_TAXONOMY_LAYER.md)
>    - Executive Function × Age
>    - Modality × Age
> 5. **Neuroscience nuance corrections:**
>    - Prefrontal cortex maturation reframed per Mills et al. (2016) — "continues into mid-20s with substantial individual variation," not "complete at 25."
>    - Impulse control for 3-5 reframed as needing explicit modelling and prompts, not independent.
>    - Conservation broken into number (5-6) → mass → volume (7-8) phases.
>    - Touch typing softened to "emerging in some" for ages 5-7.
>    - Emotional volatility 11-13 reframed clinically (hormonal + brain remodelling), not colloquially.
> 6. **Modality assignment explicitly forbidden** — children are NOT classified as "visual / auditory / kinesthetic learners" (Pashler 2009, per Pedagogy v3.0 §19.3).
> 7. **Cross-references** added: Pedagogy Reference §§ for theory, Platform Overview §§ for architecture, Bloom Taxonomy Layer for depth.
> 8. **Design Decision Matrix** expanded with new rows (voice input, gesture, drawing, open input, disclosure-of-harm requirement).
> 9. **Final Checklist** expanded with per-age safety items for ages 11+.

---

> **Change log (v2.0 → v2.1 — June 2026):**
> 1. **Canonical age-band alignment** with `@pequemente/config/ageBands` (single source of truth): `5–7` renamed to `6–7`, `14–17` extended to `14–18`.
> 2. **Labels aligned** to Tiny Explorers / Early Explorers / Growing Minds / Rising Thinkers / Young Strategists.
> 3. Developmental examples (e.g. conservation "number ~5-6", "volume ~7-8", working-memory item counts, session-minute ranges) are unchanged — only age-band labels were updated.

## 📋 TABLE OF CONTENTS

1. [Overview & Age Bands](#1-overview--age-bands)
2. [Ages 3-5: Tiny Explorers](#2-ages-3-5-tiny-explorers)
3. [Ages 6-7: Early Explorers](#3-ages-6-7-early-explorers)
4. [Ages 8-10: Growing Minds](#4-ages-8-10-growing-minds)
5. [Ages 11-13: Rising Thinkers](#5-ages-11-13-rising-thinkers)
6. [Ages 14-18: Young Strategists](#6-ages-14-18-young-strategists)
7. [Cross-Age Comparison Table](#7-cross-age-comparison-table)
8. [Cross-Cutting Matrices](#8-cross-cutting-matrices) *(NEW v2.0)*
9. [Design Decision Matrix](#9-design-decision-matrix)
10. [Final Checklists Per Age](#10-final-checklists-per-age)

---

# 1. OVERVIEW & AGE BANDS

## The 5 Age Bands

| Band | Age Range | Label | Piaget Stage | Key Transition |
|------|-----------|-------|--------------|----------------|
| 1 | 3-5 | Tiny Explorers | Preoperational | Language explosion, symbolic thought |
| 2 | 6-7 | Early Explorers | Preop → Concrete Op | Beginning logical thought |
| 3 | 8-10 | Growing Minds | Concrete Operational | Logical reasoning mastery |
| 4 | 11-13 | Rising Thinkers | Concrete → Formal | Abstract thinking emerges |
| 5 | 14-18 | Young Strategists | Formal Operational | Advanced reasoning, identity formation |

> For Erikson psychosocial stage mapping, see Pedagogy Reference §2.2.  
> For Theory of Mind stages, see Pedagogy Reference §2.3 (Wellman & Liu, 2004 5-stage scale).

## How to Use This Document

**Before creating content for any age:**
1. Read the full profile for that age band
2. Check "CAN DO" and "CANNOT DO YET" lists
3. Verify question types against "Allowed Question Types"
4. Check Bloom level against age × Bloom gate (§8)
5. Check executive function load against EF × Age matrix (§8)
6. Check modality against Modality × Age matrix (§8)
7. Review "Banned Words/Patterns" for instant disqualifiers
8. Review "Common Design Mistakes" to avoid
9. Cross-reference with PEDAGOGY_REFERENCE.md for theory

---

# 2. AGES 3-5: TINY EXPLORERS

### Anchor References
- Piaget (1952) — preoperational stage
- Cowan (2010) — working memory 2-3 chunks
- Whitebread (2009), Marulis (2016) — proto-metacognition
- Diamond (2013) — executive function emergence

## 2.1 Cognitive Development

### What They CAN DO
✅ **Symbolic thought** — Understand that pictures represent real things  
✅ **Basic counting** — Count to 10 (may skip numbers)  
✅ **Simple categories** — "Animals" vs "Food"  
✅ **Recognize patterns** — ABAB visual patterns (🔴🔵🔴🔵)  
✅ **Basic cause-effect** — "If I push this, it falls"  
✅ **Concrete comparison** — "This is bigger than that"  
✅ **Memory for routines** — "After breakfast, we go to school"  
✅ **Attention to salient features** — Big, bright, moving objects  
✅ **Proto-metacognition (NEW v2.0)** — Can make concrete predictions before acting ("Which do you think will fall first?") and compare result to prediction; cannot reflect on own thinking process

### What They CANNOT DO YET
❌ **Conservation** — Don't understand that quantity stays same if shape changes  
❌ **Reversibility** — Can't mentally reverse operations  
❌ **Abstract concepts** — "Fair," "time," "tomorrow" are hard to grasp  
❌ **Hypothetical thinking** — "What if..." questions are confusing  
❌ **Perspective-taking** — Egocentric: struggle to see from another's viewpoint  
❌ **Multi-step sequences** — Can't hold >3 steps in working memory  
❌ **Logical reasoning** — "All dogs are animals, Spot is a dog..." is too abstract  
❌ **Introspection** — Cannot answer "Why did you choose that?" — the brain isn't there yet

### Working Memory & Attention
- **Working memory:** 2-3 items max (Cowan 4±1, lower end of developmental range)
- **Attention span:** 5-10 minutes sustained
- **Easily distracted:** By movement, bright colors, sounds

### Language Development
- **Vocabulary:** 1,500-2,000 words by age 5
- **Sentence complexity:** 4-6 word sentences
- **Comprehension:** Literal — doesn't understand metaphors, sarcasm, idioms
- **TTS CRITICAL:** Text must be spoken — most cannot read fluently yet

## 2.2 Executive Function *(NEW v2.0)*

Per Diamond (2013), the three core EF components emerge as follows at 3-5:

| Component | Capacity |
|-----------|----------|
| **Working Memory** | 2-3 items; cannot hold complex instructions |
| **Inhibitory Control** | Emerging — can wait 5-10s with explicit modelling and immediate prompts, not independently |
| **Cognitive Flexibility** | Single-rule sorting only; rule switching is very difficult |
| **Planning Horizon** | None to immediate next step |

**Design implication:** Activities should require ONE rule, ONE instruction at a time. "Wait, listen, choose" is a strong EF training surface at this age.

## 2.3 Emotional Development

### Emotion Recognition
✅ **Basic emotions:** Happy, sad, angry, scared  
❌ **Complex emotions:** Frustrated, embarrassed, proud, jealous (hard to name)

### Emotion Regulation
✅ **Beginning strategies:** Deep breaths *with explicit modelling and immediate prompts; not yet independent*  
✅ **Asking for help** (with caregiver nearby)  
❌ **Impulse control:** Very limited — "I want it NOW"  
❌ **Delayed gratification:** Struggle to wait for rewards

### Self-Regulation Toolkit (age-appropriate)
- Breathing buddy animation (visual co-regulation)
- "Show me on your face" (label emotions via faces)
- Caregiver proximity / co-play
- Calm sensory reset (animation + soft sound)

## 2.4 Social Development

### Theory of Mind
- **Wellman Stage 1-2:** Beginning to understand others have *different desires* and *different beliefs*; false-belief understanding NOT yet present

### Social Skills
✅ **Parallel play** — Play alongside peers, not necessarily with them  
✅ **Imitation** — Copy adults and older children  
✅ **Attachment** — Strong need for parent/caregiver proximity  
❌ **True cooperation** — Sharing and turn-taking are HARD  
❌ **Empathy** — Limited perspective-taking (egocentric)

## 2.5 CASEL Focus *(NEW v2.0)*

| CASEL Competency | Available at 3-5? |
|------------------|--------------------|
| **Self-Awareness** | ✅ Basic — naming felt emotion via face icons |
| **Self-Management** | ⚠️ With caregiver co-regulation only |
| **Social Awareness** | ⚠️ Emerging — recognizing happy/sad on others |
| **Relationship Skills** | ❌ Not yet — parallel play, not cooperative |
| **Responsible Decision-Making** | ❌ Not yet — too abstract |

## 2.6 Multisensory Modes *(NEW v2.0)*

**Embodied learning is ESSENTIAL at this age** (Goldin-Meadow 2014, Kontra 2015).

| Modality | Required / Beneficial / Optional |
|----------|----------------------------------|
| Audio (TTS) | **MANDATORY** |
| Visual | **REQUIRED** |
| Voice (input) | Where age-appropriate (imitation) |
| Gesture / Movement | **ESSENTIAL** — point, drag, sing, dance, act |
| Drawing | **ESSENTIAL** — finger paint, simple shapes |
| Touch input | **REQUIRED** — drag-drop, tap |
| Text input | 🚫 **FORBIDDEN** |

> **Forbidden:** Modality assignment ("you're a visual learner") — Pashler (2009).

## 2.7 Motor Development

### Fine Motor
✅ Can tap large buttons (min 60x60px)  
✅ Can drag objects (*snap-to-target should be generous, ≥60px tolerance; drop should auto-correct near misses*)  
✅ Can draw simple shapes (circles, lines)  
❌ Cannot type  
❌ Precise pinch/zoom is difficult

### Gross Motor
✅ Can sit still for 5-10 minutes  
✅ Can follow 1-2 step physical instructions

## 2.8 Safety Notes *(NEW v2.0)*

| Safety Concern | Status at 3-5 |
|----------------|---------------|
| Open input (text/voice) | 🚫 **Disabled by platform** |
| Peer contact | 🚫 None |
| Parent involvement | **Strongly recommended** (co-play) |
| Disclosure-of-harm protocol | Not applicable (no open input) |
| PII redaction | Not applicable |
| Privacy education | Through parent — not direct |

## 2.9 Design Implications for Ages 3-5

### Allowed Question Types
✅ `image-choice` (tap the correct picture)  
✅ `drag-drop` (simple sorting: 2-3 categories max)  
✅ `yes-no` (binary choice)  
✅ `emotion-face` (tap how you feel: 😊😐😢)  
✅ `prediction-tap` (NEW v2.0 — proto-metacognition: "Which do you think comes next?")  
❌ `multi-step-consequence` (too complex)  
❌ `open-response` (can't type)  
❌ `case-study` (too abstract)

### Allowed Bloom Levels
✅ REMEMBER, UNDERSTAND  
❌ APPLY, ANALYZE, EVALUATE, CREATE

### UI/UX Requirements
- **Button size:** Min 60x60px (fat fingers)
- **Max choices:** 3 options per question
- **Visuals:** Large, colorful, animated
- **Text:** Max 1-2 sentences (must be read aloud via TTS)
- **Session length:** 10-15 minutes max
- **Questions per session:** 3-4 max
- **No streaks, no scores, no leaderboards**

### Feedback Style
- **Immediate:** Within 0.5 seconds
- **Visual + auditory:** Animation + sound + TTS (dual-coding)
- **Positive reinforcement:** "Great job!" "You did it!" "Yay!"
- **No negative language:** Never "wrong" — say "Let's try again!"
- **Effort framing:** "You tried!"

### Reflection Prompt Template (proto-metacognition)
```
"Which do you think?" + 😊😐😢 + immediate result comparison
```
- ✅ Prediction, NOT reflection
- ✅ Binary or 3-way visual response
- ❌ NEVER "Why did you choose that?"

### Feedback Language Examples
| Affirm Effort | Identify Gap | Guide Next |
|---------------|--------------|------------|
| "You tried!" | "Hmm, look again." | "Try this one!" |
| "You did it!" | "Not quite — let's see!" | "Tap the red one!" |

### Mistake-Repair Behavior
- Gentle animation + retry, no "mistake garden" displayed
- No tracking shown to child
- Caregiver may see summary if consent on

### Content Guidelines
✅ Concrete objects (animals, toys, food)  
✅ Familiar scenarios (home, park, school)  
✅ Repetition (kids love doing the same thing)  
❌ Abstract concepts (fairness, time, future)  
❌ Hypotheticals ("What if...")  
❌ Multi-step problems (>3 steps)

## 2.10 Banned Words / Patterns for 3-5 *(NEW v2.0)*

🚫 "What if..." (hypothetical — cognitive capacity not present)  
🚫 "Why did you choose that?" (introspection — proto-metacognition only)  
🚫 "You're so smart" (trait praise — fixed mindset)  
🚫 ">3 choices" (working memory overload)  
🚫 Timer pressure or countdown  
🚫 Open text input (developmentally inappropriate)  
🚫 Sarcasm, idioms, metaphors (literal comprehension only)  
🚫 Modality assignment ("you're a visual learner")  
🚫 "Wrong" / "Incorrect" / "Failed" / "Game Over"  
🚫 Public score or leaderboard

## 2.11 Common Design Mistakes for Ages 3-5

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| "If you had saved your money, you could buy 2 toys." (hypothetical) | "You bought 1 toy. You have 2 coins left. What can you buy now?" (concrete) |
| Show 5 choices | Show max 3 choices |
| Text without audio | TTS reads every word |
| 20-minute session | 10-minute session |
| "Why did that happen?" (too abstract) | "What happened next?" (concrete) |
| Tiny buttons (30x30px) | Large buttons (60x60px min) |
| Strict drag tolerance | Snap-to-target ≥60px, auto-correct near misses |

---

# 3. AGES 6-7: EARLY EXPLORERS

### Anchor References
- Piaget (1952) — preoperational → concrete operational transition
- Cowan (2010) — working memory 3-4 chunks
- Diamond (2013) — EF maturation
- Whitebread (2009) — emerging binary metacognition

## 3.1 Cognitive Development

### What They CAN DO
✅ **Concrete operations emerging** — Beginning logical thought  
✅ **Conservation** *(develops gradually — number first ~5-6, then mass, then volume ~7-8)*  
✅ **Classification** — Sort by multiple attributes (color AND shape)  
✅ **Seriation** — Order objects by size/length  
✅ **Simple if-then** — "If it rains, we stay inside"  
✅ **Cause-effect** — Understand simple causal chains  
✅ **Basic time concepts** — Yesterday, today, tomorrow  
✅ **Counting & arithmetic** — Add/subtract to 20  
✅ **Reading emerging** — Many can read simple sentences by age 7  
✅ **Binary metacognition** — Can answer "Did you know it or guess?"

### What They CANNOT DO YET
❌ **Abstract logic** — Hypotheticals still difficult  
❌ **Multiple perspectives** — Improving but still egocentric  
❌ **Complex planning** — Can't plan >4-5 steps ahead  
❌ **Formal reasoning** — No syllogisms, no formal logic  
❌ **Advanced metacognition** — Limited awareness of own thinking

### Working Memory & Attention
- **Working memory:** 3-4 items (Cowan)
- **Attention span:** 10-15 minutes sustained
- **Selective attention:** Can focus despite minor distractions

### Language Development
- **Vocabulary:** 5,000-8,000 words by age 7
- **Sentence complexity:** 6-8 word sentences
- **Reading:** Emergent to fluent by age 7
- **TTS CRITICAL:** Still need audio support — reading is effortful (auto-play after 3s pause)

## 3.2 Executive Function *(NEW v2.0)*

| Component | Capacity |
|-----------|----------|
| **Working Memory** | 3-4 items |
| **Inhibitory Control** | Can wait 10-15s; "wait-listen-choose" emerging |
| **Cognitive Flexibility** | 2-rule switch with scaffolding ("now sort by color, now by shape") |
| **Planning Horizon** | Minutes (next 2-3 steps) |

## 3.3 Emotional Development

### Emotion Recognition
✅ **Basic + some complex emotions:** Happy, sad, angry, scared, excited, worried  
✅ **Beginning to name feelings** — "I feel frustrated"  
❌ **Subtle emotions:** Ambivalent, nostalgic, conflicted (too abstract)

### Emotion Regulation
✅ **Improving impulse control** — Can wait 5-10 minutes  
✅ **Basic coping strategies** — Count to 10, ask for help, take deep breaths  
❌ **Consistent self-regulation** — Still need adult support

### Self-Regulation Toolkit
- Breathing buddy
- "Take a brain breath"
- Count to 10
- Switch to easier game

## 3.4 Social Development

### Theory of Mind
- **Wellman Stage 3-4:** False-belief understanding present; beginning to grasp "knowledge access" (others may not know what they know)

### Social Skills
✅ **Cooperative play** — Can play games with rules  
✅ **Friendships forming** — "Best friend" concept emerges  
✅ **Beginning empathy** — Can recognize others' feelings  
✅ **Turn-taking** — Improving (still need reminders)  
❌ **Conflict resolution** — Need adult mediation  
❌ **Perspective-taking** — Limited (improving from age 5)

## 3.5 CASEL Focus *(NEW v2.0)*

| CASEL Competency | Available at 6-7? |
|------------------|--------------------|
| **Self-Awareness** | ✅ Naming felt emotion in language |
| **Self-Management** | ✅ Simple strategies (breath, count, ask) |
| **Social Awareness** | ✅ Recognizing others' feelings |
| **Relationship Skills** | ⚠️ Emerging — turn-taking, beginning cooperation |
| **Responsible Decision-Making** | ⚠️ Rule-based ("we share because the rule says so") |

## 3.6 Multisensory Modes *(NEW v2.0)*

| Modality | Status |
|----------|--------|
| Audio (TTS) | **MANDATORY** (auto-play after 3s pause) |
| Visual | **REQUIRED** |
| Voice (input) | ✅ Pronunciation mimic, simple repetition |
| Gesture / Movement | **STRONG BENEFIT** — finger-trace, rhythm sentences |
| Drawing | ✅ Drawing answers, recognizable shapes |
| Touch input | **REQUIRED** |
| Text input | 🚫 Hunt-and-peck only; not for assessment |

## 3.7 Motor Development

### Fine Motor
✅ Can tap buttons accurately (min 48x48px)  
✅ Can drag-and-drop with precision  
✅ Can draw recognizable shapes, letters  
✅ Hunt-and-peck typing of simple words  
⚠️ *Touch typing emerging in some learners; hunt-and-peck is the norm*

## 3.8 Safety Notes *(NEW v2.0)*

| Safety Concern | Status at 6-7 |
|----------------|---------------|
| Open input (text/voice) | 🚫 Disabled for free-form; allowed for closed-answer voice |
| Peer contact | 🚫 None |
| Parent involvement | Recommended (visibility) |
| Disclosure-of-harm protocol | Not applicable (no open input) |
| PII redaction | Not applicable |
| Privacy education | Through parent |

## 3.9 Design Implications for Ages 6-7

### Allowed Question Types
✅ `image-choice`  
✅ `drag-drop` (up to 4-5 categories)  
✅ `scenario-choice` (simple scenarios with 3-4 options)  
✅ `sequence-ordering` (4-5 steps max)  
✅ `yes-no`  
✅ `emotion-face` (can use 5-point scale: very sad → very happy)  
✅ `pattern-completion`  
✅ `what-next` (predict next step)  
❌ `open-response` (typing is hard)  
❌ `ethical-dilemma` (too abstract)  
❌ `multi-variable` (too complex)

### Allowed Bloom Levels
✅ REMEMBER, UNDERSTAND, APPLY  
❌ ANALYZE, EVALUATE, CREATE

### UI/UX Requirements
- **Button size:** Min 48x48px
- **Max choices:** 4 options per question
- **Text:** Max 2-3 sentences, TTS mandatory (auto-play after 3-second pause)
- **Session length:** 15-20 minutes max
- **Questions per session:** 4-5 max
- **No streaks, no scores, no leaderboards**

### Reflection Prompt Template
```
"Did you know it or guess?" [👍 knew | 🤔 guessed]
```
- ✅ Binary metacognition
- ❌ NEVER "Why did you choose that?" (still too abstract)

### Feedback Language Examples
| Affirm Effort | Identify Gap | Guide Next |
|---------------|--------------|------------|
| "You worked hard." | "It didn't match. Let's see why." | "What about this?" |
| "Good thinking!" | "Hmm, the pattern broke there." | "Look at the first two — what do you see?" |

### Mistake-Repair Behavior
- Simple "tricky one" framing
- Animation + retry
- No mistake garden displayed
- "Let's power this up next time"

### Content Guidelines
✅ Concrete scenarios with simple cause-effect  
✅ Familiar contexts (school, home, park, store)  
✅ Simple if-then rules ("If you water it, it grows")  
✅ Sorting, ordering, pattern tasks  
❌ Abstract ethics ("Is lying ever okay?")  
❌ Hypotheticals ("What if you were on the moon?")  
❌ Multi-variable optimization

## 3.10 Banned Words / Patterns for 6-7 *(NEW v2.0)*

🚫 "What would happen if..." (hypothetical)  
🚫 "Why did you choose that?" (introspection still too abstract)  
🚫 "You're so smart" (trait praise)  
🚫 ">4 choices"  
🚫 Timer pressure  
🚫 Open text input for assessment  
🚫 Sarcasm, idioms, complex metaphors  
🚫 "Reflect on your thinking process" (too meta)  
🚫 "Wrong" / "Incorrect" / "Failed"  
🚫 Public score or leaderboard  
🚫 Ethical dilemmas with no clear concrete consequence

## 3.11 Common Design Mistakes for Ages 6-7

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| "What would happen if...?" (hypothetical) | "This happened. What comes next?" (concrete) |
| Text-only (no TTS) | TTS auto-plays after 3-second pause |
| 7-step sequence | Max 5 steps |
| "Reflect on your thinking process" (too meta) | "Did you know it or guess?" [Binary] |
| Abstract fairness dilemma | Concrete sharing scenario ("You have 4 cookies, your friend has 0. What do you do?") |

---

# 4. AGES 8-10: GROWING MINDS

### Anchor References
- Piaget (1952) — concrete operational mastery
- Cowan (2010) — working memory ~5 chunks
- Diamond (2013) — EF maturation; sustained inhibition
- Wellman & Liu (2004) — recursive ToM

## 4.1 Cognitive Development

### What They CAN DO
✅ **Concrete operational mastery** — Logical reasoning with tangible objects  
✅ **Conservation** — Fully understand quantity, volume, mass conservation  
✅ **Reversibility** — Can mentally reverse operations (8+5=13, 13-5=8)  
✅ **Classification hierarchies** — Understand nested categories (poodles → dogs → animals)  
✅ **Seriation** — Order by multiple dimensions  
✅ **Deductive reasoning** — "All A are B, X is A, so X is B" (with concrete examples)  
✅ **Inductive reasoning** — Pattern → generalization  
✅ **Multi-step planning** — Can plan 5-7 steps ahead (Tower of Hanoi)  
✅ **Time concepts** — Hours, days, weeks, months  
✅ **Basic fractions** — Understand 1/2, 1/4  
✅ **Metacognition emerging** — Can explain simple strategies via multiple choice

### What They CANNOT DO YET
❌ **Abstract hypothetical reasoning** — "What if gravity didn't exist?" still hard  
❌ **Formal logic** — Syllogisms with abstract variables  
❌ **Systems thinking** — Complex feedback loops  
❌ **Advanced metacognition** — Can't analyze own cognitive biases  
❌ **Moral reasoning** — Still rule-based (right/wrong, not nuanced)

### Working Memory & Attention
- **Working memory:** ~5 items (Cowan)
- **Attention span:** 15-25 minutes sustained
- **Selective attention:** Good — can ignore distractions

### Language Development
- **Vocabulary:** 10,000-15,000 words
- **Reading:** Fluent (for native language)
- **Comprehension:** Can understand idioms, metaphors (with context)
- **TTS OPTIONAL:** Can read independently, but audio helps comprehension

## 4.2 Executive Function *(NEW v2.0)*

| Component | Capacity |
|-----------|----------|
| **Working Memory** | ~5 items |
| **Inhibitory Control** | Sustained inhibition; "wait, check, then submit" reliable |
| **Cognitive Flexibility** | Multi-rule switching; can compare strategies |
| **Planning Horizon** | Days; 5-7 step plan reliable |

## 4.3 Emotional Development

### Emotion Recognition
✅ **Complex emotions:** Frustrated, embarrassed, proud, jealous, anxious  
✅ **Emotion nuance** — Understand "kind of happy" vs "very happy"  
✅ **Multiple simultaneous emotions** — "I'm excited but also nervous"

### Emotion Regulation
✅ **Improving impulse control** — Can delay gratification (marshmallow test)  
✅ **Coping strategies** — Diverse toolkit (breathing, distraction, reframing)  
✅ **Emotional awareness** — Recognize triggers, patterns  
❌ **Consistent regulation under stress** — Still developing

### Self-Regulation Toolkit
- Reframing ("This is tricky, not impossible")
- Strategy switching
- Reaching for a hint
- Brain breath / pause

## 4.4 Social Development

### Theory of Mind
- **Recursive ToM:** Can hold "I know that you know that..." reasoning

### Social Skills
✅ **Peer group importance** — Friends matter more than before  
✅ **Cooperation & competition** — Understand both  
✅ **Empathy** — Can take others' perspectives  
✅ **Conflict resolution** — Can negotiate (with guidance)  
✅ **Moral reasoning** — Rule-based ("It's wrong because it's against the rules")  
❌ **Advanced moral reasoning** — Nuance, context-dependent ethics (comes later)

## 4.5 CASEL Focus *(NEW v2.0)*

| CASEL Competency | Available at 8-10? |
|------------------|---------------------|
| **Self-Awareness** | ✅ Naming complex emotions; identifying triggers |
| **Self-Management** | ✅ Independent regulation strategies |
| **Social Awareness** | ✅ Empathy in concrete situations |
| **Relationship Skills** | ✅ Cooperation, negotiation with guidance |
| **Responsible Decision-Making** | ⚠️ Rule-based ethics; principle-based emerging |

## 4.6 Multisensory Modes *(NEW v2.0)*

| Modality | Status |
|----------|--------|
| Audio (TTS) | Optional (tap 💬 icon to hear) |
| Visual | **REQUIRED** |
| Voice (input) | ✅ Voice missions, pronunciation |
| Gesture / Movement | Beneficial — sketch-to-explain, light movement |
| Drawing | ✅ Draw-to-explain valid response mode |
| Touch input | **REQUIRED** |
| Text input | ⚠️ Short only (1-2 sentences) |

## 4.7 Motor Development

### Fine Motor
✅ Precise tapping, dragging, pinching  
✅ Can type (hunt-and-peck or emerging touch typing)  
✅ Can draw detailed pictures

> *Motor development is approaching functional maturity; no separate motor section for 11+.*

## 4.8 Safety Notes *(NEW v2.0)*

| Safety Concern | Status at 8-10 |
|----------------|----------------|
| Open input (text/voice) | ⚠️ Short text allowed; voice for assessment OK |
| Peer contact | 🚫 None; cooperative challenges via family/teacher only |
| Disclosure-of-harm protocol | **Recommended** if any open input enabled |
| PII redaction | **Required** on any open input |
| Digital citizenship | **Begin introduction** — what is privacy? |

## 4.9 Design Implications for Ages 8-10

### Allowed Question Types
✅ All concrete types: `image-choice`, `drag-drop`, `scenario-choice`, `sequence-ordering`  
✅ `multi-step-consequence` (up to 3-step chains)  
✅ `strategy-game` (Tower of Hanoi, planning puzzles)  
✅ `what-would-you-do` (with concrete scenarios)  
✅ `pattern-completion` (complex patterns)  
✅ `slider-allocation` (budgeting, resource allocation)  
✅ `timeline-planning` (schedule tasks)  
✅ `short-text-explain` (1-2 sentences)  
❌ `ethical-dilemma` (abstract ethics still hard)  
❌ `argument-construction` (too advanced)  
❌ `formal-logic` (syllogisms too abstract)

### Allowed Bloom Levels
✅ REMEMBER, UNDERSTAND, APPLY, ANALYZE  
❌ EVALUATE, CREATE

### UI/UX Requirements
- **Button size:** Standard (44x44px min)
- **Max choices:** 5-6 options
- **Text:** Can handle 4-5 sentences
- **TTS:** Optional (tap 💬 icon to hear)
- **Session length:** 20-25 minutes max
- **Questions per session:** 5-6

### Reflection Prompt Template
```
"How did you figure that out?" [Multiple choice]
  ○ I noticed a pattern
  ○ I tried different ways
  ○ I remembered from before
  ○ I made a guess
```

### Feedback Language Examples
| Affirm Effort | Identify Gap | Guide Next |
|---------------|--------------|------------|
| "Nice strategy!" | "The pattern was X. Yours was Y." | "What would you try next time?" |
| "You planned that out." | "Check the third step again." | "What clue might help here?" |

### Mistake-Repair Behavior
- Small mistake garden visible to child (playful framing)
- Anti-flood: one open event per (item × mistake-type)
- Repair surfaced in a *different format* than the one that failed
- Bloom earned: 2 good repairs for 8-10 (per Platform Overview §8)

### Content Guidelines
✅ Multi-step problems (Tower of Hanoi, planning)  
✅ Real-world scenarios (budgeting, scheduling, cooking)  
✅ Deductive/inductive reasoning (with concrete examples)  
✅ Strategy games requiring planning  
✅ Basic systems thinking (cause → effect → consequence)  
❌ Abstract hypotheticals  
❌ Formal logic with variables (p → q)  
❌ Complex moral dilemmas (trolley problem)

## 4.10 Banned Words / Patterns for 8-10 *(NEW v2.0)*

🚫 Pure formal logic (p → q) without concrete anchor  
🚫 Trolley-problem-style ethics  
🚫 >6 choices  
🚫 Long open-text (>2 sentences)  
🚫 Trait praise ("You're so smart")  
🚫 Public leaderboards / peer comparison  
🚫 "Wrong" / "Incorrect" / "Failed"  
🚫 Open input without PII redaction  
🚫 Modality assignment

## 4.11 Common Design Mistakes for Ages 8-10

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| "Analyze the systemic causes of poverty" (too abstract) | "Why might a family not have enough money for food?" (concrete) |
| Pure formal logic (p → q, p, therefore q) | Concrete deduction ("All birds have wings. Robins are birds. Do robins have wings?") |
| No metacognitive prompts | "How did you solve that?" [Multiple choice] |
| 10-step sequence | Max 7 steps |

---

# 5. AGES 11-13: RISING THINKERS

### Anchor References
- Piaget (1952) — concrete → formal operational transition
- Cowan (2010) — working memory 4-6 chunks (approaching adult)
- Diamond (2013) — adolescent EF
- Mills et al. (2016) — adolescent brain remodelling
- UNCRC Article 12 — right to be heard

## 5.1 Cognitive Development

### What They CAN DO
✅ **Formal operational thinking emerging** — Abstract reasoning begins  
✅ **Hypothetical reasoning** — "What if..." scenarios make sense  
✅ **Deductive logic** — Can follow syllogisms  
✅ **Inductive reasoning** — Generalize from examples  
✅ **Systems thinking** — Understand feedback loops, interconnections  
✅ **Proportional reasoning** — Ratios, percentages, probabilities  
✅ **Scientific method** — Hypothesis → test → conclude  
✅ **Metacognition** — Aware of own thinking, can explain strategies  
✅ **Multiple perspectives** — Understand different viewpoints  
✅ **Future planning** — Can plan weeks/months ahead  
✅ **Abstract concepts** — Justice, freedom, identity

### What They CANNOT DO YET (consistently)
❌ **Fully mature abstract reasoning** — Still prefer concrete anchors  
❌ **Consistent logical reasoning** — Emotions can override logic  
❌ **Advanced metacognition** — Analyzing cognitive biases is hard  
❌ **Long-term planning** — *Prefrontal maturation continues into the mid-20s with substantial individual variation (Mills et al., 2016)*  
❌ **Impulse control** — Improving but not mature

### Working Memory & Attention
- **Working memory:** 4-6 items, approaching adult capacity *(Cowan 4±1; corrected v2.0 from earlier "5-7")*
- **Attention span:** 20-30 minutes sustained
- **Can multitask** (poorly) — Better to focus on one thing

### Language Development
- **Vocabulary:** 20,000-30,000 words
- **Reading:** Adult-level fluency
- **Comprehension:** Can handle complex texts, abstract concepts
- **Writing:** Can express complex ideas in text

## 5.2 Executive Function *(NEW v2.0)*

| Component | Capacity |
|-----------|----------|
| **Working Memory** | 4-6 items, approaching adult |
| **Inhibitory Control** | Adult-like in calm states; can erode under emotional load |
| **Cognitive Flexibility** | Flexible, abstract rule-switching |
| **Planning Horizon** | Weeks to months |

## 5.3 Emotional Development

### Emotion Recognition
✅ **Nuanced emotions:** Ambivalent, nostalgic, bittersweet, conflicted  
✅ **Emotional complexity** — Understand mixed emotions  
✅ **Perspective-taking** — Can infer others' emotions from context

### Emotion Regulation
✅ **Improving strategies** — Reframing, perspective-shifting, planning  
✅ **Self-awareness** — Recognize patterns, triggers  
❌ **Impulse control** — Still developing (brain not fully mature)  
⚠️ **Emotional reactivity** — *Hormonal changes and brain remodelling increase emotional reactivity; this is developmentally normal, not a deficit*

### Self-Regulation Toolkit
- Reframing + perspective shift
- Planning
- Brain breath / mindfulness
- Reach for trusted adult (when needed)

## 5.4 Social Development

### Theory of Mind
- **Adult-like ToM:** Can hold multi-level recursive perspectives in social reasoning

### Social Skills
✅ **Peer influence peaks** — Friends' opinions matter most  
✅ **Identity formation** — "Who am I?" is central question  
✅ **Moral reasoning** — Moving from rule-based to principle-based  
✅ **Empathy** — Can understand complex social situations  
✅ **Conflict resolution** — Can mediate, negotiate  
✅ **Beginning romantic interest** — Crushes, relationships

## 5.5 CASEL Focus *(NEW v2.0)*

| CASEL Competency | Available at 11-13? |
|------------------|----------------------|
| **Self-Awareness** | ✅ Identity exploration; values articulation |
| **Self-Management** | ✅ Reframing, planning, stress strategies |
| **Social Awareness** | ✅ Multi-perspective; cultural awareness |
| **Relationship Skills** | ✅ Mediation, negotiation |
| **Responsible Decision-Making** | ✅ Principle-based ethics emerging |

## 5.6 Multisensory Modes *(NEW v2.0)*

| Modality | Status |
|----------|--------|
| Audio (TTS) | Optional |
| Visual | **REQUIRED** primary |
| Voice (input) | ✅ Voice debate, voice argument |
| Gesture / Movement | Optional — sketch reasoning |
| Drawing | ✅ Sketch-to-explain, system diagrams |
| Touch input | **REQUIRED** |
| Text input | ✅ Open-text reflection now appropriate |

## 5.7 Safety Notes *(NEW v2.0)*

| Safety Concern | Status at 11-13 |
|----------------|------------------|
| Open input (text/voice) | ✅ **ENABLED** for reflection |
| Disclosure-of-harm protocol | 🔴 **MUST BE LIVE** before any open input ships |
| PII redaction | 🔴 **REQUIRED** on all open input |
| Crisis resources | Region-appropriate hotlines surfaced |
| DSL notification path | Required for school tenants |
| Privacy education | Introduce digital footprint concept |
| Peer contact | Moderated only |
| Identity affirmation | UNCRC Article 12 — child's voice on own learning |

> **Binding rule:** If open-text input is enabled, the disclosure-of-harm protocol (Pedagogy v3.0 §21.3) MUST be live. No exceptions, no "later in MVP."

## 5.8 Design Implications for Ages 11-13

### Allowed Question Types
✅ All concrete + abstract types  
✅ `ethical-dilemma` (is lying ever okay?)  
✅ `case-study` (analyze a scenario)  
✅ `debate` (argue both sides)  
✅ `system-diagram` (draw connections)  
✅ `evidence-evaluation` (rate sources)  
✅ `multi-variable` (optimize across 5-7 variables)  
✅ `open-response` (text box for reflection)  
❌ `formal-logic` (advanced) — still prefer concrete examples  
⚠️ `argument-construction` (full formal arguments) — emerging

### Allowed Bloom Levels
✅ REMEMBER, UNDERSTAND, APPLY, ANALYZE, EVALUATE  
❌ CREATE (graded synthesis reserved for 14+)

### UI/UX Requirements
- **Button size:** Standard (44x44px)
- **Max choices:** 6-7 options
- **Text:** Can handle 6-8 sentences
- **TTS:** Fully optional
- **Session length:** 25-30 minutes max
- **Questions per session:** 6-7

### Reflection Prompt Template
```
"What was your strategy?" [Open text, 1-3 sentences]
```

### Feedback Language Examples
| Affirm Effort | Identify Gap | Guide Next |
|---------------|--------------|------------|
| "Your reasoning was clear." | "This part of your argument has a gap." | "How might you strengthen it?" |
| "Strong perspective." | "Have you considered the other view?" | "What evidence would change your mind?" |

### Mistake-Repair Behavior
- Explicit mistake reflection
- Anti-flood invariant respected
- Mistake garden visible with playful framing
- Repair in different format than original

### Content Guidelines
✅ Ethical dilemmas (trolley problem, lesser of evils)  
✅ Systems thinking (climate, economics, politics)  
✅ Hypotheticals ("What if AI becomes smarter than humans?")  
✅ Multiple perspectives (see issue from 3+ viewpoints)  
✅ Identity-related (values, beliefs, future goals)  
✅ Abstract concepts (justice, fairness, freedom)  
❌ Overly complex formal logic (symbolic logic)  
❌ Advanced statistics/probability (calculus-level)

## 5.9 Banned Words / Patterns for 11-13 *(NEW v2.0)*

🚫 Talking down ("Let's see what the little learner thinks")  
🚫 Trait praise ("You're so smart")  
🚫 Public leaderboard / peer ranking  
🚫 Open input without disclosure-of-harm classifier  
🚫 Open input without PII redaction  
🚫 Modality assignment  
🚫 Pressure timers  
🚫 Shame language

## 5.10 Common Design Mistakes for Ages 11-13

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| Talking down to them (treating like kids) | Respect their emerging adult thinking |
| No ethical complexity | Include moral dilemmas with no clear answer |
| Pure concrete examples | Use abstract concepts with concrete anchors |
| Ignore identity questions | Incorporate "Who am I?" "What do I believe?" |
| Short-term only | Include future planning (weeks, months ahead) |
| Open input without disclosure protocol | 🔴 Block ship until §21.3 protocol live |

---

# 6. AGES 14-18: YOUNG STRATEGISTS

### Anchor References
- Piaget (1952) — formal operational mastery
- Cowan (2010) — adult working memory
- Mills et al. (2016), Somerville (2016) — prefrontal maturation continues into mid-20s
- Kohlberg — moral reasoning stage 4-5
- UNCRC Article 12 + UK AADC

## 6.1 Cognitive Development

### What They CAN DO
✅ **Formal operational mastery** — Abstract reasoning fully operational  
✅ **Hypothetical reasoning** — Can reason about unreal scenarios  
✅ **Deductive logic** — Syllogisms, formal proofs  
✅ **Inductive reasoning** — Complex pattern recognition, generalization  
✅ **Systems thinking** — Model complex systems, feedback loops  
✅ **Metacognition** — Analyze own thinking, identify biases  
✅ **Proportional reasoning** — Advanced math, statistics  
✅ **Scientific reasoning** — Control variables, interpret data  
✅ **Moral reasoning** — Principle-based ethics (Kohlberg Stage 4-5)  
✅ **Future planning** — Can plan years ahead (college, career)  
✅ **Abstract concepts** — Philosophy, ethics, politics  
✅ **Multiple causation** — Understand complex, multi-factor causation

### What They CANNOT DO YET (brain still developing)
❌ **Fully mature impulse control** — *Prefrontal maturation continues into the mid-20s with substantial individual variation (Mills et al., 2016; Somerville, 2016)*  
❌ **Consistent long-term thinking** — Present bias still strong  
❌ **Risk assessment** — Tend to underestimate risks (sensation-seeking peaks)  
❌ **Expert-level reasoning** — No domain expertise yet (comes with experience)

### Working Memory & Attention
- **Working memory:** 4-6 items (adult capacity per Cowan; corrected v2.0 from earlier "7")
- **Attention span:** 30-45 minutes sustained
- **Can multitask effectively** (within limits)

### Language Development
- **Vocabulary:** 30,000-60,000 words (adult level)
- **Reading:** Expert-level fluency
- **Comprehension:** Can handle college-level texts
- **Writing:** Can construct complex arguments

## 6.2 Executive Function *(NEW v2.0)*

| Component | Capacity |
|-----------|----------|
| **Working Memory** | 4-6 items (adult) |
| **Inhibitory Control** | Adult in calm states; sensation-seeking and peer-context can override |
| **Cognitive Flexibility** | Adult |
| **Planning Horizon** | Years (college, career) |

## 6.3 Emotional Development

### Emotion Recognition
✅ **Full emotional complexity** — All emotions understood  
✅ **Emotional intelligence** — Can regulate, empathize, navigate social complexity  
✅ **Perspective-taking** — Multiple recursive perspectives

### Emotion Regulation
✅ **Advanced strategies** — Reframing, mindfulness, planning  
✅ **Self-awareness** — Understand own patterns, triggers, biases  
❌ **Impulse control** — Still developing (brain maturation)  
❌ **Stress management** — Academic/social pressure can overwhelm

### Self-Regulation Toolkit
- Mindfulness
- Reframing
- Planning + scheduling
- Reaching out (peer, mentor, professional)
- Self-monitoring of digital wellbeing

## 6.4 Social Development

### Theory of Mind
- **Adult ToM** with cultural and contextual nuance

### Social Skills
✅ **Identity consolidation** — "Who am I?" resolving (Erikson)  
✅ **Peer influence** — Still important but individuation increasing  
✅ **Romantic relationships** — Emerging intimacy  
✅ **Moral reasoning** — Principle-based, context-dependent  
✅ **Empathy** — Fully developed  
✅ **Conflict resolution** — Independent negotiation  
✅ **Leadership** — Can lead, organize, advocate

## 6.5 CASEL Focus *(NEW v2.0)*

| CASEL Competency | Available at 14-18? |
|------------------|----------------------|
| **Self-Awareness** | ✅ Bias awareness, identity, values |
| **Self-Management** | ✅ Mindfulness, long-term goals, stress strategies |
| **Social Awareness** | ✅ Cultural, systemic, contextual |
| **Relationship Skills** | ✅ Leadership, advocacy, intimacy |
| **Responsible Decision-Making** | ✅ Principle-based, context-aware |

## 6.6 Multisensory Modes *(NEW v2.0)*

| Modality | Status |
|----------|--------|
| Audio (TTS) | Rarely needed (available on demand) |
| Visual | **REQUIRED** primary |
| Voice (input) | ✅ Pronunciation coaching, voice argument |
| Gesture / Movement | Optional |
| Drawing | ✅ Sketch reasoning, system diagrams |
| Touch input | **REQUIRED** |
| Text input | ✅ Essay-length reflection |

## 6.7 Safety Notes *(NEW v2.0)*

| Safety Concern | Status at 14-18 |
|----------------|------------------|
| Open input (text/voice) | ✅ Full essay-length |
| Disclosure-of-harm protocol | 🔴 **MUST BE LIVE** |
| PII redaction | 🔴 **REQUIRED** |
| Crisis resources | Region-appropriate (988 US, Childline UK, ANAR ES, iCall IN) |
| DSL notification | Required for school tenants |
| Consent education | Direct — explain data flow, rights, deletion |
| Digital footprint | Awareness curriculum appropriate |
| Identity & UNCRC Art. 12 | Strong voice; opt-in to parent visibility levels |

## 6.8 Design Implications for Ages 14-18

### Allowed Question Types
✅ ALL question types including:  
✅ `ethical-dilemma` (complex moral reasoning)  
✅ `argument-construction` (build formal arguments)  
✅ `source-evaluation` (judge credibility)  
✅ `multi-variable` (optimize 8-10 variables)  
✅ `formal-logic` (symbolic logic, fallacies)  
✅ `case-study` (complex analysis)  
✅ `open-response` (essay-length reflection)  
✅ `create-synthesis` (Bloom CREATE level — graded original synthesis)

### Allowed Bloom Levels
✅ ALL: REMEMBER, UNDERSTAND, APPLY, ANALYZE, EVALUATE, **CREATE**

### UI/UX Requirements
- **Button size:** Standard (44x44px)
- **Max choices:** 8-10 options (if needed)
- **Text:** Can handle 10+ sentences
- **TTS:** Optional (rarely needed)
- **Session length:** 30-40 minutes max
- **Questions per session:** 7-8

### Reflection Prompt Template
```
"What patterns do you notice in your own thinking?" [Open text, essay-length]
```

### Feedback Language Examples
| Affirm Effort | Identify Gap | Guide Next |
|---------------|--------------|------------|
| "Sophisticated analysis." | "Your assumption A may not hold because..." | "What evidence would you need to test it?" |
| "Strong synthesis." | "Counterargument X challenges your conclusion." | "How would you address it?" |

### Mistake-Repair Behavior
- Independent mistake review
- Optional self-quiz from mistake garden
- Spaced retrieval scheduling visible
- Strategy reflection prompts

### Content Guidelines
✅ Complex ethical dilemmas (no right answer)  
✅ Systems thinking (climate, economy, society)  
✅ Formal logic & fallacies  
✅ Identity, values, purpose ("What do you stand for?")  
✅ Future planning (college, career, life goals)  
✅ Abstract philosophy (meaning, existence, justice)  
✅ Advanced math, science, reasoning  
✅ Current events, politics, social issues  
❌ Condescension (treat as adults)  
❌ Oversimplification (they can handle complexity)

## 6.9 Banned Words / Patterns for 14-18 *(NEW v2.0)*

🚫 Childish visuals / language  
🚫 Trait praise  
🚫 Public leaderboard / forced peer comparison  
🚫 Open input without disclosure-of-harm classifier  
🚫 Open input without PII redaction  
🚫 Modality assignment  
🚫 Surveillance-style parent dashboards  
🚫 Behavioural ads  
🚫 Dark-pattern engagement loops

## 6.10 Common Design Mistakes for Ages 14-18

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| Childish visuals, language | Adult-level presentation |
| Simple moral answers | Complex ethical dilemmas with trade-offs |
| Ignore future/identity | Incorporate college/career/purpose questions |
| No metacognition | "Analyze your own reasoning process" |
| Avoid controversy | Engage with real-world issues (politics, ethics, society) |
| Parent dashboard exposes private reflection | Teen-controlled visibility (UNCRC Art. 12) |

---

# 7. CROSS-AGE COMPARISON TABLE

| Capability | Ages 3-5 | Ages 6-7 | Ages 8-10 | Ages 11-13 | Ages 14-18 |
|------------|----------|----------|-----------|------------|------------|
| **Working Memory (Cowan)** | 2-3 items | 3-4 items | ~5 items | 4-6 items | 4-6 items (adult) |
| **Attention Span** | 5-10 min | 10-15 min | 15-25 min | 20-30 min | 30-45 min |
| **Max Choices** | 3 | 4 | 5-6 | 6-7 | 8-10 |
| **Max Sequence Steps** | 3 | 4-5 | 5-7 | 7-8 | 10+ |
| **Reading Level** | None | Emergent | Fluent | Adult | Expert |
| **TTS Requirement** | Mandatory | Mandatory | Optional | Optional | Rarely needed |
| **Abstract Thinking** | No | Emerging | Limited | Yes | Yes (advanced) |
| **Hypotheticals** | No | No | Limited | Yes | Yes |
| **Metacognition** | **Proto** (prediction) | **Binary** (know/guess) | Strategy MC | Open text | Bias analysis |
| **Inhibitory Control** | Emerging (5-10s) | 10-15s | Sustained | Adult-like | Adult* |
| **Cognitive Flexibility** | Single rule | 2-rule switch | Multi-rule | Flexible abstract | Adult |
| **Moral Reasoning** | None | Rule-based | Rule-based | Principle emerging | Principle-based |
| **Button Size Min** | 60x60px | 48x48px | 44x44px | 44x44px | 44x44px |
| **Allowed Bloom Levels** | REMEMBER, UNDERSTAND | + APPLY | + ANALYZE | + EVALUATE | + CREATE |
| **Open Text Input** | 🚫 | 🚫 | ⚠️ Short | ✅ | ✅ Essay |
| **Disclosure-of-Harm Required** | N/A | N/A | If any open input | 🔴 Required | 🔴 Required |

\* *Per Mills et al. (2016), prefrontal maturation continues into the mid-20s with substantial individual variation.*

> **Bloom Layer:** the cumulative `Allowed Bloom Levels` row above is the binding age-Bloom gate. Code helper: `isBloomAllowedForAge(level, ageBand)` from `@pequemente/shared/types/bloom`. Full spec & rationale: **`doc/BLOOM_TAXONOMY_LAYER.md` (P0 binding).**

> **Modality rule:** Children are NEVER classified as "visual / auditory / kinesthetic learners" — Pashler (2009). Multisensory presentation is universal; modality assignment is forbidden.

---

# 8. CROSS-CUTTING MATRICES *(NEW v2.0)*

## 8.1 Bloom × Age (binding gate)

> Cross-link: `doc/BLOOM_TAXONOMY_LAYER.md` is the authoritative spec. This table is the at-a-glance reference.

| Bloom Level | 3-5 | 6-7 | 8-10 | 11-13 | 14-18 |
|-------------|-----|-----|------|-------|-------|
| REMEMBER    | ✅  | ✅  | ✅   | ✅    | ✅    |
| UNDERSTAND  | ✅  | ✅  | ✅   | ✅    | ✅    |
| APPLY       | ❌  | ✅  | ✅   | ✅    | ✅    |
| ANALYZE     | ❌  | ❌  | ✅   | ✅    | ✅    |
| EVALUATE    | ❌  | ❌  | ❌   | ✅    | ✅    |
| CREATE      | ❌  | ❌  | ❌   | ❌    | ✅    |

> `CREATE` denotes **graded evaluative synthesis**. Younger children still *make* things in Creative Lab — those tasks are tagged APPLY or ANALYZE.

## 8.2 Executive Function × Age

| EF Component | 3-5 | 6-7 | 8-10 | 11-13 | 14-18 |
|--------------|-----|-----|------|-------|-------|
| **Working Memory** | 2-3 | 3-4 | ~5 | 4-6 | 4-6 (adult) |
| **Inhibitory Control** | Emerging (5-10s, with modelling) | 10-15s | Sustained | Adult-like (calm) | Adult* |
| **Cognitive Flexibility** | Single rule | 2-rule switch | Multi-rule | Flexible abstract | Adult |
| **Planning Horizon** | None → next step | Minutes | Days | Weeks-months | Years |

\* *Emotional/peer/sensation-seeking contexts can erode inhibitory control through the teens.*

> EF underlies every other skill. A child failing LOGIC_PATTERNS may not have a pattern-recognition deficit — they may have an EF deficit (Pedagogy v3.0 §17.6).

## 8.3 Modality × Age

| Modality | 3-5 | 6-7 | 8-10 | 11-13 | 14-18 |
|----------|-----|-----|------|-------|-------|
| Audio (TTS) | **MANDATORY** | **MANDATORY** | Optional | Optional | Rarely needed |
| Visual | **REQUIRED** | **REQUIRED** | **REQUIRED** | **REQUIRED** | **REQUIRED** |
| Voice (input) | Where age-appropriate | ✅ | ✅ | ✅ | ✅ |
| Gesture / Movement | **ESSENTIAL** | **STRONG BENEFIT** | Beneficial | Optional | Optional |
| Drawing | **ESSENTIAL** | ✅ | ✅ | ✅ | ✅ |
| Touch input | **REQUIRED** | **REQUIRED** | **REQUIRED** | **REQUIRED** | **REQUIRED** |
| Text input | 🚫 | 🚫 | ⚠️ Short only | ✅ | ✅ Essay |

> **Forbidden everywhere:** modality assignment ("you're a visual learner"). Multisensory pairing (audio + visual minimum) is required at all ages per Mayer dual-coding and CAST UDL 3.0.

---

# 9. DESIGN DECISION MATRIX

## Quick Reference: Can I Use This Feature for This Age?

| Feature | 3-5 | 6-7 | 8-10 | 11-13 | 14-18 |
|---------|-----|-----|------|-------|-------|
| **Drag-and-drop** | ✅ (2-3 categories) | ✅ (4-5 categories) | ✅ | ✅ | ✅ |
| **If-then reasoning** | ❌ | ✅ (simple) | ✅ | ✅ | ✅ |
| **Hypotheticals** | ❌ | ❌ | ⚠️ (concrete only) | ✅ | ✅ |
| **Multi-step (5+ steps)** | ❌ | ❌ | ✅ | ✅ | ✅ |
| **Ethical dilemmas** | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Metacognitive prompts** | **Proto (prediction)** | ⚠️ (binary) | ✅ (MC) | ✅ (open) | ✅ (deep) |
| **Text input required** | ❌ | ❌ | ⚠️ (short) | ✅ | ✅ |
| **Open voice input** | ❌ | ⚠️ (closed-answer) | ✅ | ✅ | ✅ |
| **Gesture input** | ✅ Essential | ✅ Strong | ✅ Beneficial | Optional | Optional |
| **Drawing input** | ✅ Essential | ✅ | ✅ | ✅ | ✅ |
| **Systems thinking** | ❌ | ❌ | ⚠️ (simple) | ✅ | ✅ |
| **Formal logic** | ❌ | ❌ | ❌ | ⚠️ (emerging) | ✅ |
| **Abstract concepts** | ❌ | ❌ | ⚠️ (limited) | ✅ | ✅ |
| **Future planning** | ❌ | ❌ | ⚠️ (days) | ✅ (weeks) | ✅ (years) |
| **Perspective-taking** | ❌ | ⚠️ (emerging) | ✅ (simple) | ✅ | ✅ (complex) |
| **Empathy tasks** | ⚠️ (basic) | ✅ (simple) | ✅ | ✅ (complex) | ✅ (nuanced) |
| **Bloom CREATE level** | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Disclosure-of-harm classifier** | N/A | N/A | If open input | 🔴 Required | 🔴 Required |
| **PII redaction on input** | N/A | N/A | 🔴 Required | 🔴 Required | 🔴 Required |
| **Multi-modal presentation** | 🔴 Required | 🔴 Required | 🔴 Required | 🔴 Required | 🔴 Required |
| **Solo play without parent** | ❌ Co-play | ⚠️ Visibility | ✅ | ✅ | ✅ |

**Legend:**
- ✅ Yes — developmentally appropriate
- ⚠️ Limited — can do simplified version only
- ❌ No — not developmentally appropriate
- 🔴 Required platform gate
- N/A — feature not available at this age

---

# 10. FINAL CHECKLISTS PER AGE

### Ages 3-5
- [ ] Max 3 choices
- [ ] Max 3 steps in sequence
- [ ] All text has TTS (auto-play)
- [ ] Concrete objects only (no abstracts)
- [ ] Large buttons (60x60px min)
- [ ] Drag tolerance ≥60px, auto-correct near misses
- [ ] 10-15 min session max
- [ ] No hypotheticals, no "what if"
- [ ] Reflection = proto-metacognition (prediction + 😊😐😢)
- [ ] No introspection prompts ("Why did you choose that?")
- [ ] Bloom: REMEMBER or UNDERSTAND only
- [ ] Multisensory: audio + visual + gesture
- [ ] No open input (text or free voice)

### Ages 6-7
- [ ] Max 4 choices
- [ ] Max 5 steps in sequence
- [ ] All text has TTS (auto-play after 3s pause)
- [ ] Concrete with simple cause-effect
- [ ] Buttons 48x48px min
- [ ] 15-20 min session max
- [ ] No abstract ethics, limited hypotheticals
- [ ] Reflection = binary metacognition ("Did you know or guess?")
- [ ] Bloom: REMEMBER, UNDERSTAND, APPLY
- [ ] Multisensory: audio + visual + (gesture or drawing)
- [ ] No free-form text input

### Ages 8-10
- [ ] Max 5-6 choices
- [ ] Max 7 steps in sequence
- [ ] TTS optional (tap to hear)
- [ ] Can handle multi-step problems
- [ ] Real-world scenarios
- [ ] 20-25 min session max
- [ ] Metacognitive prompts included (MC strategy)
- [ ] Bloom: through ANALYZE
- [ ] Multisensory: audio + visual + (voice/drawing)
- [ ] Short text input only (≤2 sentences)
- [ ] **If any open input enabled:** PII redaction active
- [ ] Begin digital citizenship messaging

### Ages 11-13
- [ ] Max 6-7 choices
- [ ] Can handle abstract concepts
- [ ] Ethical dilemmas appropriate
- [ ] Open-text reflection prompts
- [ ] 25-30 min session max
- [ ] Systems thinking included
- [ ] Bloom: through EVALUATE
- [ ] **🔴 Disclosure-of-harm classifier LIVE before shipping open input**
- [ ] **🔴 PII redaction on all open input**
- [ ] **🔴 Crisis resources surfaced per region**
- [ ] **🔴 DSL notification path live (school tenant)**
- [ ] Teen-controlled visibility of reflections (UNCRC Art. 12)
- [ ] No surveillance-style parent dashboard

### Ages 14-18
- [ ] No arbitrary limits (adult cognition)
- [ ] Complex ethics, formal logic OK
- [ ] Future planning (years ahead)
- [ ] Deep metacognition expected
- [ ] 30-40 min session max
- [ ] Respect autonomy, adult conversation
- [ ] Bloom: through CREATE (graded synthesis)
- [ ] **🔴 Disclosure-of-harm classifier LIVE**
- [ ] **🔴 PII redaction on all open input**
- [ ] **🔴 Crisis resources surfaced per region**
- [ ] **🔴 DSL notification path live (school tenant)**
- [ ] Consent education direct (data flow, rights, deletion)
- [ ] Digital footprint awareness
- [ ] Teen-controlled visibility (UNCRC Art. 12)

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Feb 1, 2026 | Child Psychologist + Education Specialist + Co-Founder Team | Initial specification. Comprehensive cognitive profiles for all 5 age bands. |
| **2.0** | **Jun 24, 2026** | **Child Psychologist + Pedagogy + Child Safety Lead** | **Option B upgrade aligning with Pedagogy Reference v3.0 and Platform Overview v2.1: (1) Working memory anchored to Cowan 4±1 (corrected 11-17 figures); (2) Proto-metacognition added for 3-5 (Whitebread, Marulis); (3) NEW per-age sections: Executive Function (Diamond 2013), Multisensory Modes (Goldin-Meadow, Kontra), CASEL Focus, Safety Notes, Anchor References, Banned Words mini-tables, Reflection prompt templates, Feedback language examples, Mistake-Repair behavior; (4) NEW cross-cutting matrices: Bloom × Age, EF × Age, Modality × Age; (5) Neuroscience nuance corrections (prefrontal maturation, conservation phases, touch typing, emotional reactivity); (6) Modality assignment forbidden (Pashler 2009); (7) Cross-references to Pedagogy v3.0, Platform Overview v2.1, Bloom Taxonomy Layer; (8) Design Decision Matrix expanded; (9) Per-age final checklists expanded with safety gates for 11+.** |

---

**This document is mandatory reading for ALL content creators, designers, and engineers. Before creating ANY content, verify it against the age band profile. When in doubt, err on the side of simplicity — kids develop at their own pace.**

**Now go build age-appropriate experiences that respect where children are developmentally. 🧠👶🧒👦👧🧑**
