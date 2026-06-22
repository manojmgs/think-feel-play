# LanguageBee Module — Pedagogical & Technical Guide

> **Module:** LanguageBee | **Pillar:** LOGIC + LIFE (cross-pillar) | **Status:** ✅ Active
> **Path:** `apps/web/src/components/game/languagebee/`

---

## 1. Purpose & Pillar Mapping

LanguageBee is the **trilingual vocabulary builder** — teaching English, Hindi, and Spanish words through flashcards, pronunciation games, emotion matching, and sentence-to-word exercises. It follows the CEFR (Common European Framework of Reference) levels from A1 (beginner) to C1 (advanced).

**Pillar:** LOGIC + LIFE (cross-pillar — vocabulary is both a logical categorization skill and a life skill)  
**Game Mode:** LanguageBee  
**Icon:** 🐝

**Why it matters:**
- Vocabulary size at age 6 is the strongest predictor of reading comprehension at age 11
- Trilingual exposure builds cognitive flexibility (EXEC_FLEXIBILITY) as a side effect
- Word learning is concrete and measurable — children feel immediate progress
- Language is the vehicle for all other learning — stronger vocabulary = stronger everything

---

## 2. Sub-Skills (5 CEFR-Level Sub-Skills)

| Sub-Skill | CEFR | Min Age | Topics | Words/Set |
|-----------|------|---------|--------|-----------|
| LANG_VOCAB_A1 | A1 | 3 | 8 (colours, animals, family, body, food, numbers, shapes, clothes) | 5 |
| LANG_VOCAB_A2 | A2 | 5 | 8 (routines, feelings, school, weather, home, directions, time, hobbies) | 5 |
| LANG_VOCAB_B1 | B1 | 8 | 6 (travel, technology, environment, health, community, culture) | 5 |
| LANG_VOCAB_B2 | B2 | 11 | 5 (abstract, identity, society, relationships, academic) | 5 |
| LANG_VOCAB_C1 | C1 | 14 | 4 (ethics, politics, literature, philosophy) | 5 |

---

## 3. How LanguageBee Helps a Child

### Ages 3-5 (A1): First Words
- 4 core emotions words, animal names, family members, colours
- **Learning mode:** Flashcard + image matching, pronunciation via TTS
- **Brain impact:** Builds phonological awareness — the sound-shape of language

### Ages 5-7 (A1-A2): Everyday Words
- Daily routines, school vocabulary, basic feelings beyond happy/sad
- **Learning mode:** Meaning-to-word matching, sentence-to-word
- **Brain impact:** Vocabulary breadth expands reading comprehension capacity

### Ages 8-10 (B1): World Words
- Travel, technology, environment — vocabulary that connects to the wider world
- **Learning mode:** Contextual use, pronunciation practice
- **Brain impact:** Abstract vocabulary begins — words for things you can't point at

### Ages 11-17 (B2-C1): Power Words
- Identity, ethics, politics, philosophy — the vocabulary of argument and self-expression
- **Learning mode:** Nuanced usage, synonyms, register awareness
- **Brain impact:** The vocabulary that makes sophisticated thinking expressible

---

## 4. Question Schema

```typescript
interface WordEntry {
  id: string;                       // 'lb-a1-animals-s1-q1'
  word: LocalizedString;            // { en: 'apple', hi: 'सेब', es: 'manzana' }
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  topic: string;
  ageBand: AgeBand;
  setId: string;
  setIndex: number;
  pronunciation?: { en: string; hi: string; es: string };
  image?: string;
}
```

---

## 5. Content Coverage

- 5 CEFR levels × 4-8 topics × 6 sets × 5 words = **~930 word entries**
- Custom sets from teachers/parents expand the pool dynamically

---

## 6. Key Pedagogy Rules

1. **Pronunciation first:** Child hears the word via TTS before seeing text (ages 3-7)
2. **Image anchoring:** Every A1/A2 word should have an image association
3. **No spelling tests before age 8:** Word recognition before production
4. **Topic coherence:** All 5 words in a set belong to the same topic
5. **Three languages always:** en + hi + es in every entry — never monolingual

---

## 7. Data Architecture

```
languagebee/data/
├── sets/
│   └── index.ts
├── words/
│   ├── a1/
│   │   ├── animals.ts
│   │   ├── colours.ts
│   │   └── ...
│   ├── a2/
│   ├── b1/
│   ├── b2/
│   └── c1/
└── index.ts
```

### 7.1 Language ownership contract

- **`activeLanguage`** = the language the child is learning in the session.
- **`supportLanguage`** = the help / comfort language for definitions, prompts, and feedback.
- **App `uiLang`** = route-level shell/chrome language passed in from the app language context.

Binding rule: app-level UI changes must **never** overwrite LanguageBee's persisted `supportLanguage` or `activeLanguage`. Route wrappers may pass the current app UI language into LanguageBee, but gameplay help text must continue to prefer `supportLanguage`.

---

## 8. Pre-Ship Checklist

- [ ] 6+ word sets per CEFR level per topic
- [ ] All words have accurate en + hi + es translations
- [ ] Pronunciation guides are phonetic, not IPA
- [ ] Images provided for A1/A2 words
- [ ] All 6 test files pass
