# PequeMente — Thinking OS: Unified Product & Platform Direction

**Version:** Unified v1.0 (merge of Product Direction v2.0, Platform Overview v2.0, Platform Overview v2.1)
**Date:** 2026-06-24
**Status:** Active — Binding for All Decisions
**Owner:** Co-Founder Team + Child Psychologist + Education Specialist

> **What this document is.** A single source of truth that merges three prior documents:
> 1. *Product Direction: Thinking OS for Kids 3-17* (v2.0) — the product vision, the Ten Pillars, age-adaptive design, game families, and MVP direction.
> 2. *PequeMente — Platform Overview* (v2.0) — the original platform architecture.
> 3. *PequeMente — Platform Overview* (v2.1) — the current platform architecture, which adds cross-cutting Learning-Science Pillars, Three Platform Guarantees, the cross-cutting Learning Event Schema, Wellbeing, Safety/Consent, and the Platform Quality Checklist.
>
> **Reconciliation note.** Platform Overview v2.1 fully supersedes v2.0 (no breaking section changes — v2.1 only adds suffix sections 5b, 7b, 10b, 11b and minor expansions). This unified document therefore uses **v2.1 as the architecture base** and folds the **Product Direction** into it as the "why / what / pedagogy" layer. Where the two source families overlap (Bloom, age bands, feedback, metacognition), they are merged once and not repeated.

---

## Table of Contents

**Part I — Vision & Philosophy**
1. Executive Direction
2. What We Are Building
3. Core Product Philosophy
4. The Three Pillars
5. Final Learning Model

**Part II — Learning Science**
6. The Ten Product Pillars (detailed)
7. Learning-Science Pillars (cross-cutting, platform-wide)
8. Bloom Applied to Language and Thinking Games

**Part III — The Child**
9. Age Bands (canonical)
10. Age-Adaptive Product Design (personas)
11. The Ten Commandments & Three Platform Guarantees

**Part IV — Product Surface**
12. The Six Skill Pillars (modules)
13. Game Design Direction (game families)
14. Emotional Safety & Self-Regulation
15. Motivation, Agency & Belonging
16. Accessibility & Inclusion
17. Wellbeing & Healthy Habits
18. The Product Loop

**Part V — Platform Architecture**
19. Monorepo & Clean Architecture
20. The Session Engine
21. The Adaptive Engine
22. The Question Set System
23. The Reflection Gate
24. Cross-Cutting Learning Event Schema

**Part VI — Trust, Roles & Operations**
25. User Roles
26. Child Safety, Privacy & Consent
27. Multi-Tenant / SaaS Readiness
28. Deployment
29. i18n / Localisation

**Part VII — Delivery**
30. MVP Direction
31. Later Phases
32. Quality Checklists
33. PO / PM / Architect Notes
34. Final Direction Statement
35. References

---

# Part I — Vision & Philosophy

## 1. Executive Direction

We are not building another lesson app. We are building a **Thinking OS for kids aged 3-17**: a playful, adaptive learning system where language learning becomes the visible surface, while deeper cognitive, emotional, and self-regulation skills are trained underneath.

The product should combine:

- Language learning
- Brain training
- Memory strengthening
- Retrieval practice
- Spaced revisits
- Bloom's Taxonomy
- Executive function training
- Emotional safety and self-regulation
- Motivation, agency, and belonging
- Accessibility and learner variability
- Metacognition
- Family and friend learning loops
- Age-adaptive game design
- Playful transfer into real communication

The child should feel they are playing, exploring, creating, and solving missions. The parent/teacher should see that the child is building durable language ability, confidence, attention, flexible thinking, and independent learning habits.

---

## 2. What We Are Building

**The world's first Thinking Operating System for children.**

A platform that makes cognitive development **visible, measurable, magical, kind, inclusive, and safe** for children ages 3-17.

### For Whom

| Stakeholder | Primary Value |
|-------------|--------------|
| **Children (3-17)** | Fun games that make them "thinkers", not "users" |
| **Parents** | Visibility into invisible thinking; conversation starters; trust |
| **Teachers** | Class-level cognitive insights; IEP/SEND evidence |
| **Schools** | 21st-century skill measurement; curriculum alignment |

### Global Positioning
Multilingual from day 1. Five languages. One platform. Not an afterthought.
Singapore's structured mastery + Finland's intrinsic motivation + India's scale.

> **Market positioning rule.** Avoid "another Duolingo for kids." The offer is:
> *"A playful Thinking OS that teaches children language, memory, focus, confidence, and how to learn."*

---

## 3. Core Product Philosophy

### 3.1 The child is not "doing lessons"

The child is:

- exploring worlds
- solving puzzles
- helping characters
- creating stories
- speaking with confidence
- finding patterns
- training attention
- practising flexible thinking
- repairing mistakes safely
- learning how their brain learns

### 3.2 The product is not only language-first

```text
Language Learning + Thinking Skills + Memory Science + Executive Function + Playful Psychology
```

Language is the core use case, but the deeper product promise is:

> "Your child learns how to learn, think, remember, focus, and communicate."

---

## 4. The Three Pillars

```
┌─────────────────────────────────────────────────────────┐
│  1. MAKE THINKING VISIBLE                               │
│     Every decision leaves a trace                       │
│     Patterns emerge over time                           │
├─────────────────────────────────────────────────────────┤
│  2. MEET THE CHILD WHERE THEY ARE                       │
│     Neurological readiness, not birthday                │
│     Adaptive: forward (mastery) and backward (struggle) │
├─────────────────────────────────────────────────────────┤
│  3. NEVER SHAME, ALWAYS GROW                            │
│     No "wrong", no scores shown to child                │
│     Consequence-based feedback only                     │
│     Effort and strategy celebrated, not only outcome    │
│     Identity language: "I am a learner",                │
│       "I do not know this yet"                          │
└─────────────────────────────────────────────────────────┘
```

---

## 5. Final Learning Model

The original model was strong:

```text
Bloom + Spacing + Retrieval + Feedback + Metacognition + Playful Transfer
```

For a true child-centered Thinking OS, we upgrade it to:

```text
Bloom
+ Spacing
+ Retrieval
+ Feedback
+ Metacognition
+ Playful Transfer
+ Executive Function
+ Emotional Safety / Self-Regulation
+ Motivation / Agency / Belonging
+ Accessibility / Learner Variability
```

Short product formula:

```text
Thinking OS = Thinking Depth + Memory Science + Executive Function + Emotional Safety + Motivation + Inclusive Playful Transfer
```

This is the foundation for product, UX, architecture, and learning-event design.

---

# Part II — Learning Science

## 6. The Ten Product Pillars (detailed)

### Pillar 1: Bloom's Taxonomy — Thinking Depth

Bloom's Taxonomy is our core framework for cognitive depth. Design activities across six levels:

1. Remember
2. Understand
3. Apply
4. Analyze
5. Evaluate
6. Create

Bloom defines **how deeply** the child is thinking. Bloom alone is not enough — every Bloom activity should also include retrieval, feedback, spacing, metacognition, emotional safety, and playful transfer.

### Pillar 2: Spacing — Revisit Over Time

Forgetting is natural. Do not treat forgetting as failure; normalize revisiting as a brain-strengthening activity.

- Do not rely on one-time exposure.
- Bring important concepts back later.
- Revisit in varied contexts: games, stories, speech, family missions, creative tasks.
- Avoid one fixed interval for every child.
- Return to content after the child has forgotten some, but not all, of it.

Child-facing language: "Your brain is ready for a revisit." / "Let's power this word up again." / "You remembered it after a break!"

### Pillar 3: Retrieval — Pull From Memory

The child should actively recall from memory, not only watch, repeat, or tap obvious answers. Every game should include at least one **memory pull moment**:

- hear a word and choose the picture
- see a picture and say the word
- fill a missing word
- answer without seeing the answer first
- explain why something is correct
- use a word in a sentence or story
- recall what a character said earlier

> No activity should be purely passive. Even playful games need a small recall moment.

### Pillar 4: Feedback — Kind Correction

Feedback should be immediate, specific, and emotionally safe.

Avoid: shame language, harsh red failure screens, public comparison, punishing streak loss for young children, speed pressure for early learners.

Use: "Good catch - your brain found a tricky one." / "Almost! Let's compare the sounds." / "This word needs one more power-up." / "You remembered part of it." / "Mistakes help us know what to train."

> Feedback should correct the learning, preserve confidence, and point toward the next action.

### Pillar 5: Metacognition — Learn How to Learn

The child should learn to understand their own learning: What do I know? What is tricky? What helped me remember? What should I practise again? Did I remember this after a break? Can I use it in a real situation?

**Child-facing states:** I know it · Almost there · Tricky one · Brain boost needed · I remembered after a break · I can use it · I can explain it

**Teen-facing states:** Recognize · Recall · Apply · Explain · Create · Conversation-ready · Revision needed · B1/B2 readiness

**Parent/teacher-facing states:** Recognition strength · Recall strength · Usage strength · Pronunciation confidence · Grammar pattern awareness · Mistake patterns · Recent repairs · Concepts ready for revisit

### Pillar 6: Playful Transfer — Use Learning Beyond the Game

Learning should transfer into new forms and real communication: use the word in a sentence; speak to a character; complete a roleplay; create a mini story; explain a choice; play a family challenge; teach the word to a parent or sibling; use the phrase in a simulated real-world situation.

> A child should not only recognize language; they should be guided toward using it meaningfully.

### Pillar 7: Executive Function — The Brain-Control Layer

Children are still developing attention, working memory, impulse control, planning, and flexible thinking.

Core skills: working memory · attention control · inhibitory control · cognitive flexibility · planning · goal-setting · task persistence · reflection before action.

Game examples: "Remember the 3 magic words" · "Wait, listen, then choose" · "Switch rule: now sort by color, now by sound" · "Plan your sentence before speaking" · "Find what changed" · "Hold the clue in your mind" · "Choose the best strategy".

> The app should not only train what children know; it should train how they manage attention, memory, switching, and planning.

### Pillar 8: Emotional Safety and Self-Regulation — The Confidence Layer

Children learn better when they feel safe, supported, and capable.

- mistakes are clues, not failures
- difficulty should feel like challenge, not punishment
- repeated mistakes should trigger support, not shame
- children should be able to pause, breathe, get a hint, or try another route
- celebrate effort, strategy, and recovery

UX examples: "Take a brain breath" · "Want a hint or another try?" · "This one is tricky - let's slow down" · "Try easier mode first" · calm animations after repeated errors · non-punitive retry loops.

> Emotional safety is not optional. It is part of the learning engine.

### Pillar 9: Motivation, Agency, and Belonging — The Continue Layer

Built on Self-Determination Theory:

- **Autonomy** — meaningful choice: avatar, mission, theme, game mode, topic (animals, football, space, family, school, stories).
- **Competence** — small wins, adaptive difficulty, visible progress, "almost there" feedback, effort recognition, clear next steps.
- **Relatedness** — friendly characters, parent co-play, safe friend missions, family quiz night, teacher encouragement, sibling challenges.

> Motivation should come from choice, progress, belonging, curiosity, and meaningful play — not only streaks or rewards.

### Pillar 10: Accessibility and Learner Variability — The Inclusive Layer

There is no average child. Support multiple ways to access and express learning: visual · audio · speech · text · touch · drawing · movement · symbols · gestures · parent-assisted mode · low-stimulation mode · dyslexia-friendly typography · simplified instructions · adjustable speed · captions and audio support.

> The app should adapt to the child; the child should not be forced to adapt to one rigid learning path.

---

## 7. Learning-Science Pillars (cross-cutting, platform-wide)

Every skill module is built on top of platform-wide pillars. These apply to all modules and all age bands. A module's PRD must show how it supports the Cognitive Engine, respects the Child Development Layer, and complies with the Trust Layer.

### Cognitive Engine

| # | Pillar | Meaning |
|---|--------|---------|
| 1 | **Bloom** | Depth of thinking — Remember → Understand → Apply → Analyze → Evaluate → Create |
| 2 | **Spacing** | Revisit concepts over time; no one-shot learning |
| 3 | **Retrieval** | Child pulls from memory, not just recognizes |
| 4 | **Feedback** | Consequence-based, never shaming |
| 5 | **Metacognition** | Child understands their own learning |
| 6 | **Playful Transfer** | Use it in story, family, real life |
| 7 | **Executive Function** | Attention, working memory, inhibition, flexibility |

