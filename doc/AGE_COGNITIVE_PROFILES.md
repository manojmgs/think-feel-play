# 👶🧒👦👧🧑 AGE-SPECIFIC COGNITIVE PROFILES
## Think-Feel-Play — What Children Can (and Can't) Do at Each Age

**Version:** 1.0  
**Created:** February 1, 2026  
**Status:** Active — Binding Developmental Reference  
**Authors:** Child Psychologist + Education Specialist + Co-Founder Team  
**Part of:** 18-Document Architecture (Layer 4 — Doc #11)

---

> **Purpose:** This document provides detailed cognitive, emotional, social, and motor development profiles for each age band. Every designer, content creator, and engineer MUST reference this before creating content for a specific age.

---

## 📋 TABLE OF CONTENTS

1. [Overview & Age Bands](#1-overview--age-bands)
2. [Ages 3-5: Tiny Explorers](#2-ages-3-5-tiny-explorers)
3. [Ages 5-7: Early Explorers](#3-ages-5-7-early-explorers)
4. [Ages 8-10: Young Thinkers](#4-ages-8-10-young-thinkers)
5. [Ages 11-13: Preteens](#5-ages-11-13-preteens)
6. [Ages 14-17: Teens](#6-ages-14-17-teens)
7. [Cross-Age Comparison Table](#7-cross-age-comparison-table)
8. [Design Decision Matrix](#8-design-decision-matrix)

---

# 1. OVERVIEW & AGE BANDS

## The 5 Age Bands

| Band | Age Range | Label | Piaget Stage | Key Transition |
|------|-----------|-------|-------------|----------------|
| 1 | 3-5 | Tiny Explorers | Preoperational | Language explosion, symbolic thought |
| 2 | 5-7 | Early Explorers | Preop → Concrete Op | Beginning logical thought |
| 3 | 8-10 | Young Thinkers | Concrete Operational | Logical reasoning mastery |
| 4 | 11-13 | Preteens | Concrete → Formal | Abstract thinking emerges |
| 5 | 14-17 | Teens | Formal Operational | Advanced reasoning, identity formation |

## How to Use This Document

**Before creating content for any age:**
1. Read the full profile for that age band
2. Check "CAN DO" and "CANNOT DO YET" lists
3. Verify question types against "Allowed Question Types"
4. Review "Common Design Mistakes" to avoid
5. Cross-reference with PEDAGOGY_REFERENCE.md for theory

---

# 2. AGES 3-5: TINY EXPLORERS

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

### What They CANNOT DO YET
❌ **Conservation** — Don't understand that quantity stays same if shape changes  
❌ **Reversibility** — Can't mentally reverse operations (2+3=5, but can't easily see 5-3=2)  
❌ **Abstract concepts** — "Fair," "time," "tomorrow" are hard to grasp  
❌ **Hypothetical thinking** — "What if..." questions are confusing  
❌ **Perspective-taking** — Egocentric: struggle to see from another's viewpoint  
❌ **Multi-step sequences** — Can't hold >3 steps in working memory  
❌ **Logical reasoning** — "All dogs are animals, Spot is a dog..." is too abstract  

### Working Memory & Attention
- **Working memory:** 2-3 items max
- **Attention span:** 5-10 minutes sustained
- **Easily distracted:** By movement, bright colors, sounds

### Language Development
- **Vocabulary:** 1,500-2,000 words by age 5
- **Sentence complexity:** 4-6 word sentences
- **Comprehension:** Literal — doesn't understand metaphors, sarcasm, idioms
- **TTS CRITICAL:** Text must be spoken — most cannot read fluently yet

---

## 2.2 Emotional Development

### Emotion Recognition
✅ **Basic emotions:** Happy, sad, angry, scared  
❌ **Complex emotions:** Frustrated, embarrassed, proud, jealous (hard to name)  

### Emotion Regulation
✅ **Beginning strategies:** Deep breaths (if taught), asking for help  
❌ **Impulse control:** Very limited — "I want it NOW"  
❌ **Delayed gratification:** Struggle to wait for rewards  

### Social Development
✅ **Parallel play** — Play alongside peers, not necessarily with them  
✅ **Imitation** — Copy adults and older children  
✅ **Attachment** — Strong need for parent/caregiver proximity  
❌ **True cooperation** — Sharing and turn-taking are HARD  
❌ **Empathy** — Limited perspective-taking (egocentric)  

---

## 2.3 Motor Development

### Fine Motor
✅ Can tap large buttons (min 60x60px)  
✅ Can drag objects (but not precisely)  
✅ Can draw simple shapes (circles, lines)  
❌ Cannot type  
❌ Precise pinch/zoom is difficult  

### Gross Motor
✅ Can sit still for 5-10 minutes  
✅ Can follow 1-2 step physical instructions  

---

## 2.4 Design Implications for Ages 3-5

### Allowed Question Types
✅ `image-choice` (tap the correct picture)  
✅ `drag-drop` (simple sorting: 2-3 categories max)  
✅ `yes-no` (binary choice)  
✅ `emotion-face` (tap how you feel: 😊😐😢)  
❌ `multi-step-consequence` (too complex)  
❌ `open-response` (can't type)  
❌ `case-study` (too abstract)  

### UI/UX Requirements
- **Button size:** Min 60x60px (fat fingers)
- **Max choices:** 3 options per question
- **Visuals:** Large, colorful, animated
- **Text:** Max 1-2 sentences (must be read aloud via TTS)
- **Session length:** 10-15 minutes max
- **Questions per session:** 3-4 max

### Feedback Style
- **Immediate:** Within 0.5 seconds
- **Visual + auditory:** Animation + sound + TTS
- **Positive reinforcement:** "Great job!" "You did it!" "Yay!"
- **No negative language:** Never "wrong" — say "Let's try again!"

### Content Guidelines
✅ Concrete objects (animals, toys, food)  
✅ Familiar scenarios (home, park, school)  
✅ Repetition (kids love doing the same thing)  
❌ Abstract concepts (fairness, time, future)  
❌ Hypotheticals ("What if...")  
❌ Multi-step problems (>3 steps)  

---

## 2.5 Common Design Mistakes for Ages 3-5

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| "If you had saved your money, you could buy 2 toys." (hypothetical) | "You bought 1 toy. You have 2 coins left. What can you buy now?" (concrete) |
| Show 5 choices | Show max 3 choices |
| Text without audio | TTS reads every word |
| 20-minute session | 10-minute session |
| "Why did that happen?" (too abstract) | "What happened next?" (concrete) |
| Tiny buttons (30x30px) | Large buttons (60x60px min) |

---

# 3. AGES 5-7: EARLY EXPLORERS

## 3.1 Cognitive Development

### What They CAN DO
✅ **Concrete operations emerging** — Beginning logical thought  
✅ **Conservation** — Understand quantity stays same (liquid in different glasses)  
✅ **Classification** — Sort by multiple attributes (color AND shape)  
✅ **Seriation** — Order objects by size/length  
✅ **Simple if-then** — "If it rains, we stay inside"  
✅ **Cause-effect** — Understand simple causal chains  
✅ **Basic time concepts** — Yesterday, today, tomorrow  
✅ **Counting & arithmetic** — Add/subtract to 20  
✅ **Reading emerging** — Many can read simple sentences by age 7  

### What They CANNOT DO YET
❌ **Abstract logic** — Hypotheticals still difficult  
❌ **Multiple perspectives** — Improving but still egocentric  
❌ **Complex planning** — Can't plan >4-5 steps ahead  
❌ **Formal reasoning** — No syllogisms, no formal logic  
❌ **Metacognition** — Limited awareness of own thinking  

### Working Memory & Attention
- **Working memory:** 3-4 items
- **Attention span:** 10-15 minutes sustained
- **Selective attention:** Can focus despite minor distractions

### Language Development
- **Vocabulary:** 5,000-8,000 words by age 7
- **Sentence complexity:** 6-8 word sentences
- **Reading:** Emergent to fluent by age 7
- **TTS CRITICAL:** Still need audio support — reading is effortful

---

## 3.2 Emotional Development

### Emotion Recognition
✅ **Basic + some complex emotions:** Happy, sad, angry, scared, excited, worried  
✅ **Beginning to name feelings** — "I feel frustrated"  
❌ **Subtle emotions:** Ambivalent, nostalgic, conflicted (too abstract)  

### Emotion Regulation
✅ **Improving impulse control** — Can wait 5-10 minutes  
✅ **Basic coping strategies** — Count to 10, ask for help, take deep breaths  
❌ **Consistent self-regulation** — Still need adult support  

### Social Development
✅ **Cooperative play** — Can play games with rules  
✅ **Friendships forming** — "Best friend" concept emerges  
✅ **Beginning empathy** — Can recognize others' feelings  
✅ **Turn-taking** — Improving (still need reminders)  
❌ **Conflict resolution** — Need adult mediation  
❌ **Perspective-taking** — Limited (improving from age 5)  

---

## 3.3 Motor Development

### Fine Motor
✅ Can tap buttons accurately (min 48x48px)  
✅ Can drag-and-drop with precision  
✅ Can draw recognizable shapes, letters  
✅ Can type simple words (hunt-and-peck)  
❌ Touch typing not possible yet  

---

## 3.4 Design Implications for Ages 5-7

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

### UI/UX Requirements
- **Button size:** Min 48x48px
- **Max choices:** 4 options per question
- **Text:** Max 2-3 sentences, TTS mandatory (auto-play after 3-second pause)
- **Session length:** 15-20 minutes max
- **Questions per session:** 4-5 max

### Feedback Style
- **Immediate:** Within 0.5 seconds
- **Specific:** "You saw the pattern was ABAB!"
- **Growth-oriented:** "You tried twice before you got it — that's learning!"
- **Visual + auditory:** Still important

### Content Guidelines
✅ Concrete scenarios with simple cause-effect  
✅ Familiar contexts (school, home, park, store)  
✅ Simple if-then rules ("If you water it, it grows")  
✅ Sorting, ordering, pattern tasks  
❌ Abstract ethics ("Is lying ever okay?")  
❌ Hypotheticals ("What if you were on the moon?")  
❌ Multi-variable optimization  

---

## 3.5 Common Design Mistakes for Ages 5-7

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| "What would happen if...?" (hypothetical) | "This happened. What comes next?" (concrete) |
| Text-only (no TTS) | TTS auto-plays after 3-second pause |
| 7-step sequence | Max 5 steps |
| "Reflect on your thinking process" (too meta) | "How did you know that?" [Multiple choice] |
| Abstract fairness dilemma | Concrete sharing scenario ("You have 4 cookies, your friend has 0. What do you do?") |

---

# 4. AGES 8-10: YOUNG THINKERS

## 4.1 Cognitive Development

### What They CAN DO
✅ **Concrete operational mastery** — Logical reasoning with tangible objects  
✅ **Conservation** — Fully understand quantity, volume, mass conservation  
✅ **Reversibility** — Can mentally reverse operations (8+5=13, 13-5=8)  
✅ **Classification hierarchies** — Understand nested categories (poodles → dogs → animals)  
✅ **Seriation** — Order by multiple dimensions  
✅ **Deductive reasoning** — "All A are B, X is A, so X is B"  
✅ **Inductive reasoning** — Pattern → generalization  
✅ **Multi-step planning** — Can plan 5-7 steps ahead (Tower of Hanoi)  
✅ **Time concepts** — Hours, days, weeks, months  
✅ **Basic fractions** — Understand 1/2, 1/4  
✅ **Metacognition emerging** — Can explain simple strategies  

### What They CANNOT DO YET
❌ **Abstract hypothetical reasoning** — "What if gravity didn't exist?" still hard  
❌ **Formal logic** — Syllogisms with abstract variables  
❌ **Systems thinking** — Complex feedback loops  
❌ **Advanced metacognition** — Can't analyze own cognitive biases  
❌ **Moral reasoning** — Still rule-based (right/wrong, not nuanced)  

### Working Memory & Attention
- **Working memory:** 5 items (±1)
- **Attention span:** 15-25 minutes sustained
- **Selective attention:** Good — can ignore distractions

### Language Development
- **Vocabulary:** 10,000-15,000 words
- **Reading:** Fluent (for native language)
- **Comprehension:** Can understand idioms, metaphors (with context)
- **TTS OPTIONAL:** Can read independently, but audio helps comprehension

---

## 4.2 Emotional Development

### Emotion Recognition
✅ **Complex emotions:** Frustrated, embarrassed, proud, jealous, anxious  
✅ **Emotion nuance** — Understand "kind of happy" vs "very happy"  
✅ **Multiple simultaneous emotions** — "I'm excited but also nervous"  

### Emotion Regulation
✅ **Improving impulse control** — Can delay gratification (marshmallow test)  
✅ **Coping strategies** — Diverse toolkit (breathing, distraction, reframing)  
✅ **Emotional awareness** — Recognize triggers, patterns  
❌ **Consistent regulation under stress** — Still developing  

### Social Development
✅ **Peer group importance** — Friends matter more than before  
✅ **Cooperation & competition** — Understand both  
✅ **Empathy** — Can take others' perspectives  
✅ **Conflict resolution** — Can negotiate (with guidance)  
✅ **Moral reasoning** — Rule-based ("It's wrong because it's against the rules")  
❌ **Advanced moral reasoning** — Nuance, context-dependent ethics (comes later)  

---

## 4.3 Motor Development

### Fine Motor
✅ Precise tapping, dragging, pinching  
✅ Can type (hunt-and-peck or emerging touch typing)  
✅ Can draw detailed pictures  

---

## 4.4 Design Implications for Ages 8-10

### Allowed Question Types
✅ All concrete types: `image-choice`, `drag-drop`, `scenario-choice`, `sequence-ordering`  
✅ `multi-step-consequence` (up to 3-step chains)  
✅ `strategy-game` (Tower of Hanoi, planning puzzles)  
✅ `what-would-you-do` (with concrete scenarios)  
✅ `pattern-completion` (complex patterns)  
✅ `slider-allocation` (budgeting, resource allocation)  
✅ `timeline-planning` (schedule tasks)  
❌ `ethical-dilemma` (abstract ethics still hard)  
❌ `argument-construction` (too advanced)  
❌ `formal logic` (syllogisms too abstract)  

### UI/UX Requirements
- **Button size:** Standard (44x44px min)
- **Max choices:** 5-6 options
- **Text:** Can handle 4-5 sentences
- **TTS:** Optional (tap 💬 icon to hear)
- **Session length:** 20-25 minutes max
- **Questions per session:** 5-6

### Feedback Style
- **Specific to strategy:** "You planned 3 steps ahead — that's strategic thinking!"
- **Process-focused:** "You tried a different approach the second time"
- **Metacognitive prompts:** "How did you figure that out?" [Multiple choice]
- **Growth mindset:** "Mistakes help your brain grow"

### Content Guidelines
✅ Multi-step problems (Tower of Hanoi, planning)  
✅ Real-world scenarios (budgeting, scheduling, cooking)  
✅ Deductive/inductive reasoning (with concrete examples)  
✅ Strategy games requiring planning  
✅ Basic systems thinking (cause → effect → consequence)  
❌ Abstract hypotheticals ("What if you lived in a world without...")  
❌ Formal logic with variables (p → q)  
❌ Complex moral dilemmas (trolley problem)  

---

## 4.5 Common Design Mistakes for Ages 8-10

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| "Analyze the systemic causes of poverty" (too abstract) | "Why might a family not have enough money for food?" (concrete) |
| Pure formal logic (p → q, p, therefore q) | Concrete deduction ("All birds have wings. Robins are birds. Do robins have wings?") |
| No metacognitive prompts | "How did you solve that?" [Multiple choice: trial-and-error, pattern, memory, strategy] |
| 10-step sequence | Max 7 steps |

---

# 5. AGES 11-13: PRETEENS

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
❌ **Long-term planning** — Prefrontal cortex still developing (until ~25)  
❌ **Impulse control** — Improving but not mature  

### Working Memory & Attention
- **Working memory:** 5-7 items (approaching adult capacity)
- **Attention span:** 20-30 minutes sustained
- **Can multitask** (poorly) — Better to focus on one thing

### Language Development
- **Vocabulary:** 20,000-30,000 words
- **Reading:** Adult-level fluency
- **Comprehension:** Can handle complex texts, abstract concepts
- **Writing:** Can express complex ideas in text

---

## 5.2 Emotional Development

### Emotion Recognition
✅ **Nuanced emotions:** Ambivalent, nostalgic, bittersweet, conflicted  
✅ **Emotional complexity** — Understand mixed emotions  
✅ **Perspective-taking** — Can infer others' emotions from context  

### Emotion Regulation
✅ **Improving strategies** — Reframing, perspective-shifting, planning  
✅ **Self-awareness** — Recognize patterns, triggers  
❌ **Impulse control** — Still developing (brain not fully mature)  
❌ **Emotional volatility** — Puberty = mood swings  

### Social Development
✅ **Peer influence peaks** — Friends' opinions matter most  
✅ **Identity formation** — "Who am I?" is central question  
✅ **Moral reasoning** — Moving from rule-based to principle-based  
✅ **Empathy** — Can understand complex social situations  
✅ **Conflict resolution** — Can mediate, negotiate  
✅ **Beginning romantic interest** — Crushes, relationships  

---

## 5.3 Design Implications for Ages 11-13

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
❌ `argument-construction` (full formal arguments) — emerging  

### UI/UX Requirements
- **Button size:** Standard (44x44px)
- **Max choices:** 6-7 options
- **Text:** Can handle 6-8 sentences
- **TTS:** Fully optional
- **Session length:** 25-30 minutes max
- **Questions per session:** 6-7

### Feedback Style
- **Challenge assumptions:** "Is there another way to look at this?"
- **Metacognitive:** "What patterns do you notice in your thinking?"
- **Connect to identity:** "What does this say about your values?"
- **Respect autonomy:** Less hand-holding, more exploration

### Content Guidelines
✅ Ethical dilemmas (trolley problem, lesser of evils)  
✅ Systems thinking (climate, economics, politics)  
✅ Hypotheticals ("What if AI becomes smarter than humans?")  
✅ Multiple perspectives (see issue from 3+ viewpoints)  
✅ Identity-related (values, beliefs, future goals)  
✅ Abstract concepts (justice, fairness, freedom)  
❌ Overly complex formal logic (symbolic logic)  
❌ Advanced statistics/probability (calculus-level)  

---

## 5.4 Common Design Mistakes for Ages 11-13

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| Talking down to them (treating like kids) | Respect their emerging adult thinking |
| No ethical complexity | Include moral dilemmas with no clear answer |
| Pure concrete examples | Use abstract concepts with concrete anchors |
| Ignore identity questions | Incorporate "Who am I?" "What do I believe?" |
| Short-term only | Include future planning (weeks, months ahead) |

---

# 6. AGES 14-17: TEENS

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
❌ **Fully mature impulse control** — Prefrontal cortex not complete until ~25  
❌ **Consistent long-term thinking** — Present bias still strong  
❌ **Risk assessment** — Tend to underestimate risks (sensation-seeking peaks)  
❌ **Expert-level reasoning** — No domain expertise yet (comes with experience)  

### Working Memory & Attention
- **Working memory:** 7 items (adult capacity)
- **Attention span:** 30-45 minutes sustained
- **Can multitask effectively** (within limits)

### Language Development
- **Vocabulary:** 30,000-60,000 words (adult level)
- **Reading:** Expert-level fluency
- **Comprehension:** Can handle college-level texts
- **Writing:** Can construct complex arguments

---

## 6.2 Emotional Development

### Emotion Recognition
✅ **Full emotional complexity** — All emotions understood  
✅ **Emotional intelligence** — Can regulate, empathize, navigate social complexity  
✅ **Perspective-taking** — Multiple recursive perspectives  

### Emotion Regulation
✅ **Advanced strategies** — Reframing, mindfulness, planning  
✅ **Self-awareness** — Understand own patterns, triggers, biases  
❌ **Impulse control** — Still developing (brain maturation)  
❌ **Stress management** — Academic/social pressure can overwhelm  

### Social Development
✅ **Identity consolidation** — "Who am I?" resolving (Erikson)  
✅ **Peer influence** — Still important but individuation increasing  
✅ **Romantic relationships** — Emerging intimacy  
✅ **Moral reasoning** — Principle-based, context-dependent  
✅ **Empathy** — Fully developed  
✅ **Conflict resolution** — Independent negotiation  
✅ **Leadership** — Can lead, organize, advocate  

---

## 6.3 Design Implications for Ages 14-17

### Allowed Question Types
✅ ALL question types including:  
✅ `ethical-dilemma` (complex moral reasoning)  
✅ `argument-construction` (build formal arguments)  
✅ `source-evaluation` (judge credibility)  
✅ `multi-variable` (optimize 8-10 variables)  
✅ `formal-logic` (symbolic logic, fallacies)  
✅ `case-study` (complex analysis)  
✅ `open-response` (essay-length reflection)  

### UI/UX Requirements
- **Button size:** Standard (44x44px)
- **Max choices:** 8-10 options (if needed)
- **Text:** Can handle 10+ sentences
- **TTS:** Optional (rarely needed)
- **Session length:** 30-40 minutes max
- **Questions per session:** 7-8

### Feedback Style
- **Challenge thinking:** "Is there evidence against your conclusion?"
- **Metacognitive:** "What assumptions are you making?"
- **Connect to future:** "How will this skill help you in college/career?"
- **Respect autonomy:** Peer-level conversation, not parent-child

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

---

## 6.4 Common Design Mistakes for Ages 14-17

| ❌ MISTAKE | ✅ FIX |
|-----------|--------|
| Childish visuals, language | Adult-level presentation |
| Simple moral answers | Complex ethical dilemmas with trade-offs |
| Ignore future/identity | Incorporate college/career/purpose questions |
| No metacognition | "Analyze your own reasoning process" |
| Avoid controversy | Engage with real-world issues (politics, ethics, society) |

---

# 7. CROSS-AGE COMPARISON TABLE

| Capability | Ages 3-5 | Ages 5-7 | Ages 8-10 | Ages 11-13 | Ages 14-17 |
|------------|----------|----------|-----------|------------|------------|
| **Working Memory** | 2-3 items | 3-4 items | 5 items | 5-7 items | 7 items |
| **Attention Span** | 5-10 min | 10-15 min | 15-25 min | 20-30 min | 30-45 min |
| **Max Choices** | 3 | 4 | 5-6 | 6-7 | 8-10 |
| **Max Sequence Steps** | 3 | 4-5 | 5-7 | 7-8 | 10+ |
| **Reading Level** | None | Emergent | Fluent | Adult | Expert |
| **TTS Requirement** | Mandatory | Mandatory | Optional | Optional | Optional |
| **Abstract Thinking** | No | Emerging | Limited | Yes | Yes (advanced) |
| **Hypotheticals** | No | No | Limited | Yes | Yes |
| **Metacognition** | No | Minimal | Emerging | Functional | Advanced |
| **Impulse Control** | Very low | Low | Moderate | Moderate-High | High (but developing) |
| **Moral Reasoning** | None | Rule-based | Rule-based | Principle emerging | Principle-based |
| **Button Size Min** | 60x60px | 48x48px | 44x44px | 44x44px | 44x44px |
| **Allowed Bloom Levels** | REMEMBER, UNDERSTAND | + APPLY | + ANALYZE | + EVALUATE | + CREATE |

> **Bloom Layer:** the cumulative `Allowed Bloom Levels` row above is the
> binding age-Bloom gate. Code helper: `isBloomAllowedForAge(level, ageBand)`
> from `@pequemente/shared/types/bloom`. Full spec & rationale:
> **`doc/BLOOM_TAXONOMY_LAYER.md` (P0 binding).**

---

# 8. DESIGN DECISION MATRIX

## Quick Reference: Can I Use This Feature for This Age?

| Feature | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 |
|---------|-----|-----|------|-------|-------|
| **Drag-and-drop** | ✅ (2-3 categories) | ✅ (4-5 categories) | ✅ | ✅ | ✅ |
| **If-then reasoning** | ❌ | ✅ (simple) | ✅ | ✅ | ✅ |
| **Hypotheticals** | ❌ | ❌ | ⚠️ (concrete only) | ✅ | ✅ |
| **Multi-step (5+ steps)** | ❌ | ❌ | ✅ | ✅ | ✅ |
| **Ethical dilemmas** | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Metacognitive prompts** | ❌ | ⚠️ (binary) | ✅ (multiple choice) | ✅ (open) | ✅ (deep) |
| **Text input required** | ❌ | ❌ | ⚠️ (short) | ✅ | ✅ |
| **Systems thinking** | ❌ | ❌ | ⚠️ (simple) | ✅ | ✅ |
| **Formal logic** | ❌ | ❌ | ❌ | ⚠️ (emerging) | ✅ |
| **Abstract concepts** | ❌ | ❌ | ⚠️ (limited) | ✅ | ✅ |
| **Future planning** | ❌ | ❌ | ⚠️ (days) | ✅ (weeks) | ✅ (years) |
| **Perspective-taking** | ❌ | ⚠️ (emerging) | ✅ (simple) | ✅ | ✅ (complex) |
| **Empathy tasks** | ⚠️ (basic) | ✅ (simple) | ✅ | ✅ (complex) | ✅ (nuanced) |

**Legend:**
- ✅ Yes — developmentally appropriate
- ⚠️ Limited — can do simplified version only
- ❌ No — not developmentally appropriate

---

## Final Checklist: Before Creating Content for Any Age

### Ages 3-5
- [ ] Max 3 choices
- [ ] Max 3 steps in sequence
- [ ] All text has TTS (auto-play)
- [ ] Concrete objects only (no abstracts)
- [ ] Large buttons (60x60px min)
- [ ] 10-15 min session max
- [ ] No hypotheticals, no "what if"

### Ages 5-7
- [ ] Max 4 choices
- [ ] Max 5 steps in sequence
- [ ] All text has TTS (auto-play after 3s pause)
- [ ] Concrete with simple cause-effect
- [ ] Buttons 48x48px min
- [ ] 15-20 min session max
- [ ] No abstract ethics, limited hypotheticals

### Ages 8-10
- [ ] Max 5-6 choices
- [ ] Max 7 steps in sequence
- [ ] TTS optional (tap to hear)
- [ ] Can handle multi-step problems
- [ ] Real-world scenarios
- [ ] 20-25 min session max
- [ ] Metacognitive prompts included

### Ages 11-13
- [ ] Max 6-7 choices
- [ ] Can handle abstract concepts
- [ ] Ethical dilemmas appropriate
- [ ] Open-text reflection prompts
- [ ] 25-30 min session max
- [ ] Systems thinking included

### Ages 14-17
- [ ] No arbitrary limits (adult cognition)
- [ ] Complex ethics, formal logic OK
- [ ] Future planning (years ahead)
- [ ] Deep metacognition expected
- [ ] 30-40 min session max
- [ ] Respect autonomy, adult conversation

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| **1.0** | **Feb 1, 2026** | **Child Psychologist + Education Specialist + Co-Founder Team** | **Initial specification. Comprehensive cognitive profiles for all 5 age bands (3-5, 5-7, 8-10, 11-13, 14-17) including: cognitive capabilities and limitations, emotional development, social development, motor development, working memory and attention spans, language development, design implications, allowed question types, UI/UX requirements, feedback styles, content guidelines, common mistakes to avoid, cross-age comparison table, and design decision matrix. Aligns with PEDAGOGY_REFERENCE.md (theoretical foundation) and MASTER_DESIGN_FRAMEWORK.md (age-specific design rules). Part of 18-document architecture (Layer 4 — Doc #11).** |

---

**This document is mandatory reading for ALL content creators, designers, and engineers. Before creating ANY content, verify it against the age band profile. When in doubt, err on the side of simplicity — kids develop at their own pace.**

**Now go build age-appropriate experiences that respect where children are developmentally. 🧠👶🧒👦👧🧑**
