# LanguageBee Module Architecture
**Module ID:** `languagebee`  
**Status:** Active — Production + Content Expansion  
**Last Updated:** April 2026

---

## 1. Purpose & Pedagogical Role

LanguageBee is the **Language Acquisition pillar** of the Thinking OS. It teaches vocabulary in a second (or third) language through contextual, age-appropriate flashcard and matching games.

**Core principle:** Language is acquired through repetition in context, not memorisation of lists. Every word is presented with audio (TTS), image, emoji, and sentence context.

**Target languages:** Spanish (es), French (fr), Hindi (hi) — learned through an English (en) support scaffold (or vice versa)  
**CEFR alignment:** A1 → A2 → B1 → B2 → C1

---

## 2. Sub-Skill Taxonomy (CEFR as Sub-Skills)

For question set management, each CEFR level is treated as a sub-skill:

| Sub-Skill ID | CEFR Level | Min Age | Topics |
|---|---|---|---|
| `LANG_VOCAB_A1` | A1 Beginner | 3 | colours, numbers, animals, family, greetings, body, classroom, food-basics |
| `LANG_VOCAB_A2` | A2 Elementary | 5 | routines, food-extended, feelings, school, home, weather, clothes, sports |
| `LANG_VOCAB_B1` | B1 Intermediate | 8 | travel, technology, environment, community, health, culture |
| `LANG_VOCAB_B2` | B2 Upper Intermediate | 11 | abstract-ideas, identity, society, media, relationships |
| `LANG_VOCAB_C1` | C1 Advanced | 14 | ethics, politics, literature, professional |

---

## 3. Word Architecture (LangWord)

Each word is a `LangWord` record with multi-language support:

```typescript
interface LangWord {
  id: string
  language: TargetLanguage          // what child is LEARNING (es | fr | hi)
  cefrLevel: CEFRLevel              // A1 | A2 | B1 | B2 | C1
  ageBands: string[]                // which system bands see this word
  topic: WordTopic                  // e.g. 'colours', 'animals'
  emoji?: string                    // mandatory for ages 3-7
  definition: LocalizedString       // concept meaning in en+hi+es
  translations: Partial<Record<TargetLanguage, { word: string; audioKey: string }>>
  target: MultiLangWordEntry        // the word being learned
  setId?: string                    // 'a1-set1', 'a1-set2' for multi-set expansion
}
```

**Key rules:**
- Every word has `definition` with `en + hi + es` (all required)
- `emoji` is mandatory for all A1 and A2 words served to ages 3-7
- TTS audio key (`audioKey`) required for all words — auto-play for ages 3-7

---

## 4. Question Set Architecture

### 4.1 Word-Based Sets (Different from Logic/EQ)

LanguageBee sets are **word-based** (5 words per set), not scenario-based:

```
languagebee:LANG_VOCAB_A1:3-5:0  →  "Rainbow World — Colours" (5 colour words)
languagebee:LANG_VOCAB_A1:3-5:1  →  "Animal Friends" (5 animal words)
languagebee:LANG_VOCAB_A1:3-5:2  →  "My Family" (5 family words)
languagebee:LANG_VOCAB_A1:3-5:3  →  "Counting Fun — Numbers 1-5"
languagebee:LANG_VOCAB_A1:3-5:4  →  "Hello & Goodbye"
```

### 4.2 Custom Word Sets (Parent/Teacher Feature)

Parents and teachers can provide 200-300 custom words. The system auto-generates sets:

```typescript
// Utility function in languagebee/data/sets/index.ts
generateCustomWordSets(
  wordIds: string[],       // 200 word IDs
  creatorId: string,       // parent/teacher profile ID
  source: 'parent' | 'teacher',
  ageBand: string,
  cefrLevel: string,
)
// → Generates sets of 5, source='parent', priority=2
// → Merged via SetRegistry at session start
```

**Priority:** teacher sets (priority=1) > parent sets (priority=2) > system sets (priority=0)

→ **Reference:** `doc/QUESTION_SET_ARCHITECTURE.md`, `apps/web/src/components/game/languagebee/data/sets/index.ts`

---

## 5. Age-Band Design Rules

### Ages 3-5 — CEFR A1 only
- Vocabulary: colours, animals, family, numbers, greetings
- Games: flashcard → tap-to-match (3 choices max)
- TTS auto-play mandatory
- Emoji required on all cards
- No text input
- No compare/immersion modes

### Ages 5-7 — CEFR A1 + A2
- Extended vocabulary: feelings, school, food
- 4 choices max
- TTS auto-play mandatory
- Sticker reward on set completion

