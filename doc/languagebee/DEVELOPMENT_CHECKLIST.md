# ✅ LanguageBee Development Checklist

**Use this checklist when implementing LanguageBee games**

---

## Before You Start

- [ ] Read `.github/copilot-instructions-languagebee.md`
- [ ] Read `doc/languagebee/README.md`
- [ ] Review `doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md`
- [ ] Study example: `src/components/game/languagebee/FlashcardGame.example.tsx`

---

## File Setup

- [ ] Add `// @languagebee-mode` comment at top of file
- [ ] Import foundation words: `import { TIER_0_WORDS, getRandomWords } from '@/data/languagebee/foundationWords'`
- [ ] Import types: `import type { LanguageGameQuestion, QuestionResult, LanguageGameResults } from '@/types/languagebee'`
- [ ] Import skills: `import { LOGIC_SUB_SKILLS, EQ_SUB_SKILLS } from '@/config/skillsConfig'`

---

## Word Priority Compliance

- [ ] Uses ONLY Tier-0 foundation words
- [ ] No new vocabulary introduced
- [ ] Words selected via `getRandomWords()` or similar helper
- [ ] No abstract words for age <11
- [ ] No skipping word priority order

---

## Learning Stage Compliance

- [ ] Implements correct stage: Recognition | Recall | Usage | Confidence
- [ ] Stage appropriate for age band
- [ ] No skipping stages
- [ ] Mastery tracked: ≥3 seen, ≥2 correct, ≥1 sentence

---

## Skill Mapping

- [ ] Every question has `primarySubSkill`
- [ ] Maps to existing LOGIC or EQ sub-skill
- [ ] NO standalone "language skill" created
- [ ] Secondary skill optional but valid if used
- [ ] Common mappings:
  - [ ] Vocabulary → `LOGIC_CLASSIFICATION`
  - [ ] Sentence usage → `LOGIC_CAUSE_EFFECT`
  - [ ] Emotion words → `EQ_EMOTION_AWARENESS`
  - [ ] Social words → `EQ_SOCIAL_SKILLS`

---

## Age Constraints (Age 8-10)

- [ ] Working memory ≤4 items (e.g., max 3-4 answer choices)
- [ ] Session length: 5-8 minutes
- [ ] Question count: 4-6 max
- [ ] No abstract concepts (concrete only)
- [ ] No complex hypotheticals
- [ ] Simple past/present/future tense only
- [ ] Sentences ≤6 words for fill-in-blank

---

## Pedagogy Rules

- [ ] No negative scoring (show "tried" not "wrong")
- [ ] No punishment for mistakes
- [ ] Growth mindset feedback (praise effort, not traits)
- [ ] Immediate feedback (<500ms visual response)
- [ ] Process-focused explanations
- [ ] Failure NEVER blocks progress
- [ ] No leaderboards or child-to-child comparison
- [ ] No time pressure (unless age 8+ with soft limit)

---

## Game Design (Mobile-First)

- [ ] One-hand operation (tap/drag/swipe)
- [ ] Large touch targets (min 44x44px)
- [ ] High contrast colors
- [ ] Instant visual feedback
- [ ] No text walls
- [ ] Clear instructions (or none needed)
- [ ] Animations for success
- [ ] Encouragement always visible
- [ ] Progress bar visible
- [ ] Exit button accessible

---

## UI/UX Patterns

- [ ] Show → Try → Celebrate flow
- [ ] Celebration on correct (🌟 stars, sparkles, colors)
- [ ] Encouragement on incorrect ("Good try! 💪")
- [ ] Auto-advance after feedback (2-3 seconds)
- [ ] Session feels like play, not homework
- [ ] Child sees wins accumulating
- [ ] No "Game Over" messaging

---

## Component Structure

- [ ] Props include: `profileId`, `ageBand`, `onComplete`, `onExit`
- [ ] State tracks: questions, results, current index, times
- [ ] Generates questions from Tier-0 words
- [ ] Tracks time per question
- [ ] Aggregates results by skill
- [ ] Emits `LanguageGameResults` on completion

---