### Child Development Layer

| # | Pillar | Meaning |
|---|--------|---------|
| 8 | **Emotional Safety / Self-Regulation** | Mistakes are clues; regulation choices offered |
| 9 | **Motivation / Agency / Belonging** | SDT: autonomy, competence, relatedness |
| 10 | **Accessibility / Learner Variability** | Multiple modes; no average child |
| 11 | **Growth Mindset / Learner Identity** | "Yet" language; effort and strategy celebrated |
| 12 | **Scaffolding (ZPD)** | Just-right challenge; hints fade as child grows |
| 13 | **Multisensory / Embodied Learning** | Voice, gesture, draw, movement (esp. 3–9) |
| 14 | **Social-Emotional Learning / Character** | Kindness, empathy, cooperation, persistence |
| 15 | **Cultural Relevance / Identity** | Content reflects child's world + windows into others |

### Trust Layer

| # | Pillar | Meaning |
|---|--------|---------|
| 16 | **Digital Wellbeing / Healthy Habits** | Session caps, break prompts, offline missions |
| 17 | **Child Safety / Privacy / Parental Trust** | COPPA / GDPR-K / LOPDGDD compliance from day one |

→ **Reference:** `doc/PEDAGOGY_REFERENCE.md`

---

## 8. Bloom Applied to Language and Thinking Games

### 8.1 Remember
Goal: recall basic facts, sounds, words, or meanings.
Games: sound-to-picture match · memory card battle · quick word recall · treasure word hunt · flashcard creature rescue.
Check: Can the child recall the word without seeing the answer first?

### 8.2 Understand
Goal: understand meaning and relationships.
Games: match word to scene · sort objects by category · choose the correct emotion/action · explain with picture support · story meaning check.
Check: Does the child know what the word means in context?

### 8.3 Apply
Goal: use knowledge in a practical or playful situation.
Games: restaurant roleplay · classroom mission · travel scene · family conversation · help a character ask for something.
Check: Can the child use the word or phrase in a situation?

### 8.4 Analyze
Goal: notice patterns, differences, and rules.
Games: spot the pattern · compare two sentences · sound contrast challenge · grammar detective · find the odd one out.
Check: Can the child detect why two words or sentences are different?

### 8.5 Evaluate
Goal: choose the best answer and justify the choice.
Games: judge two translations · pick the best conversation response · detect the wrong sentence · choose polite vs informal expression · decide which phrase helps the character.
Check: Can the child choose the best answer and explain why?

### 8.6 Create
Goal: produce original language or thinking output.
Games: create a sentence · build a mini story · voice roleplay · comic builder · family challenge · friend mission · debate or opinion prompt for teens.
Check: Can the child create something new using learned language?

> **Age gate reminder.** The Create level is reserved for ages 14+. See Section 9 (canonical bands) and the Ten Commandments (Section 11).

---

# Part III — The Child

## 9. Age Bands (canonical)

All modules use these canonical bands. They are string literals — never enums.

| Band | Ages | Piaget Stage | Cognitive Capacity |
|------|------|--------------|--------------------|
| `'3-5'` | 3–5 | Pre-operational | Concrete, visual, max 3 choices |
| `'5-7'` | 5–7 | Early Concrete | Cause-effect, max 4 choices |
| `'8-10'` | 8–10 | Concrete Operational | Hypothesis, systems thinking |
| `'11-13'` | 11–13 | Early Formal | Deductive, multi-step logic |
| `'14-17'` | 14–17 | Formal Operational | Abstract, ethical, expert reasoning |

→ **Reference:** `doc/AGE_COGNITIVE_PROFILES.md`

---

## 10. Age-Adaptive Product Design (personas)

The platform supports kids from 3 to 17, but must not treat all ages the same. The personas below map onto the canonical bands above.

### 10.1 Ages 3-5: Tiny Explorers
**Design:** concrete visuals · audio-first · very short sessions · 2-3 choices max · no pressure · parent co-play · songs, gestures, characters, repetition · avoid heavy text · avoid competitive pressure.
**Activities:** picture match · sound match · touch the object · sing and repeat · simple story choice · imitation games.
**Executive function:** wait and listen · remember one instruction · choose between two options · follow simple sequence.
**Metacognition style:** icons and emotions · "easy"/"tricky" · happy brain animations.

### 10.2 Ages 5-7: Little Builders
**Design:** playful recall · simple patterns · short missions · visual sentence building · reward curiosity not speed only · gentle retry loops.
**Activities:** memory tiles · simple word puzzles · object sorting · character missions · pronunciation mimic games.
**Executive function:** hold 2-3 items in memory · sort by changing rule · pause before answer · follow a short plan.
**Metacognition style:** "Was this easy or tricky?" · "Do you want a brain boost?" · "Should we play this again later?"

### 10.3 Ages 7-9: Curious Thinkers
**Design:** stronger recall · early grammar patterns · mini explanations · playful correction · short creative tasks · early strategy language.
**Activities:** sentence puzzle · grammar detective · story gap fill · voice challenge · compare and choose.
**Executive function:** switch strategies · remember clues · check before submitting · plan a short sentence.
**Metacognition style:** "What helped you remember?" · "Which word tricked you?" · "Did sound, picture, or story help?"

### 10.4 Ages 9-12: Strategy Learners
**Design:** deeper Bloom levels · pattern discovery · more independent learning · creative output · family/friend challenges · mistake reflection.
**Activities:** story creation · speaking missions · grammar battles · mistake repair challenges · word-family maps · memory quests.
**Executive function:** plan a mission · manage multi-step tasks · compare strategies · track personal weak spots.
**Metacognition style:** "I know this well." · "I almost know this." · "I need a brain boost." · "I can use this in a sentence."

### 10.5 Ages 13-17: Independent Thinkers
**Design:** CEFR-aligned goals where relevant · B1/B2-style practice · self-directed revision · speaking, debate, writing, real-world usage · personalized weak-area dashboards · strategy coaching.
**Activities:** debate cards · writing missions · conversation simulation · exam-style revision · grammar repair lab · pronunciation coaching · peer/family challenge.
**Executive function:** independent planning · progress tracking · revision scheduling · strategy selection · self-evaluation.
**Metacognition style:** "I recognize this." · "I can use this." · "I can explain this." · "I can use this in conversation." · "I need revision before level practice."

