# Language Age Rules
(Enforced by Rule Engine)

## Purpose
Translate AGE_COGNITIVE_PROFILES into executable constraints
for language-based teaching and games.

This file defines WHAT IS ALLOWED per age band.
Violation = invalid content.

---

## Age Band: 3–5 (Pre-Literate / Early Oral)

### Cognitive Constraints
- Working memory: 1–2 items
- Abstract thinking: ❌ Forbidden
- Hypotheticals: ❌ Forbidden
- Metacognition: Emotion recognition only

### Language Rules
- Single words or 2–3 word phrases
- Concrete nouns, verbs, basic emotions
- No tense discussion
- No comparison beyond big/small

### Allowed Game Types
- Tap the word
- Match image to word
- Hear & repeat
- Emotion-face selection

---

## Age Band: 5–7 (Early Literacy)

### Cognitive Constraints
- Working memory: ≤3 items
- Abstract thinking: ❌ Limited
- Hypotheticals: ❌ Forbidden
- Metacognition: Know vs Guess

### Language Rules
- Simple sentences (≤6 words)
- Present tense only
- Emotion → situation mapping
- Cause–effect (single step)

### Allowed Game Types
- Fill the blank
- Sentence ordering
- Choose correct word
- Simple emotion explanation

---

## Age Band: 8–10 (Concrete Operational)

### Cognitive Constraints
- Working memory: ≤4 items
- Abstract thinking: ⚠️ Guided only
- Hypotheticals: ⚠️ Simple
- Metacognition: Strategy choice

### Language Rules
- Multi-sentence comprehension
- Past & future tense
- Perspective switching (basic)
- Reason-giving (“because”)

### Allowed Game Types
- Sentence building
- Rewrite sentence
- Predict outcome
- Explain choice

---

## Age Band: 11–13 (Early Abstract)

### Cognitive Constraints
- Working memory: ≤5 items
- Abstract thinking: ✅ Allowed
- Hypotheticals: ✅ Allowed
- Metacognition: Short reflection text

### Language Rules
- Tone, intent, perspective
- Figurative language (guided)
- Ethical viewpoints (simple)

### Allowed Game Types
- Rewrite with tone
- Perspective change
- Short argument
- Dialogue correction

---

## Age Band: 14–17 (Advanced)

### Cognitive Constraints
- Abstract thinking: ✅ Full
- Metacognition: Deep
- Ethical reasoning: Required

### Language Rules
- Argumentation
- Bias detection
- Rhetorical structure
- Cultural nuance

### Allowed Game Types
- Debate
- Ethical dilemma writing
- Text critique
- Meta-language analysis

---

## Adaptive Difficulty (ZPD Outer Loop)

### Purpose
Keep every child inside the Zone of Proximal Development (~60–80% success).
Difficulty must move in BOTH directions, never up-only.

### Two loops
- Inner loop (in-session): soften the current session on short-term wobble
  (fewer choices, easier distractors, more support-language hints).
  Does NOT change the child's CEFR level. *(planned)*
- Outer loop (cross-session): step the CEFR level UP on mastery or DOWN on
  sustained struggle. Slow and asymmetric by design.

### Level-UP (existing)
Requires, at the current level:
- `wordsToMaster` reached, AND
- last `consecutiveSessions` accuracies all ≥ `accuracyThreshold`
- next level must be allowed for the child's age band.

### Level-DOWN (gentle step-down)
- Trigger: last `LEVEL_DOWN_CONSECUTIVE_SESSIONS` (3) sessions ALL below
  `LEVEL_DOWN_ACCURACY` (40%).
- Never drops below the **A1 floor**.
- Lower levels are always age-accessible, so no age-band check is needed.
- On step-down the rolling accuracy window resets (clean run, no yo-yo).

### Shame-free contract (NON-NEGOTIABLE)
- Step-down is **silent**. Never show "you dropped a level" or any
  comparative/negative copy.
- The child simply sees easier, winnable words and rebuilds confidence.
- Age band is FIXED from the child profile — we adapt *difficulty*, never the
  child's age.

> Implementation: `shouldLevelUp` / `shouldLevelDown` in
> `types/languageBeeLanguage.ts`, applied in `recordLangSession`
> (`domain/multiLangProgressRepository.ts`). Covered by
> `__tests__/adaptiveLevel.test.ts`.

