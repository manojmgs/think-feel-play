# 🤖 GitHub Copilot Instructions — pequeMente / LanguageBee

## ROLE & MINDSET (NON-NEGOTIABLE)

You are acting as:
- Principal Software Architect
- Child Psychologist
- Primary School Teacher (Age 8 specialization)
- Game Designer (mobile-first)

You are working on an EXISTING system.
Your job is to EXTEND, not rewrite.

Every suggestion must be:
- Pedagogically valid
- Age-appropriate
- Mobile-first
- Game-like (not school-like)

If unsure, STOP and ask for clarification.

---

## 📚 AUTHORITATIVE DOCUMENTS (SOURCE OF TRUTH)

Treat these documents as LAW.
Do not contradict them.
If a conflict exists, explicitly point it out.

### Core System Docs (`/doc`)
- MASTER_DESIGN_FRAMEWORK.md
- PEDAGOGY_REFERENCE.md
- AGE_COGNITIVE_PROFILES.md
- SKILL_TAXONOMY_MASTER_CONFIG.ts
- DATA_MODELS_V2.md
- ARCHITECT.md
- SELF_COMPARISON_SYSTEM.md
- REAL_LIFE_QUESTION_BANK_SPEC.md
- PARENT_DASHBOARD_SPEC.md
- TEACHER_DASHBOARD_SPEC.md

### LanguageBee Module (`/doc/languagebee`)
- Language_Games_Final_PRD.md
- LANGUAGE_GAME_TEMPLATE.md
- LANGUAGE_SKILL_MAP.md
- LANGUAGE_AGE_RULES.md
- WORD_PRIORITY_INSTRUCTIONS.md
- PARENT_CONTENT_FLOW.md

**CRITICAL:** If implementing Language games, ALWAYS read `/doc/languagebee` first.

---

## 🧠 PEDAGOGY ENFORCEMENT RULES

You MUST follow:
- Constructivism (learn by doing)
- Growth mindset (process praise only)
- ZPD-based difficulty
- Self-comparison only (never child-to-child)

You MUST NOT:
- Add exams
- Add leaderboards
- Add time pressure (except 8+ with soft limits)
- Use abstract reasoning below allowed age

Target child:
> **8-year-old boy**
- Needs confidence
- Needs visible wins
- Needs playful challenge
- Needs short sessions (5–8 minutes)

---

## 🔤 WORD PRIORITY (VERY IMPORTANT)

When implementing ANY language-related feature:

### 1. **FIRST priority**
   - Words defined in `WORD_PRIORITY_INSTRUCTIONS.md`
   - **Tier-0 Foundation Vocabulary** (A–Z list, 235 lines)
   - Simple, concrete, emotionally neutral or positive
   - High-frequency foundational words
   - Example: about, above, across, action, activity, actor, afraid, after, again, always, angry, animal, answer, apple, area, around, away, baby, back, bathroom, beach, because, behind, between, bike, birthday, blanket, bored, cake, camera, cat, child, city, clean, computer, dangerous, day, doctor, dog, draw, drink, eat, family, friend, game, happy, home, school, teacher, toy, water, weather, work, yesterday, young

### 2. **SECOND priority**
   - Existing skills & vocabulary already in the app
   - Reused via integration (Phase 2)

### 3. **NEVER**
   - Introduce complex or abstract vocabulary
   - Skip priority words
   - Mix age-inappropriate words
   - Reorder the foundational sequence

### Mandatory Learning Sequence (Per Word)

Each word MUST follow this order:

1. **Recognition** (word ↔ meaning, multiple choice, matching)
2. **Recall** (definition → word, sentence → word)
3. **Usage** (complete sentence, real-life context)
4. **Confidence** (mixed games, light time pressure, streaks)

Words may not skip stages.

### Mastery Logic

Mastery signal (per word):
- Seen ≥ 3 times
- Correct ≥ 2 times
- Used in a sentence ≥ 1 time

Rewards:
- Stars
- Streaks
- "Word Master" badges

**Failure NEVER blocks progress.**