---

## 11. The Ten Commandments & Three Platform Guarantees

### The Ten Commandments (Non-Negotiable)

1. **NEVER** show a score to a child during a session
2. **NEVER** use "wrong", "incorrect", "failed", "game over" in any UI string
3. **NEVER** use `isCorrect: boolean` — always `qualityRank: 0|1|2|3`
4. **NEVER** allow text input for ages < 8
5. **NEVER** show > 3 choices for ages 3-5, > 4 for ages 5-7
6. **ALWAYS** use age-banded feedback text
7. **ALWAYS** implement the Reflection Gate (3-exit, consequence language)
8. **ALWAYS** use `LocalizedString { en, hi, es }` for ALL user-facing text
9. **ALWAYS** auto-play TTS for ages 3-7
10. **ALWAYS** use `SessionEngine` — never build custom session logic

### Three Platform Guarantees

**A. WELLBEING** — Sessions respect age-appropriate length caps and surface gentle break prompts. Engagement is **never** optimized at the cost of healthy screen habits. No infinite scroll, no dark patterns, no addiction loops.

**B. SAFETY** — The platform is **COPPA**, **GDPR-K**, and **Spain LOPDGDD** aware. No behavioral ads to children. Minimal data collection (data-minimization profile per tenant). Parental consent required where applicable. Right to deletion always available.

**C. INCLUSION** — Every learning surface supports multiple input/output modes (visual, audio, touch, voice where age-appropriate) and a low-stimulation option. Accessibility is designed in from day one, never retrofitted.

→ **Reference:** `.github/MODULE_BIBLE.md`, `doc/ARCHITECT.md §3`, `packages/compliance/`

---

# Part IV — Product Surface

## 12. The Six Skill Pillars (modules)

| Pillar | Module | Status |
|--------|--------|--------|
| **Emotional Intelligence (EQ)** | Think-Feel | ✅ Active |
| **Logical & Critical Thinking** | Logic Detectives | 🟡 Content in progress |
| **Language Acquisition** | LanguageBee | ✅ Active |
| **Time Literacy** | Clock Master | ✅ Reference implementation |
| **Spanish Time** | Hora Española | 🟡 Phases 1-4 |
| **Real-Life Skills** | Time Quest + others | 🟡 Active |

> Each skill module is built on top of the platform-wide cross-cutting Learning-Science Pillars (Section 7): Bloom, Spacing, Retrieval, Feedback, Metacognition, Executive Function, Emotional Safety, Growth Mindset, Scaffolding (ZPD), Multisensory Play, SEL, Cultural Identity, Accessibility, Digital Wellbeing, and Child Safety.

---

## 13. Game Design Direction (game families)

The product should feel like a world of brain missions, not a linear school course.

### 13.1 Memory Games
Purpose: strengthen recall · revisit older learning · make forgetting safe.
Examples: memory tiles · word rescue · flashcard duel · hidden object recall · "what did you hear?" challenge.

### 13.2 Pattern Games
Purpose: develop grammar awareness · train analysis · help children discover rules · strengthen cognitive flexibility.
Examples: grammar detective · sentence machine · odd-one-out · pattern bridge · sound difference game · rule-switch sorting.

### 13.3 Story Games
Purpose: make language meaningful · support comprehension and creation · provide emotional engagement · enable playful transfer.
Examples: choose the next line · help the character speak · build a comic · rescue story objects · create your own ending.

### 13.4 Speaking Games
Purpose: improve pronunciation · build confidence · move from recognition to production.
Examples: repeat with character · say the missing word · roleplay shop/cafe/school · pronunciation treasure · voice mission.

### 13.5 Executive Function Games
Purpose: train attention, working memory, inhibition, flexibility · connect language to brain-control skills.
Examples: listen-before-tap · remember the sequence · switch the sorting rule · plan the sentence · find the changed clue · ignore the distractor.

### 13.6 Thinking Games
Purpose: train reasoning, attention, and decision-making · connect language to cognition.
Examples: classify objects · solve logic clues · compare meanings · choose best response · explain your choice.

### 13.7 Creation Games
Purpose: move beyond answers into expression · unlock Bloom's "Create" level (ages 14+).
Examples: sentence creator · comic builder · mini story maker · avatar dialogue builder · family performance challenge.

---

## 14. Emotional Safety & Self-Regulation

The product must protect the child's confidence.

### 14.1 Mistakes are not failure
Frame mistakes as: clues · brain signals · growth moments · "tricky spots" · opportunities to power up.
Avoid: shame language · red failure screens · harsh streak loss · public embarrassment · speed pressure for young children.
Use: "Good catch - your brain found a tricky one." · "Almost! Let's compare the sounds." · "This word needs one more power-up." · "You remembered part of it." · "Mistakes help us know what to train."

### 14.2 Difficulty should feel like play
Make effort feel like: adventure · challenge · curiosity · discovery · character progression · brain growth — not punishment.

### 14.3 Regulation choices
After repeated difficulty, offer supportive choices: try again · get a hint · slow mode · easier version · brain breath · switch game · ask parent/teacher for help.

> Emotional safety is part of the learning engine, not a decoration.

---

## 15. Motivation, Agency & Belonging

Gamification should motivate without creating anxiety.

**Use:** mission progress · story unlocks · avatar growth · collection through effort · cooperative goals · family challenges · celebration of strategy · streak recovery / streak freeze for older children only.

**Avoid:** shame-based leaderboards · punishment-heavy streaks · excessive rewards for only speed · comparing young children publicly · dark-pattern engagement.

> Gamification should support learning, confidence, and return usage — not addiction or pressure.

---

## 16. Accessibility & Inclusion

Provide options such as: audio-first mode · text support mode · low-stimulation mode · larger buttons · slower narration · captions · dyslexia-friendly presentation · symbol-supported instructions · parent-assisted mode · left/right hand-friendly interactions · no-time-pressure mode.

> Inclusion should be designed from the start, not added later as a patch.

---

