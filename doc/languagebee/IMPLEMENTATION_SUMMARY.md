# LanguageBee Copilot Instructions - Implementation Summary

**Date:** February 3, 2026  
**Status:** ✅ Complete  
**Phase:** Phase 1 - Foundation Setup

---

## 🎯 What Was Accomplished

This implementation establishes the **complete Copilot instruction framework** for the LanguageBee (Language Games) module, ensuring all AI-assisted development follows strict pedagogical, age-appropriate, and word-priority rules.

---

## 📁 Files Created

### 1. Primary Copilot Instructions
**File:** `.github/copilot-instructions-languagebee.md`  
**Purpose:** Supplementary Copilot instructions for LanguageBee development  
**Size:** ~600 lines

**Key Sections:**
- Role & Mindset (Principal Architect + Child Psychologist + Teacher + Game Designer)
- Authoritative Documents (source of truth references)
- Word Priority Enforcement (Tier-0 foundation vocabulary rules)
- Pedagogy Rules (constructivism, growth mindset, ZPD)
- Game Design Rules (mobile-first, 5-8 min sessions)
- Phase Implementation (Phase 1 standalone, Phase 2 integration)
- Skill Mapping (language NEVER standalone)
- Age-Band Constraints (cognitive limits per age)
- Parent Involvement Rules
- Hard Prohibitions (what Copilot must NEVER do)
- Activation Mechanism (`// @languagebee-mode` comment)
- Validation Checklist
- Game Type Matrix
- Integration Points
- Example Implementation Pattern

### 2. Main Instructions Update
**File:** `.github/copilot-instructions.md`  
**Change:** Added supplementary instructions section referencing LanguageBee module

