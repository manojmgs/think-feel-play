# ExamPro – Language Games PRD
## Reusable Language Game Template (Ages 3–17)

> **Note:** The canonical LanguageBee product spec is now
> [`LANGUAGE_BEE_GAME_CORE_PRD.md`](./LANGUAGE_BEE_GAME_CORE_PRD.md)
> (game-core experience, Learn → Remember → Express → Evolve, custom content,
> reflection, reporting). This document is retained for its skill/sub-skill
> taxonomy and age-band reference only.

---

## 1. Executive Summary

### Goal
Create a **pluggable, reusable Language Game system** (starting with Words & Spelling Practice) for children aged **3–17**, fully aligned with the platform’s **Skill / Sub‑Skill taxonomy**, **age‑band cognitive rules**, and **rule engine**.

The system must:
- Work across multiple age bands with strict cognitive limits
- Map every activity to EQ and/or LOGIC sub‑skills
- Allow parents to bring their own words
- Optionally use AI to help parents generate or normalize content
- Remain **storage- and auth-agnostic**
- Be reusable for future language games (reading, grammar, comprehension, debate)

---

## 2. Non‑Negotiable Authorities

All implementation must comply with:

- PEDAGOGY_REFERENCE.md
- AGE_COGNITIVE_PROFILES.md
- LANGUAGE_AGE_RULES.md
- SKILL_TAXONOMY.md
- LANGUAGE_SKILL_MAP.md

Violation of these rules blocks content publication.

---

## 3. Skill & Sub‑Skill Mapping

Language is **not** a standalone skill.

Every language game MUST map to at least one:

### EQ Sub‑Skills (examples)
- EQ_EMOTION_AWARENESS
- EQ_EMPATHY
- EQ_PERSPECTIVE_TAKING
- EQ_ETHICS

### LOGIC Sub‑Skills (examples)
- LOGIC_CLASSIFICATION
- LOGIC_CAUSE_EFFECT
- LOGIC_PATTERNS
- LOGIC_CRITICAL
- LOGIC_FORMAL

Each question instance stores:
- primarySubSkill
- secondarySubSkill (optional)

---

## 4. Age‑Band Difficulty Logic

### Age Bands
- 3–5: Pre‑literate / oral
- 5–7: Early literacy
- 8–10: Concrete operational
- 11–13: Early abstract
- 14–17: Advanced abstract

### Enforcement
- Game mode availability is age‑gated
- Question complexity is auto‑validated
- Parent and AI content must pass validation

See: LANGUAGE_AGE_RULES.md

### Adaptive Difficulty (bidirectional)
Difficulty adapts in BOTH directions to keep the child in the ZPD (~60–80%):
- **Up:** mastery (`wordsToMaster` + sustained accuracy ≥ threshold) → next CEFR
  level, capped by the age band ceiling.
- **Down:** sustained struggle (3 consecutive sessions < 40%) → gentle step-down
  one CEFR level, floored at A1, applied **silently** (shame-free).
- Age band is fixed from the profile; only *difficulty/CEFR level* adapts.

See: LANGUAGE_AGE_RULES.md → "Adaptive Difficulty (ZPD Outer Loop)".

---

## 5. Language Game Template (Reusable)

All language games follow this template:

### Required Inputs
- languageCode
- ageBand
- targetSkills[]
- wordData[]

### Required Outputs
- questionSet[]
- masterySignals
- sessionStats

### Game Engine Responsibilities
- Respect age rules
- Ensure sub‑skill coverage
- Prevent cognitive overload
- Emit mastery signals

---

## 6. Words & Spelling Practice (Initial Game)

### Supported Practice Modes
Age‑filtered automatically.

- Flashcards
- Definition → Word
- Sentence → Word
- Mixed Mode
- Timed Practice (8+ only)
- Argument / Tone Rewrite (11+ only)

---

## 7. Data Model (Multi‑Language Ready)

### Core Word Entry
- id
- term
- languageCode
- definition (simple)
- exampleSentence
- partOfSpeech? 
- difficulty? (easy | medium | hard)
- tags?
- source (built‑in | parent | ai)

### Flattened UI Model
- id
- term
- definition
- exampleSentence
- difficulty
- tags
- source

No persistence logic allowed inside the module.

---

## 8. Parent‑Provided Content

Parents may:
- Add words manually
- Edit definitions and sentences
- Bulk‑paste word lists
- Import AI‑assisted suggestions

### Validation Rules
- Must pass LANGUAGE_AGE_RULES
- Must map to valid skills
- Treated equal to system content for mastery tracking

---

## 9. AI‑Assisted Parent Support

AI may:
- Generate example sentences
- Normalize difficulty
- Suggest age‑appropriate wording
- Translate (pending admin approval)

AI may NOT:
- Override age rules
- Invent new skills
- Bypass rule engine

---

## 10. Rule Engine Integration

Each session:
- Tracks sub‑skill coverage
- Tracks correctness
- Tracks least‑recent / never‑seen logic
- Emits mastery signals per sub‑skill

Priority Order:
1. Teacher content
2. Parent content
3. System never‑seen
4. System least‑recent

---

## 11. UI / UX Principles

- Child vs Parent areas clearly separated
- Large fonts, high contrast
- Minimal text for younger ages
- Progressive complexity for older ages
- Tablet‑friendly responsive layout

---

## 12. Integration Guide (Host App)

The Language Games module:
- Exposes pure React components
- Uses props & callbacks only
- No auth, no storage, no API calls

Host app handles:
- Persistence
- Authentication
- Analytics
- Monetization

---

## 13. Future Extensions

- Additional languages (ES, HI, AR)
- Reading comprehension games
- Grammar & sentence logic games
- Debate & persuasion games
- Speech‑to‑text spelling bee
- Adaptive difficulty curves

---

## 14. Success Metrics

- 100% sub‑skill coverage per age band
- Zero age‑rule violations
- Parent content adoption
- Session completion rates
- Mastery progression consistency

---

END OF PRD