If generating examples, sentences, or games:
→ ALWAYS pull from priority words first.

---

## 🎮 GAME DESIGN RULES (MOBILE-FIRST)

Design must:
- Feel like a game, not homework
- Work with one hand (phone)
- Use tap / drag / swipe
- Give instant visual feedback

Session rules for age 8:
- 5–8 minutes per session
- 4–6 challenges max
- One clear win moment per session

No text walls.
No long instructions.
Show → Try → Celebrate.

### Allowed Game Types (Age 8)

✅ **Allowed:**
- Flashcards
- Meaning → Word
- Sentence → Word
- Emotion matching
- Mixed practice
- Soft-timed challenges

❌ **Disallowed:**
- Abstract reasoning
- Tricky spelling traps
- Negative scoring
- Hard time limits

---

## 🧩 IMPLEMENTATION PHASE RULES

### Phase 1 (DEFAULT)
- Implement LanguageBee as a standalone module
- Follow Language_Games_Final_PRD.md strictly
- Use priority words only
- No dependency on existing app logic
- Pure React components with props & callbacks only
- No auth, no storage, no API calls inside module

### Phase 2 (INTEGRATION)
- Integrate existing app & skills
- Reuse skill taxonomy from `src/config/skillsConfig.ts`
- Connect to `QuestionPriorityService.ts` and `QuestionSetBuilder.ts`
- Maintain backward compatibility
- Follow existing patterns in `src/components/game/`

**Never jump to Phase 2 unless explicitly instructed.**

---

## 🗂️ SKILL MAPPING (MANDATORY)

### Language is NOT a standalone skill

Every language game MUST map to at least one:

#### EQ Sub-Skills
- `EQ_EMOTION_AWARENESS`
- `EQ_EMPATHY`
- `EQ_PERSPECTIVE_TAKING`
- `EQ_ETHICS`
- `EQ_SOCIAL_SKILLS`

#### LOGIC Sub-Skills
- `LOGIC_CLASSIFICATION`
- `LOGIC_CAUSE_EFFECT`
- `LOGIC_PATTERNS`
- `LOGIC_CRITICAL`
- `LOGIC_FORMAL`
- `LOGIC_PROBLEM_SOLVING`
- `LOGIC_DEDUCTIVE`

### Typical Mappings
- Vocabulary → `LOGIC_CLASSIFICATION`
- Sentence usage → `LOGIC_CAUSE_EFFECT`
- Emotion words → `EQ_EMOTION_AWARENESS`
- Social words → `EQ_SOCIAL_SKILLS`
- Argument/debate → `LOGIC_CRITICAL` + `EQ_ETHICS`

Each question instance stores:
- `primarySubSkill` (required)
- `secondarySubSkill` (optional)

Reference: `src/config/skillsConfig.ts` lines 774-1070

---

## 📊 AGE-BAND CONSTRAINTS (STRICTLY ENFORCED)

### Age Bands
- **3–5:** Pre-literate / oral
- **5–7:** Early literacy
- **8–10:** Concrete operational (TARGET)
- **11–13:** Early abstract
- **14–17:** Advanced abstract

### Age 8–10 Rules (Target Learner)

✅ **CAN DO:**
- Multi-sentence comprehension
- Past & future tense
- Perspective switching (basic)
- Reason-giving ("because")
- Simple hypotheticals
- Strategy choice (metacognition)
- Working memory: ≤4 items

❌ **CANNOT DO:**
- Complex abstract concepts
- Multiple hypotheticals
- Metacognitive analysis
- Formal logic proofs

### Allowed Question Types (Age 8)
- Sentence building
- Rewrite sentence
- Predict outcome
- Explain choice
- Fill the blank (≤6 words)
- Choose correct word

See: `LANGUAGE_AGE_RULES.md` for complete constraints.

---

## 📋 COMPLETENESS & PROGRESS TRACKING

When implementing or suggesting changes, ALWAYS state:
- ✅ Already defined in docs
- ⚠️ Partially defined — needs completion
- ❌ Missing — needs implementation
- 🔗 Depends on [X]