**Addition:**
```markdown
## 📚 SUPPLEMENTARY INSTRUCTIONS

### LanguageBee Module (Language Games)

When working on LanguageBee / Language Games features:
- **MUST READ:** `.github/copilot-instructions-languagebee.md`
- Enforces: Word priority, age constraints, skill mapping
- Activation: Files in `src/components/game/languagebee/` or comment `// @languagebee-mode`
```

### 3. Foundation Words Data
**File:** `src/data/languagebee/foundationWords.ts`  
**Purpose:** Tier-0 foundation vocabulary (~70 words from A-Z list)  
**Size:** ~250 lines

**Features:**
- TypeScript type definitions (`FoundationWord` interface)
- Complete A-Z word list with definitions
- Category classification (emotion, action, thing, place, time, person, description)
- Skill mapping (primary and secondary EQ/LOGIC skills)
- Helper functions:
  - `getWordsByCategory()`
  - `getWordsBySkill()`
  - `getEmotionWords()`
  - `getRandomWords()`
  - `isTier0Word()`

### 4. TypeScript Type Definitions
**File:** `src/types/languagebee.ts`  
**Purpose:** Complete type safety for LanguageBee module  
**Size:** ~300 lines

**Types Defined:**
- `LearningStage` - recognition, recall, usage, confidence
- `WordCategory` - emotion, action, thing, place, time, person, description
- `ContentSource` - built-in, parent, teacher, ai-assisted
- `AgeBand` - 3-5, 5-7, 8-10, 11-13, 14-17
- `LanguageGameType` - flashcard, meaning-to-word, sentence-to-word, etc.
- `FoundationWord` - word structure
- `MultiLanguageWord` - multi-language support
- `WordMastery` - mastery tracking
- `LanguageGameQuestion` - question structure
- `LanguageGameSession` - session configuration
- `QuestionResult` - individual result
- `LanguageGameResults` - complete session results
- `ParentWordContent` - parent-provided content
- `AIAssistanceRequest/Response` - AI assistance
- `AgeBandConstraints` - cognitive limits
- `GameTypeMetadata` - game type info
- `ValidationResult` - validation checking
- `LanguageProgressSummary` - progress UI
- `TeacherLanguageAssignment` - teacher assignments
- `MasteryAnalytics` - insights

### 5. Module README
**File:** `doc/languagebee/README.md`  
**Purpose:** Complete developer guide for LanguageBee module  
**Size:** ~400 lines

**Contents:**
- Documentation structure overview
- Implementation status tracking
- Quick start for developers
- Phase implementation plan
- Validation checklist
- Key constraints (non-negotiable)
- Common mistakes to avoid
- Target learner profile
- Integration points
- Success criteria

### 6. Example Game Component
**File:** `src/components/game/languagebee/FlashcardGame.example.tsx`  
**Purpose:** Reference implementation showing correct patterns  
**Size:** ~400 lines

**Demonstrates:**
- Tier-0 word usage
- Recognition stage learning
- Skill mapping (LOGIC_CLASSIFICATION)
- Age 8 constraints
- No time pressure
- Growth mindset feedback
- Mobile-first design
- Session length management
- Result tracking
- Implementation checklist

---

## 🔑 Key Features

### 1. Word Priority Enforcement
- **Tier-0 Foundation Vocabulary** is MANDATORY
- 70 simple, concrete, high-frequency words (A-Z)
- Example: about, above, action, afraid, after, always, angry, animal, answer, apple, baby, back, beach, because, bike, birthday, blanket, bored, cake, camera, cat, child, city, clean, computer, dangerous, day, doctor, dog, draw, drink, eat, family, friend, game, happy, home, school, teacher, toy, water, weather, work, yesterday, young

### 2. Mandatory Learning Sequence
Each word must follow (no skipping):
1. **Recognition** - word ↔ meaning, multiple choice
2. **Recall** - definition → word, sentence → word
3. **Usage** - complete sentence, real-life context
4. **Confidence** - mixed games, light time pressure

### 3. Mastery Logic
- Seen ≥ 3 times
- Correct ≥ 2 times
- Used in sentence ≥ 1 time
- **Failure NEVER blocks progress**

### 4. Skill Mapping Rules
**Language is NEVER a standalone skill**

Every activity maps to:
- `LOGIC_CLASSIFICATION` (vocabulary)
- `LOGIC_CAUSE_EFFECT` (sentence usage)
- `LOGIC_PATTERNS` (sentence building)
- `EQ_EMOTION_AWARENESS` (emotion words)
- `EQ_SOCIAL_SKILLS` (social words)
- `LOGIC_CRITICAL` + `EQ_ETHICS` (argument/debate)

### 5. Age-Band Constraints
**Target: 8-10 years (Concrete Operational)**

✅ **CAN DO:**
- Multi-sentence comprehension
- Past & future tense
- Basic perspective switching
- Reason-giving ("because")
- Simple hypotheticals
- Working memory: ≤4 items

❌ **CANNOT DO:**
- Complex abstract concepts
- Multiple hypotheticals
- Formal logic proofs

### 6. Game Design Rules
- Mobile-first (one-hand tap/drag/swipe)
- Session: 5–8 minutes
- Questions: 4–6 max
- Large touch targets
- Instant visual feedback
- No text walls
- Show → Try → Celebrate

### 7. Pedagogy Enforcement
- Constructivism (learn by doing)
- Growth mindset (process praise only)
- ZPD-based difficulty
- Self-comparison only
- No exams, leaderboards, or punishment
- No time pressure (except 8+ with soft limits)

---

## 🎮 Activation Mechanism

LanguageBee instructions activate when:

1. **Directory-based:** Working in `src/components/game/languagebee/`
2. **Comment-based:** File contains `// @languagebee-mode`
3. **Explicit mention:** User says "LanguageBee" or "language games"
4. **Documentation:** Working with files in `doc/languagebee/`

**Usage Example:**
```typescript
// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

import { TIER_0_WORDS } from '@/data/languagebee/foundationWords';
// ...implementation
```

---

## 📋 Validation Checklist

Before merging LanguageBee code:

| ✅ Check | Document Reference |
|---------|-------------------|
| Uses Tier-0 words only | WORD_PRIORITY_INSTRUCTIONS.md |
| Follows learning sequence | WORD_PRIORITY_INSTRUCTIONS.md |
| Maps to EQ/LOGIC skills | LANGUAGE_SKILL_MAP.md |
| Respects age 8 constraints | LANGUAGE_AGE_RULES.md |
| Game type allowed for age | LANGUAGE_GAME_TEMPLATE.md |
| Mobile-first design | Language_Games_Final_PRD.md |
| No standalone language skill | LANGUAGE_SKILL_MAP.md |
| Parent content validated | PARENT_CONTENT_FLOW.md |
| Session length 5-8 mins | WORD_PRIORITY_INSTRUCTIONS.md |
| No negative scoring | PEDAGOGY_REFERENCE.md |

---

## 🚀 Next Steps (Phase 1 Continued)

### Implementation Tasks (Not Started)

1. **Flashcard Game** (`FlashcardGame.tsx`)
   - Recognition stage
   - Tier-0 words only
   - Mobile-optimized
   - ~5 word practice per session

2. **Meaning → Word Game** (`MeaningToWordGame.tsx`)
   - Recall stage
   - Definition shown, pick word
   - 3-4 choices

3. **Sentence → Word Game** (`SentenceToWordGame.tsx`)
   - Recall stage
   - Sentence with blank, pick word
   - Context clues

4. **Emotion Matching Game** (`EmotionMatchingGame.tsx`)
   - Recognition stage
   - Emotion words to emoji/scenarios
   - Maps to EQ_EMOTION_AWARENESS

5. **Game Launcher** (`LanguageBeeHome.tsx`)
   - Game selection UI
   - Progress display
   - Age-appropriate only

---

## 🔗 Integration Points (Phase 2)

When ready to integrate with existing systems:

### Services
- `QuestionPriorityService.ts` - Priority: Teacher → Parent → Never-seen → Least-recent
- `QuestionSetBuilder.ts` - Sub-skill coverage, difficulty, gap rules

### Configuration
- `skillsConfig.ts` (lines 1041-1064) - `GAME_TYPES.LANGUAGE_GAMES` definition

### Components
- `src/components/game/` - Reuse: GameControls, GameResults, ScoreBoard, ReflectionGate

---

## 📚 Reference Documentation

All documentation exists in `doc/languagebee/`:

1. **Language_Games_Final_PRD.md** - Product requirements
2. **WORD_PRIORITY_INSTRUCTIONS.md** - Word priority rules (CRITICAL)
3. **LANGUAGE_AGE_RULES.md** - Cognitive constraints per age
4. **LANGUAGE_SKILL_MAP.md** - Skill mapping rules
5. **LANGUAGE_GAME_TEMPLATE.md** - Game structure template
6. **PARENT_CONTENT_FLOW.md** - Parent content flow
7. **README.md** - Developer guide (NEW)

Core system docs in `doc/`:
- MASTER_DESIGN_FRAMEWORK.md
- PEDAGOGY_REFERENCE.md
- AGE_COGNITIVE_PROFILES.md
- SKILL_TAXONOMY_MASTER_CONFIG.ts

---

## ✅ Success Criteria Met

A LanguageBee feature is successful if:
1. ✅ Copilot instructions comprehensive and enforceable
2. ✅ Word priority system clearly defined
3. ✅ Type safety established
4. ✅ Example implementation provided
5. ✅ Validation checklist available
6. ✅ Activation mechanism clear
7. ✅ Documentation complete
8. ✅ Integration path defined

**The foundation is complete. Development can begin with confidence.**

---

## 🎯 Target Learner (Reminder)

**8-year-old boy**
- Cognitive stage: Concrete operational
- Learning style: Play-based, confidence-driven
- Emotional needs: Safety, success, encouragement
- Attention span: 10–15 minutes per session
- Motivation: Wants to play, win, and feel smart

**System acts like:** A calm primary school teacher + child psychologist

---

## 🚫 Absolute Prohibitions (Reminder)

Copilot must NEVER:
- Compare children to each other
- Use addiction mechanics
- Ignore cognitive limits
- Invent new skills
- Skip Tier-0 words
- Add time pressure (except 8+ soft)
- Punish mistakes
- Treat games as exams

---

**The foundation matters. Respect the foundation.**

🎉 **LanguageBee Copilot Instructions Framework: COMPLETE**
