# LanguageBee Module Documentation

## Overview

LanguageBee is the **Language Games** module of the pequeMente learning platform, designed for children aged 3–17. It provides vocabulary learning, sentence construction, and language comprehension games that are pedagogically constrained and age-appropriate.

**Key Principle:** Language is NOT a standalone skill. All language activities map to EQ or LOGIC sub-skills from the main skill taxonomy.

---

## Documentation Structure

### Core Documents (READ FIRST)

1. **[Language_Games_Final_PRD.md](./Language_Games_Final_PRD.md)**
   - Complete product requirements
   - System architecture
   - Integration guidelines
   - Success metrics

2. **[WORD_PRIORITY_INSTRUCTIONS.md](./WORD_PRIORITY_INSTRUCTIONS.md)** ⭐ **CRITICAL**
   - Tier-0 Foundation Vocabulary (A–Z list)
   - Mandatory learning sequence
   - Mastery logic
   - Absolute prohibitions

3. **[LANGUAGE_AGE_RULES.md](./LANGUAGE_AGE_RULES.md)**
   - Cognitive constraints per age band
   - Allowed/disallowed question types
   - Working memory limits
   - Abstract thinking rules

4. **[LANGUAGE_SKILL_MAP.md](./LANGUAGE_SKILL_MAP.md)**
   - Maps language activities to EQ/LOGIC skills
   - Example mappings per game type
   - Ensures no standalone language skills

5. **[LANGUAGE_GAME_TEMPLATE.md](./LANGUAGE_GAME_TEMPLATE.md)**
   - Reusable game structure
   - Pedagogical constraints (auto-enforced)
   - Feedback rules (growth mindset)
   - Mastery tracking

6. **[PARENT_CONTENT_FLOW.md](./PARENT_CONTENT_FLOW.md)**
   - How parents add custom content
   - AI assistance rules
   - Validation requirements

---

## Implementation Status

| Component | Status | Location |
|-----------|--------|----------|
| **Copilot Instructions** | ✅ Complete | `.github/copilot-instructions-languagebee.md` |
| **Foundation Words Data** | ✅ Complete | `src/data/languagebee/foundationWords.ts` |
| **Game Components** | ❌ Not Started | `src/components/game/languagebee/` (to be created) |
| **Question Builder Integration** | ❌ Not Started | Phase 2 |
| **Priority Service Integration** | ❌ Not Started | Phase 2 |
| **Parent Content UI** | ❌ Not Started | Phase 2 |
| **Mastery Tracking** | ❌ Not Started | Phase 2 |

---

## Quick Start for Developers

### 1. Enable LanguageBee Mode

Add this comment to any file working with LanguageBee:

```typescript
// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md
```

This activates the specialized Copilot instructions from `.github/copilot-instructions-languagebee.md`.

### 2. Use Foundation Words

```typescript
import { TIER_0_WORDS, getEmotionWords, getRandomWords } from '@/data/languagebee/foundationWords';

// Get emotion words for a matching game
const emotionWords = getEmotionWords();
// Returns: afraid, angry, amazing, bored, boring, dangerous, happy

// Get 5 random words for practice
const practiceWords = getRandomWords(5);
```

### 3. Map to Skills

Every language activity MUST map to existing skills:

```typescript
import { LOGIC_SUB_SKILLS, EQ_SUB_SKILLS } from '@/config/skillsConfig';

const flashcardQuestion = {
  word: 'happy',
  definition: 'feeling good',
  primarySubSkill: EQ_SUB_SKILLS.EMOTION_AWARENESS,
  secondarySubSkill: null,
};
```

### 4. Respect Age Constraints

```typescript
// Age 8-10 constraints
const AGE_8_10_CONSTRAINTS = {
  maxWorkingMemory: 4,
  allowAbstractThinking: false, // guided only
  allowHypotheticals: true, // simple only
  maxSentenceWords: 6,
  allowedTenses: ['present', 'past', 'future'],
};
```

---

## Phase Implementation Plan

### Phase 1: Standalone Module ✅ (Current)
- [x] Documentation complete
- [x] Copilot instructions established
- [x] Foundation words data structure
- [ ] Flashcard game component
- [ ] Meaning → Word game component
- [ ] Sentence → Word game component
- [ ] Emotion matching game component

### Phase 2: System Integration (Pending)
- [ ] Connect to `QuestionPriorityService.ts`
- [ ] Connect to `QuestionSetBuilder.ts`
- [ ] Parent content UI in dashboard
- [ ] Teacher content assignment
- [ ] Mastery tracking & analytics
- [ ] Multi-language support

---

## Validation Checklist

Before merging any LanguageBee code, verify:

✅ **Word Priority**
- Uses only Tier-0 foundation words
- Follows mandatory learning sequence (Recognition → Recall → Usage → Confidence)
- No unauthorized vocabulary introduced

✅ **Skill Mapping**
- Maps to existing EQ or LOGIC sub-skills
- No standalone "language skill" created
- Primary skill always specified

✅ **Age Constraints**
- Respects cognitive limits from `LANGUAGE_AGE_RULES.md`
- Question type allowed for target age band
- Working memory limits not exceeded

✅ **Pedagogy**
- No negative scoring
- No punishment for mistakes
- Process praise only (growth mindset)
- Failure never blocks progress

✅ **Game Design**
- Mobile-first (one-hand tap/drag/swipe)
- Session length: 5–8 minutes
- 4–6 challenges max
- Feels like play, not homework

---

## Key Constraints (NON-NEGOTIABLE)

### 1. Word Priority Hierarchy
1. **Tier-0 Foundation Words** (WORD_PRIORITY_INSTRUCTIONS.md) — FIRST
2. Existing app vocabulary — SECOND
3. Parent-provided content — validated against Tier-0
4. Never introduce words outside these sources

### 2. Skill Mapping Rules
- Language is NEVER a standalone skill
- Every activity maps to: `LOGIC_CLASSIFICATION`, `LOGIC_CAUSE_EFFECT`, `LOGIC_PATTERNS`, `EQ_EMOTION_AWARENESS`, `EQ_SOCIAL_SKILLS`, etc.
- Primary skill is mandatory, secondary is optional

### 3. Age Band Enforcement
- **3–5:** Tap images, oral only, no reading required
- **5–7:** Simple sentences (≤6 words), present tense, fill blanks
- **8–10:** Multi-sentence, past/future tense, basic perspective (TARGET)
- **11–13:** Rewrite/tone, simple arguments, metacognition
- **14–17:** Debate, formal logic, complex ethics

### 4. Learning Sequence
Each word follows: **Recognition → Recall → Usage → Confidence**

No skipping allowed.

### 5. Mastery Logic
- Seen ≥ 3 times
- Correct ≥ 2 times
- Used in sentence ≥ 1 time
- Failure never blocks progress

---

## Common Mistakes to Avoid

❌ **DON'T:**
- Create "Language" as a main skill
- Skip Tier-0 words for variety
- Add abstract words for age <11
- Use hard time limits
- Punish mistakes
- Compare children to each other
- Treat games as tests

✅ **DO:**
- Use Tier-0 words first and always
- Map every activity to EQ/LOGIC skills
- Respect age cognitive limits
- Use soft time pressure (age 8+ only)
- Celebrate effort, not traits
- Use self-comparison only
- Treat games as play-based learning

---

## Target Learner Profile

**Primary Target:** 8-year-old boy

- **Cognitive Stage:** Concrete operational
- **Learning Style:** Play-based, confidence-driven
- **Emotional Needs:** Safety, success, encouragement
- **Attention Span:** 10–15 minutes per session
- **Motivation:** Wants to play, win, and feel smart

**System must act like:** A calm primary school teacher + child psychologist

---

## Integration Points

### Existing Services to Connect (Phase 2)

1. **Priority System**
   - File: `src/services/QuestionPriorityService.ts`
   - Weights: Teacher=100, Parent=90, Never-seen=80, Least-recent=50

2. **Question Building**
   - File: `src/services/QuestionSetBuilder.ts`
   - Handles: Sub-skill coverage, difficulty, gap rules

3. **Skill Configuration**
   - File: `src/config/skillsConfig.ts`
   - Lines 1041-1064: `GAME_TYPES.LANGUAGE_GAMES`

4. **Game Architecture**
   - Directory: `src/components/game/`
   - Reuse: `GameControls.tsx`, `GameResults.tsx`, `ScoreBoard.tsx`

---

## Contact & Questions

For clarification on:
- **Pedagogy rules** → See `doc/PEDAGOGY_REFERENCE.md`
- **Age constraints** → See `doc/AGE_COGNITIVE_PROFILES.md`
- **Word priority** → See `WORD_PRIORITY_INSTRUCTIONS.md`
- **Skill mapping** → See `LANGUAGE_SKILL_MAP.md`
- **Implementation** → See `.github/copilot-instructions-languagebee.md`

---

## Success Criteria

A LanguageBee feature is successful if:
1. An 8-year-old can use it without explanation
2. Child feels successful after playing
3. Learning happens invisibly
4. Parent sees progress, not pressure
5. Code follows existing patterns
6. All vocabulary uses Tier-0 words first
7. All games map to existing skills
8. Zero age-rule violations

**The foundation matters. Respect the foundation.**