## 17. Wellbeing & Healthy Habits

Every session is **wellbeing-aware**. Engagement is never optimized at the cost of healthy screen habits.

### Platform behaviors
- **Session length caps** per age band, configurable via `TenantConfigService`
  - Default 3–5: 10 min · 5–7: 15 min · 8–10: 20 min · 11–13: 25 min · 14–17: 30 min
- **Gentle break prompts** after threshold (no shame, no streak punishment)
- **Bedtime / quiet mode** based on local time and parental setting
- **Offline missions** for daily transfer ("Use this word with mum today")
- **No infinite scroll, no dark patterns, no addiction loops**
- **Parent dashboard** shows healthy-usage signals, not only progress

### Wellbeing flags (emitted via Section 24)
- `long_session` — child has exceeded soft cap
- `late_night` — session running in bedtime window
- `break_needed` — sustained engagement without natural pause

> A child returning **less** because they learned **better** is a success, not a failure.

→ **Reference:** `doc/AGE_COGNITIVE_PROFILES.md`

---

## 18. The Product Loop

```text
Discover -> Retrieve -> Apply -> Think Deeper -> Feedback -> Regulate -> Reflect -> Revisit -> Transfer
```

1. **Discover** — introduce new language through story, sound, image, character, or situation.
2. **Retrieve** — ask the child to recall from memory in a playful way.
3. **Apply** — use the learning in a real or simulated context.
4. **Think Deeper** — use Bloom levels: analyze, evaluate, create.
5. **Feedback** — give immediate, kind, useful feedback.
6. **Regulate** — support the child emotionally when the task becomes hard.
7. **Reflect** — help the child understand what was easy, tricky, or improved.
8. **Revisit** — bring the concept back later.
9. **Transfer** — use the knowledge in a new story, game, conversation, family challenge, or real-world scenario.

---

# Part V — Platform Architecture

## 19. Monorepo & Clean Architecture

### 19.1 Monorepo Structure

```
pequeMente/
├── apps/
│   ├── web/          ← React + Vite frontend
│   ├── api/          ← Node.js REST API
│   └── worker/       ← Background jobs
├── packages/
│   ├── pedagogy/     ← SessionEngine, AdaptiveEngine, QuestionSetSelector
│   ├── shared/       ← Ports (interfaces), DI tokens, types
│   ├── content/      ← ContentRegistry, question validation
│   ├── analytics/    ← Event collectors
│   ├── wellbeing/    ← Session timers, break prompts, daily caps, healthy-habit nudges
│   ├── safety/       ← Age gate, consent scopes, data minimization, audit hooks
│   └── config/       ← Feature flags, skill IDs, age band config
└── doc/              ← all active documentation
```

> **Future packages (deferred):** `packages/motivation/` (growth-mindset signals, autonomy/competence/relatedness helpers) and `packages/sel/` (shared SEL events and reflection prompts) — to be added when cross-module reuse justifies extraction.

### 19.2 Clean Architecture Layers

```
UI Components  →  Hooks (React state)
              →  Ports (interfaces)
              →  SessionEngine / AdaptiveEngine
              →  ContentRegistry / QuestionSetSelector
              →  Adapters (Supabase / IndexedDB)
              →  Storage
```

**Rule:** layers only depend downward. UI never touches storage directly.

### 19.3 Architecture Direction (separation of concerns)

The system should separate these concerns: game experience · learning events · Bloom tagging · memory/revisit scheduling · mistake tracking · executive function skill tagging · emotional regulation events · metacognition/reflection data · personalization · accessibility preferences · parent/teacher reporting.

> Keep the learning engine modular. Games should emit learning signals; policy engines should decide revisit, repair, parent insight, and personalization. Game UI should not hardcode learning policy.

→ **Reference:** `doc/ARCHITECT.md`, `doc/REPO_STRUCTURE_AND_CLEAN_ARCHITECTURE.md`

---

## 20. The Session Engine

Every learning session flows through the platform `SessionEngine`:

```
startSession(config)
  → AdaptiveEngine.decide()      ← what skill, what difficulty?
  → QuestionSetSelector          ← which set? which question?
  → SetAwareContentProvider      ← fetch question content
  → deliver QuestionDelivery     → UI renders

submitAnswer(submission)
  → evaluate                     ← qualityRank, efficiency
  → check reflectionGate         ← fires on qualityRank >= 2
  → update mastery               → ISetProgressStore
  → publish events               → Analytics pipeline (Section 24)

endSession()
  → SessionSummary               → parent dashboard
  → wellbeingCheck               → break / cap nudge (Section 17)
```

→ **Reference:** `doc/architecture/PLATFORM_RUNTIME_ARCHITECTURE.md`, `packages/pedagogy/src/session-engine/`

---

## 21. The Adaptive Engine

The `AdaptiveEngine` decides **what to teach next**, in priority order:

| Priority | Strategy | Trigger |
|----------|---------|---------|
| 1 | **Spacing** | Mastered skill due for review |
| 2 | **Weakness** | Struggling skill needs attention |
| 3 | **Coverage** | New skill not covered this session |
| 3.5 | **Age-Band** | Cross-band adjustment (advance or fallback) |
| 4 | **ZPD** | Continue current skill, adjust difficulty |

**Age-band movement:**
- **Advance:** all sets in band exhausted → `easy` sets from next band
- **Fallback:** failure rate ≥ 60% → `hard` sets from previous band
- UI NEVER reveals band changes to the child

> **Maturing capability — error-type-aware repair (honest status).** Today the adaptive engine reschedules *weak concepts* (it knows *that* a skill is weak). It does **not yet** classify *what kind* of error occurred. LanguageBee pioneers this in V1 via the Mistake Garden (`recall` / `meaning` / `pronunciation`), with richer error types (word-order, agreement) activating as production engines ship. The long-term Thinking-OS vision is platform-wide error-type-aware repair — see `doc/languagebee/LANGUAGE_BEE_GAME_CORE_PRD.md §10.1–10.2`.