## Results Tracking

- [ ] Records `QuestionResult` per question
- [ ] Tracks: `wordId`, `isCorrect`, `timeSpent`, `learningStage`, `primarySubSkill`
- [ ] Aggregates skill progress: `{ correct, total }` per skill
- [ ] Lists `wordsLearned` (words moving toward mastery)
- [ ] Calculates accuracy percentage
- [ ] Records total session time

---

## Mastery Logic

- [ ] Tracks exposures per word
- [ ] Checks: seen ≥3, correct ≥2, used in sentence ≥1
- [ ] Signals mastery achievement
- [ ] Does NOT block progress if not mastered
- [ ] Celebrates mastery when achieved

---

## Content Validation

- [ ] All words from `TIER_0_WORDS` or validated parent content
- [ ] All sentences age-appropriate
- [ ] No abstract concepts below age 11
- [ ] No hypotheticals below age 8
- [ ] No negative emotions without positive resolution
- [ ] Culturally neutral or positive examples

---

## Accessibility

- [ ] Text-to-speech compatible (if implemented)
- [ ] Color contrast WCAG AA compliant
- [ ] Touch targets 44x44px minimum
- [ ] Works on phone (portrait & landscape)
- [ ] Works on tablet
- [ ] Keyboard navigation (if applicable)

---

## Testing Checklist

- [ ] Tested on mobile device (or emulator)
- [ ] Session completes in 5-8 minutes
- [ ] Child can understand without help
- [ ] Feedback feels encouraging
- [ ] No frustration triggers
- [ ] Progress visible and motivating
- [ ] Results correctly tracked
- [ ] No console errors
- [ ] TypeScript compiles without errors

---

## Documentation

- [ ] Component has JSDoc comment
- [ ] Props documented
- [ ] Learning stage documented
- [ ] Age band documented
- [ ] Primary skill documented
- [ ] Pedagogy constraints documented
- [ ] Example usage provided

---

## Integration (Phase 2 Only)

- [ ] Connects to `QuestionPriorityService` for word selection
- [ ] Loads `WordMastery` records from database
- [ ] Saves results via API
- [ ] Emits mastery signals for analytics
- [ ] Respects teacher/parent priorities
- [ ] Handles parent-provided content
- [ ] Multi-language support

---

## Final Validation

- [ ] 8-year-old can use without explanation
- [ ] Child feels successful after playing
- [ ] Learning happens invisibly
- [ ] Parent sees progress, not pressure
- [ ] Code follows existing patterns
- [ ] Uses Tier-0 words first
- [ ] Maps to existing skills
- [ ] Zero age-rule violations
- [ ] No pedagogical red flags
- [ ] Copilot instructions followed

---

## Code Review Questions

1. **Word Priority**: Are all words from Tier-0 list?
2. **Learning Stage**: Is the stage implemented correctly?
3. **Skill Mapping**: Does it map to existing EQ/LOGIC skills?
4. **Age Constraints**: Are cognitive limits respected?
5. **Pedagogy**: Is feedback growth-minded?
6. **Mobile**: Does it work one-handed on phone?
7. **Mastery**: Is mastery tracked correctly?
8. **Safety**: Is it psychologically safe for children?

---

## Red Flags (Reject if Present)

- ❌ Introduces words not in Tier-0 list
- ❌ Skips learning stages
- ❌ Creates standalone "language skill"
- ❌ Violates age cognitive limits
- ❌ Uses negative scoring
- ❌ Punishes mistakes
- ❌ Compares children to each other
- ❌ Treats as exam/test
- ❌ Hard time limits for age <8
- ❌ Abstract reasoning for age <11

---

## Success Indicators

- ✅ Child plays without asking for help
- ✅ Child smiles/laughs during session
- ✅ Child wants to play again
- ✅ Child shows confidence growth
- ✅ Parent reports positive experience
- ✅ Mastery progresses session-over-session
- ✅ No frustration or tears
- ✅ Learning objectives met invisibly

---

**The foundation matters. Respect the foundation.**

🎯 **Use this checklist for every LanguageBee implementation!**