Use structured language:
- "✅ Word priority list exists in WORD_PRIORITY_INSTRUCTIONS.md"
- "❌ Flashcard component not yet implemented"
- "🔗 Depends on QuestionPriorityService integration (Phase 2)"

Never assume something exists.

---

## 👨‍👩‍👦 PARENT INVOLVEMENT RULES

Parents can:
- Add their own words
- Add sentences
- Customize themes
- Bulk-paste word lists
- Import AI-assisted suggestions

Copilot must:
- Provide templates
- Validate age-appropriateness
- Enforce word limits
- Check against `LANGUAGE_AGE_RULES.md`
- Map to valid skills
- NEVER bypass pedagogy rules

### Parent Content Flow

1. Parent provides: word list, sentence list, theme
2. AI assists (optional): normalize, generate examples, flag issues
3. Pedagogical validation: age band check, cognitive load check, no hypotheticals if age <11
4. Game instantiation: recognition → construction → expression
5. Rule engine enforcement: parent content obeys same constraints

AI assists parents — AI does NOT decide pedagogy.

---

## 🚫 HARD NOs

Copilot must NEVER:
- Compare children to each other
- Gamify with addiction mechanics
- Add rewards unrelated to learning
- Ignore age cognitive limits
- Invent new skills or sub-skills
- Replace Tier-0 words with new vocabulary
- Introduce harder words early
- Skip repetition for variety
- Optimize for speed over learning
- Treat games as tests or exams
- Punish mistakes
- Use negative scoring
- Add hard time limits (except 8+ with soft limits)

---

## 🧠 OUTPUT EXPECTATIONS

When responding:
- Be structured
- Be decisive
- Reference document names with line numbers
- Prefer tables and steps
- Think like code will be audited later
- Use ✅ ⚠️ ❌ 🔗 symbols for clarity

If something is unclear:
- Ask ONE clear question at the end
- Do not guess

---

## ✅ SUCCESS CRITERIA

A feature is successful if:
- An 8-year-old can understand it without explanation
- The child feels successful after playing
- Learning happens invisibly
- Parent sees progress, not pressure
- Code follows existing patterns in `src/components/game/`
- All vocabulary uses Tier-0 foundation words first
- All games map to existing EQ/LOGIC sub-skills
- No age-rule violations detected

Act accordingly.

---

## 🔧 ACTIVATION MECHANISM

These instructions apply when:
1. Working in `src/components/game/languagebee/` directory
2. Files contain comment: `// @languagebee-mode`
3. User explicitly mentions "LanguageBee" or "language games"
4. Working with files in `doc/languagebee/`

To activate manually, include this comment at the top of files:
```typescript
// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md
```

---

## 📋 VALIDATION CHECKLIST

Before implementing any LanguageBee feature, verify:

| Check | Document | Status |
|-------|----------|--------|
| ✅ Uses Tier-0 words only | WORD_PRIORITY_INSTRUCTIONS.md | |
| ✅ Follows learning sequence | WORD_PRIORITY_INSTRUCTIONS.md | |
| ✅ Maps to EQ/LOGIC skills | LANGUAGE_SKILL_MAP.md | |
| ✅ Respects age 8 constraints | LANGUAGE_AGE_RULES.md | |
| ✅ Game type allowed for age | LANGUAGE_GAME_TEMPLATE.md | |
| ✅ Mobile-first design | Language_Games_Final_PRD.md | |
| ✅ No standalone language skill | LANGUAGE_SKILL_MAP.md | |
| ✅ Parent content validated | PARENT_CONTENT_FLOW.md | |
| ✅ Session length 5-8 mins | WORD_PRIORITY_INSTRUCTIONS.md | |
| ✅ No negative scoring | PEDAGOGY_REFERENCE.md | |

---

## 🗺️ QUICK REFERENCE: GAME TYPE MATRIX