> **Reusable pattern — Mistake-Repair Loop (cross-module).** The LanguageBee mistake model is deliberately built to be **module-agnostic** so other modules (Logic Detectives, Tower of Hanoi, Think-Feel, etc.) can adopt it where a "specific repairable error" exists. A module opts in by supplying four things; everything else is shared shape:
> 1. a module `MistakeType` set, each tagged with a `detectableFrom` engine so only deterministically-detectable types are emitted (no hollow detection);
> 2. a durable, **data-minimized** `MistakeEvent` log (offline-first: IndexedDB → SyncQueue → Cloud) — concept/skill IDs + type only, never child free text/audio;
> 3. the **anti-flood invariant** — one open event per `(item × mistakeType)`, repeats bump `failCount`, garden capped by the working-memory band;
> 4. **meaningful-only repair** — surfaced only when ≥1 open item exists, repaired in a *different format* than the one that failed, bloom earned (2 good repairs for 8+, 1 for 3–7).
>
> Reference implementation: `apps/web/src/components/game/languagebee/{types/mistakes.ts, domain/mistakeRepository.ts}` + `packages/shared/src/types/languagebee.ts` (`MistakeType`, `MISTAKE_TYPE_DETECTABLE_FROM`). **Do not** duplicate the SR mastery signal — the repair log records *what* went wrong; the adaptive engine still owns *which* item is weak.

> **Long-term vision — multi-signal adaptation.** The adaptive engine should eventually integrate signals from **Mistake-Repair**, **Executive Function progress**, **Scaffolding state** (current hint level), **Emotional Regulation events**, and **Wellbeing flags** — not only mastery and weakness. Today only mastery and weakness drive adaptation; other signals are **logged** via the cross-cutting learning event (Section 24) for future use. This avoids retrofitting analytics later.

→ **Reference:** `doc/architecture/PLATFORM_RUNTIME_ARCHITECTURE.md`, `packages/pedagogy/src/adaptive-engine/`

---

## 22. The Question Set System

Every module organises questions into **sets of exactly 5**:

```
{moduleId}:{subSkillId}:{ageBand}:{setIndex}
e.g. think-feel:EQ_EMPATHY:5-7:2
```

**Rules:**
- 5 questions per set × 5 sets per sub-skill × age-band = 25 minimum
- Sets within a sub-skill use different themes (no repetition of scenarios)
- Completed sets tracked globally — never repeated per child
- Custom sets (teacher/parent) merge alongside system sets

→ **Reference:** `doc/QUESTION_SET_ARCHITECTURE.md`

---

## 23. The Reflection Gate

Fires when a child selects a low-quality choice (`qualityRank >= 2`):

```
Step 1 VALIDATE  →  "That's one way to see it..."
Step 2 REFRAME   →  "What happened was..." (consequence)
Step 3 INVITE    →  "What if we tried..." (curiosity)

Exit options:
  retry   → immediate retry
  micro   → 60s micro-lesson + retry
  course  → targeted course redirect (skill+subSkill, never generic)
```

> **The Reflection Gate is the platform's primary SEL surface.** It models **empathy** (validate), **perspective-taking** (reframe), and **curiosity** (invite) in response to low-quality decisions. Modules may extend it with module-specific SEL prompts, but the three-step shape and consequence language are **non-negotiable**. It is also a **growth-mindset surface**: the language always implies "you can grow this", never "you got it wrong".

→ **Reference:** `doc/REFLECTION_GATE_SPECIFICATION_V1.1.md`

---

## 24. Cross-Cutting Learning Event Schema

In addition to module-specific events, the platform emits a standard `learning_event` that all modules contribute to. The schema is **forward-compatible**: modules emit only the fields they support; the platform uses null-safe consumption.

```typescript
interface LearningEvent {
  // Identity
  child_id: string;              // pseudonymous
  age_band: AgeBand;             // '3-5' | '5-7' | '8-10' | '11-13' | '14-17'
  tenant_id: string;

  // Module context
  module_id: string;
  skill_id: string;
  sub_skill_id?: string;
  set_id?: string;               // e.g. think-feel:EQ_EMPATHY:5-7:2
  question_id?: string;

  // Cognitive Engine signals
  bloom_level?: BloomLevel;
  retrieval_required?: boolean;
  feedback_type?: 'validate' | 'reframe' | 'invite' | 'praise' | 'consequence';
  quality_rank: 0 | 1 | 2 | 3;

  // Child Development signals
  multisensory_mode?: 'visual' | 'audio' | 'voice' | 'gesture' | 'draw' | 'mixed';
  scaffolding_level?: 'none' | 'hint' | 'model' | 'co-play';
  emotional_state_signal?: 'calm' | 'engaged' | 'frustrated' | 'recovered';
  regulation_action_used?: 'hint' | 'slow_mode' | 'breath' | 'switch' | 'parent_help';
  metacognition_response?: 'easy' | 'tricky' | 'brain_boost';
  growth_mindset_signal?: 'effort_recognized' | 'strategy_used' | 'yet_language';
  sel_signal?: 'kindness' | 'cooperation' | 'persistence' | 'empathy';
  cultural_tag?: string;

  // Trust Layer signals
  session_duration_ms: number;
  wellbeing_flag?: 'long_session' | 'late_night' | 'break_needed';
  consent_scope_version: string;

  // Audit
  created_at: string;            // ISO 8601
}
```

This schema makes analytics ready for executive function, SEL, wellbeing, and scaffolding **without retrofitting** later. Modules emit what they support; the platform tolerates missing fields.

> **Minimal event dimensions (product view).** At minimum every learning event should carry: `child_id`, `age_band`, `language_pair`, `activity_id`, `game_family`, `bloom_level`, `skill_tags`, `executive_function_tags`, `retrieval_required`, `feedback_type`, `emotional_state_signal`, `support_used`, `metacognition_response`, `success_state`, `retry_count`, `created_at`.

→ **Reference:** `packages/analytics/src/learningEvent.ts`

---

# Part VI — Trust, Roles & Operations

## 25. User Roles

| Role | Access |
|------|--------|
| **Child** | Game play, session progress |
| **Child (assisted)** | Parent co-play mode for ages 3-5 and selected 5-7 sessions |
| **Parent** | Child profiles, progress dashboard, custom content (LanguageBee), wellbeing controls |
| **Teacher** | Class view, student insights, custom question sets |
| **Admin** | Content management, compliance audit, consent audit logs |