### Ages 8-10 — CEFR A2 + B1
- Learning modes unlocked: `'compare'` (multiple languages side-by-side)
- Games: matching, fill-in-the-blank (single word)
- XP + level system

### Ages 11-13 — CEFR B1 + B2
- All learning modes: `'learning'`, `'compare'`, `'immersion'` (support hidden)
- Context sentences shown
- Speed challenge mode available

### Ages 14-17 — CEFR B2 + C1
- Advanced vocabulary: ethics, politics, literature, professional
- Immersion mode default
- Written reflection on word usage (optional)

---

## 6. Learning Mode Rules

| Mode | Min Age | Description |
|------|---------|-------------|
| `'learning'` | 3 | Target word prominent; support language small (always visible 3-5) |
| `'compare'` | 8 | Multiple languages side-by-side on demand |
| `'immersion'` | 8 | Support hidden; revealed only on explicit "Help" tap |

→ **Reference:** `apps/web/src/components/game/languagebee/types/languageBeeLanguage.ts`

---

## 7. CEFR Progression

### Advance (within A1, topic by topic)
All A1 sets for `3-5` band done → advance to A1 sets for `5-7` band (same words, harder game mechanics)  
All A1 done across all bands → unlock A2

### Fallback (struggling at A2 → back to A1 hard)
`AgeBandAdvisor` detects struggle → `selectWithProgression(direction: 'fallback')`  
Result: A1 `hard` difficulty (same words, timed mode or immersion)

---

## 8. Data Files Structure

```
apps/web/src/components/game/languagebee/
├── data/
│   ├── index.ts                          ← barrel exports
│   ├── words/
│   │   ├── a1/
│   │   │   ├── index.ts                  ← A1_WORDS combined
│   │   │   ├── colours.ts, animals.ts, family.ts, numbers.ts
│   │   │   ├── greetings.ts, body.ts, classroom.ts, food-basics.ts
│   │   │   └── helpers.ts                ← concept4() helper
│   │   ├── a2Words.ts
│   │   └── b1/
│   │       ├── index.ts                  ← B1_WORDS combined
│   │       └── travel.ts, technology.ts, environment.ts, community.ts, health.ts, culture.ts
│   └── sets/
│       └── index.ts                      ← QuestionSetDefinition registry + generateCustomWordSets()
├── types/
│   └── languageBeeLanguage.ts            ← LangWord, CEFRLevel, LearningMode, WordTopic
└── __tests__/
    ├── engine.test.ts
    ├── ageBand.test.ts
    ├── stateTransitions.integration.test.ts
    ├── content.compliance.test.ts
    ├── pedagogyRules.compliance.test.ts
    └── questionSetContinuity.integration.test.ts
```

---

## 9. Parent/Teacher Content Flow

```
1. Teacher/Parent creates word list (200-300 words) in Dashboard
2. System validates: LocalizedString (en+hi+es), age-appropriate CEFR level
3. generateCustomWordSets() creates sets of 5
4. Saved via ICustomSetStore.saveCustomSet()
5. At child's next session → SetRegistry.registerCustomSets()
6. Custom sets served with priority above system sets
```

→ **Reference:** `doc/languagebee/PARENT_CONTENT_FLOW.md`, `packages/shared/src/ports/ICustomSetStore.ts`

---

## 10. Compliance Checklist (Pre-Ship)

- [ ] All 6 `__tests__/` files present and green
- [ ] All `definition` fields have `en + hi + es`
- [ ] All A1+A2 words served to ages 3-7 have `emoji` field
- [ ] All words have TTS `audioKey`
- [ ] `online` context not applicable (LanguageBee is vocabulary-only)
- [ ] `QUESTION_SET_DEFINITIONS` exported from `data/sets/index.ts`
- [ ] `LANG_SUBSKILL_MIN_AGE` exported from `data/sets/index.ts`
- [ ] Custom word sets validated (≥ 5 words per set) before saving
- [ ] No banned words in feedback text

---

## 11. Key Reference Documents

| Need | Document |
|------|---------|
| Full LanguageBee spec | `doc/LANGUAGEBEE_ARCHITECTURE.md` |
| Language age rules | `doc/languagebee/LANGUAGE_AGE_RULES.md` |
| Parent content flow | `doc/languagebee/PARENT_CONTENT_FLOW.md` |
| Migration plan | `doc/languagebee/LANGUAGEBEE_MIGRATION_PLAN.md` |
| Question set system | `doc/QUESTION_SET_ARCHITECTURE.md` |
| Custom set port | `packages/shared/src/ports/ICustomSetStore.ts` |
| Module dev law | `.github/MODULE_BIBLE.md` |
| LanguageBee copilot rules | `.github/copilot-instructions-languagebee.md` |