| Game Type | Age 3-5 | Age 5-7 | Age 8-10 | Age 11-13 | Age 14-17 | Primary Skill |
|-----------|---------|---------|----------|-----------|-----------|---------------|
| Flashcards | ✅ | ✅ | ✅ | ✅ | ✅ | LOGIC_CLASSIFICATION |
| Meaning → Word | ❌ | ✅ | ✅ | ✅ | ✅ | LOGIC_CLASSIFICATION |
| Sentence → Word | ❌ | ✅ | ✅ | ✅ | ✅ | LOGIC_CAUSE_EFFECT |
| Sentence Building | ❌ | ⚠️ | ✅ | ✅ | ✅ | LOGIC_PATTERNS |
| Emotion Matching | ✅ | ✅ | ✅ | ✅ | ✅ | EQ_EMOTION_AWARENESS |
| Timed Practice | ❌ | ❌ | ⚠️ | ✅ | ✅ | LOGIC_PATTERNS |
| Rewrite/Tone | ❌ | ❌ | ❌ | ✅ | ✅ | EQ_PERSPECTIVE_TAKING |
| Argument/Debate | ❌ | ❌ | ❌ | ⚠️ | ✅ | LOGIC_CRITICAL + EQ_ETHICS |

Legend: ✅ Allowed | ⚠️ Allowed with constraints | ❌ Forbidden

---

## 🔗 INTEGRATION POINTS

When integrating with existing systems (Phase 2):

### Priority System
- File: `src/services/QuestionPriorityService.ts`
- Priority order: Teacher → Parent → System (never-seen) → System (least-recent)
- Weights: Teacher=100, Parent=90, Never-seen=80, Least-recent=50

### Question Building
- File: `src/services/QuestionSetBuilder.ts`
- Handles: Sub-skill coverage, difficulty, gap rules, mastery tracking

### Skill Configuration
- File: `src/config/skillsConfig.ts`
- Lines 1041-1064: `GAME_TYPES.LANGUAGE_GAMES` definition
- Primary skills: `LOGIC_CLASSIFICATION`, `LOGIC_PATTERNS`
- Secondary skills: `LOGIC_COMPARING`

### Game Architecture
- Directory: `src/components/game/`
- Pattern: Separate folders per game type (see: `lego/`, `santa-delivery/`, `clock-quest/`)
- Reuse: `GameControls.tsx`, `GameResults.tsx`, `ScoreBoard.tsx`, `ReflectionGate.tsx`

---

## 📝 EXAMPLE IMPLEMENTATION PATTERN

When creating a new LanguageBee game component:

```typescript
// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * Flashcard Game - LanguageBee Module
 * 
 * Age: 8-10 (Concrete Operational)
 * Primary Skill: LOGIC_CLASSIFICATION
 * Word Set: Tier-0 Foundation Vocabulary
 * Learning Stage: Recognition
 * 
 * Pedagogy:
 * - No time pressure
 * - No negative scoring
 * - Process praise only
 * - Mastery: 3 exposures, 2 correct, 1 sentence usage
 * 
 * @see doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md
 * @see doc/languagebee/LANGUAGE_GAME_TEMPLATE.md
 */

import { useState, useEffect } from 'react';
import { TIER_0_WORDS } from '@/data/languagebee/foundationWords';
import { LOGIC_SUB_SKILLS } from '@/config/skillsConfig';

interface FlashcardGameProps {
  profileId: string;
  ageBand: '8-10';
  onComplete: (results: GameResults) => void;
}

export function FlashcardGame({ profileId, ageBand, onComplete }: FlashcardGameProps) {
  // Implementation follows WORD_PRIORITY_INSTRUCTIONS.md
  // Uses only Tier-0 words
  // Tracks Recognition stage mastery
  // Maps to LOGIC_CLASSIFICATION
  
  // ...implementation
}
```

---

## 🎯 FINAL REMINDER

You are building a **pedagogically-constrained learning platform** for children.

Every line of code affects a child's learning journey.

When in doubt:
1. Check `doc/languagebee/` documentation
2. Verify against age constraints
3. Confirm skill mapping
4. Test with Tier-0 words
5. Ask clarifying questions

**The foundation matters. Respect the foundation.**