→ **Reference:** `doc/ftue/README.md`, `doc/PARENT_DASHBOARD_SPEC.md`, `doc/TEACHER_DASHBOARD_SPEC.md`

---

## 26. Child Safety, Privacy & Consent

The platform is built for child-safety compliance from day one. This is **non-negotiable**.

### Compliance scope
- **COPPA** — US, under 13
- **GDPR-K** — EU children's data
- **Spain LOPDGDD** — under 14
- **UK Age Appropriate Design Code**
- **Apple and Google child-safety policies**

### Platform guarantees
- **Age gate** at first launch
- **Parental consent flow** where required (region-aware)
- **Minimal data collection** (data-minimization profile per tenant)
- **No behavioral advertising** to children
- **Safe family/friend invites**; moderated UGC where applicable
- **Child-friendly privacy explanation** (LocalizedString in en/hi/es)
- **Right to deletion** via parent dashboard
- **All consent scopes versioned and auditable** (`consent_scope_version` in every learning event)

### Consent scopes
| Scope | Purpose |
|-------|---------|
| `learning` | Core learning data (mastery, sets completed) |
| `voice` | Voice/pronunciation features (LanguageBee, TTS) |
| `sharing` | Parent dashboard visibility, teacher class view |
| `family_invite` | Multi-child family plans, sibling invites |
| `analytics` | Anonymized product analytics (opt-in, never default for kids) |

→ **Reference:** `packages/compliance/`, `doc/compliance/README.md`

---

## 27. Multi-Tenant / SaaS Readiness

The platform is designed for school and family subscription tiers:
- **Family Plan:** 1-5 child profiles, parent dashboard
- **School Tier:** Class management, teacher dashboard, bulk profiles, GDPR/COPPA compliance
- **Enterprise:** White-label, custom skill configuration, API access

All storage access is tenant-scoped via `TenantConfigService`, which also scopes:
- **Consent profile** — region (COPPA / GDPR-K / LOPDGDD), required consent scopes
- **Wellbeing defaults** — daily caps, break cadence, bedtime windows
- **Accessibility defaults** — low-stim mode, audio-first, dyslexia-friendly typography

This makes the **Trust Layer** values configurable per tenant from day one, without code changes.

→ **Reference:** `doc/ARCHITECT.md §26`

---

## 28. Deployment

| Environment | Stack | Hosting |
|-------------|-------|---------|
| Production | Vite + React + TypeScript · Vercel Serverless Functions (`api/*`) · Supabase (PostgreSQL + Auth + RLS, EU Frankfurt) | Vercel |
| Staging | Same stack, separate Supabase project | Vercel |
| Local Dev | Vite dev server + Supabase (local or shared dev project) | Local |

**Rules:** Browser uses the Supabase **anon key** only (`VITE_SUPABASE_ANON_KEY`); trusted writes go through Vercel Functions in `api/*` using the **service_role** key from `process.env` only. EU Frankfurt region only.

→ **Reference:** `doc/DEPLOY-VERCEL.md`, `doc/SUPABASE_CLIENT_AND_MIGRATIONS.md`

---

## 29. i18n / Localisation

All user-facing text uses `LocalizedString { en, hi, es }`. All three are required for compliance.

```typescript
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
// Render: tField(field, lang)   — for question/scenario data
//         tUI('key', lang)      — for static UI labels (from module i18n.ts)
```

No inline `lang === 'hi' ? '...' : '...'` branching anywhere.

> **Beyond translation, content should aim for cultural relevance.** Names, foods, festivals, music, and contexts should reflect the learner's world while opening windows into others. Cultural relevance is a **content rule**, not just a translation rule. See Section 7 (Cultural Identity, Pillar 15).

---

# Part VII — Delivery

## 30. MVP Direction

The MVP should prove that the app feels playful while still being learning-science-driven and child-development aware.

### 30.1 MVP must include
- Language selection: known language → target language
- Age band selection
- Playful onboarding
- First learning world or mission path
- Bloom-tagged activities
- Memory pull moments
- Kind feedback
- Simple mistake tracking
- Basic spaced revisit logic
- Child-friendly reflection
- Basic executive function mini-games
- Basic regulation support after repeated mistakes
- Parent dashboard summary
- At least 5-7 core game types

### 30.2 Suggested MVP game types
1. Sound-to-picture match
2. Memory card recall
3. Story gap fill
4. Sentence builder
5. Speaking mimic mission
6. Rule-switch sorting game
7. Mini creation/comic challenge

### 30.3 MVP should avoid
- too many dashboards
- over-complex gamification economy
- high-pressure streak systems
- adult-like exams for young children
- passive video-only lessons
- one generic flow for all ages
- public leaderboards for young children
- shame-based failure states

---

## 31. Later Phases

### Phase 2: Deeper Brain Trainer
attention games · working memory challenges · inhibitory control games · cognitive flexibility challenges · pattern recognition maps · personalized brain profile · stronger mistake-repair flows.

### Phase 3: Social and Family Learning
invite family · family quiz night · parent-child co-play · sibling challenges · safe friend missions · cooperative missions instead of only competition.

### Phase 4: Advanced Teen Learning
CEFR-level paths · B1/B2 preparation · writing feedback · conversation simulation · debate mode · exam/revision mode · personal strategy coach.

### Phase 5: Creator and Teacher Tools
teacher classroom mode · custom vocabulary packs · curriculum mapping · assignment builder · school dashboard · classroom differentiation tools.

---

## 32. Quality Checklists

### 32.1 Product Quality Checklist (per activity)

**Learning Depth** — What Bloom level? Does it move beyond recognition into usage? Does it support transfer into real communication?
**Memory Science** — Does the child retrieve from memory? Is the concept revisited later? Does feedback help repair the mistake?
**Executive Function** — Does it train attention, working memory, inhibition, planning, or flexibility? Is cognitive load age-appropriate? Does it avoid overwhelming younger children?
**Emotional Safety** — Is feedback kind? Does it protect confidence? Is there support after repeated difficulty? Does it avoid shame or pressure?
**Metacognition** — Does the child understand what was easy or tricky? Does the app help the child notice progress? Does the child learn a strategy, not only an answer?
**Motivation** — Does the child have meaningful choice? Does the child feel capable? Does the child feel connected to characters, parents, teachers, or friends?
**Accessibility** — Can the activity be done through more than one mode (audio, visual, text, speech, touch)? Is there a low-pressure or assisted option? Does it account for learner variability?
**Product Feel** — Does it feel like a game, not a worksheet? Does it make effort feel playful? Does it help the child learn how to learn?

### 32.2 Platform Quality Checklist (per module / feature)

Every new module / feature should be checked against this list. Modules that cannot satisfy a pillar must **declare it explicitly** in their PRD.

**Cognitive Engine**
- [ ] **Bloom** — Which level(s) does this support?
- [ ] **Spacing** — Are there spaced revisit hooks?
- [ ] **Retrieval** — Are there memory-pull moments (not just recognition)?
- [ ] **Feedback** — Consequence-based, never shaming?
- [ ] **Metacognition** — Does the child see/feel their own progress?
- [ ] **Playful Transfer** — Can the child use this in story, family, or real life?
- [ ] **Executive Function** — Is the cognitive load age-appropriate?

**Child Development Layer**
- [ ] **Emotional Safety** — Are regulation options offered after repeated difficulty?
- [ ] **Motivation** — Does the child have meaningful choice (autonomy)?
- [ ] **Accessibility** — Multiple modes? Low-stimulation option?
- [ ] **Growth Mindset** — Effort and strategy celebrated? "Yet" language?
- [ ] **Scaffolding (ZPD)** — Just-above-current-ability? Hints fade?
- [ ] **Multisensory** — Voice, gesture, draw, movement (esp. 3–9)?
- [ ] **SEL** — Kindness, cooperation, persistence surfaced?
- [ ] **Cultural Relevance** — Does content reflect diverse cultures?

**Trust Layer**
- [ ] **Digital Wellbeing** — Session cap respected? Break prompts? No dark patterns?
- [ ] **Safety & Consent** — Age-gated? Consent scope versioned? Data minimized?

**Platform Compliance**
- [ ] **Ten Commandments** — All ten respected?
- [ ] **Three Platform Guarantees** — Wellbeing, Safety, Inclusion all satisfied?
- [ ] **LocalizedString** — All user-facing text in en/hi/es?
- [ ] **SessionEngine** — No custom session logic?
- [ ] **Learning Event Schema** — Emitting cross-cutting `learning_event` (Section 24)?

**Product Feel**
- [ ] Does it feel like a **game**, not a worksheet?
- [ ] Does it help the child **learn how to learn**?
- [ ] Would a **parent trust** this with their child?
- [ ] Would a **teacher** find this pedagogically defensible?

---

## 33. PO / PM / Architect Notes

### Product Owner perspective
The product must prioritize child value over feature quantity. Each MVP feature should prove that children can learn language through play while developing better memory, attention, confidence, and thinking habits. The PO should reject features that increase engagement but harm emotional safety or learning quality.

### Product Manager perspective
Avoid "another Duolingo for kids." The offer: *"A playful Thinking OS that teaches children language, memory, focus, confidence, and how to learn."*
Key success metrics: child engagement · return usage · recall improvement · parent trust · mistake recovery · completed creative outputs · confidence signals · reduced repeated frustration · usage of self-regulation choices · successful transfer into speaking/story tasks.

### Architect perspective
The platform should be modular and extensible. Game UI should not hardcode learning policy. Learning events should feed separate policy modules for revisit, mistake repair, executive function progress, personalization, and parent/teacher insights. This keeps the system clean, testable, and scalable.

---

## 34. Final Direction Statement

We are building a **Thinking OS for kids 3-17** where language learning is delivered through playful missions, adaptive games, memory science, Bloom's Taxonomy, executive function training, inclusive design, and emotionally safe feedback.

The product should help children:
- remember better
- think deeper
- focus longer
- manage mistakes safely
- regulate frustration
- speak with confidence
- understand how their brain learns
- create and communicate in another language

The final direction is:

```text
Playful Language Learning
+ Brain Training
+ Bloom
+ Spacing
+ Retrieval
+ Feedback
+ Metacognition
+ Executive Function
+ Emotional Safety
+ Motivation / Agency
+ Accessibility
+ Playful Transfer
```

This is how we create a product that feels fun for children, trustworthy for parents, meaningful for teachers, and differentiated in the market.

---

## 35. References

### Learning Science
- Carpenter, S. K., Pan, S. C., & Butler, A. C. (2022). The science of effective learning with spacing and retrieval practice. *Nature Reviews Psychology*, 1(9), 496–511. https://doi.org/10.1038/s44159-022-00089-1
- Washington University Research Profile: The science of effective learning with spacing and retrieval practice. https://profiles.wustl.edu/en/publications/the-science-of-effective-learning-with-spacing-and-retrieval-prac/
- Iowa State University Research News: Forgetting is natural, but learning how to learn can slow it down. https://research.iastate.edu/2022/10/19/forgetting-is-natural-but-iowa-state-psychology-professor-says-learning-how-to-learn-can-slow-it-down/
- Harvard Center on the Developing Child. *Enhancing and Practicing Executive Function Skills with Children from Infancy to Adolescence.* https://developingchild.harvard.edu/
- NAEYC. *Self-Regulation and Executive Function: Responsive and Informed Practices for Early Childhood* (Summer 2024). https://www.naeyc.org/resources/pubs/yc/summer2024/self-regulation-and-executive-function
- CAST. *Universal Design for Learning Guidelines 3.0.* https://udlguidelines.cast.org/
- Niemiec, C. P., & Ryan, R. M. (2009). Autonomy, competence, and relatedness in the classroom: Applying self-determination theory to educational practice. *Theory and Research in Education*, 7(2), 133–144.
- Vygotsky, L. S. (1978). *Mind in Society: The Development of Higher Psychological Processes* (Zone of Proximal Development).
- Dweck, C. S. (2006). *Mindset: The New Psychology of Success* (Growth Mindset).
- CASEL. *Core SEL Competencies.* https://casel.org/

### Compliance
- COPPA (US Children's Online Privacy Protection Rule). https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa
- UK ICO. *Age Appropriate Design Code.* https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/
- EU GDPR-K and Spain LOPDGDD (Children's data protection, age 14 in Spain).
