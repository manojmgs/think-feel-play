# Clock Master & Hora Española Module Architecture
**Module IDs:** `clock-master`, `hora-espanola`  
**Status:** Clock Master — Reference Implementation; Hora Española — Active Development  
**Last Updated:** April 2026

---

## 1. Purpose & Pedagogical Role

### Clock Master
Clock Master is the **Time Literacy** game and the **canonical reference module** for the entire Thinking OS platform. Every new module must follow its patterns.

Children learn to read analogue and digital clocks through progressive, scaffolded levels — concrete → abstract.

### Hora Española  
Hora Española is the **Spanish-language time-telling** variant of Clock Master. It adds bilingual/language-learning dimension: the child tells time *in Spanish*, reinforcing both time literacy and Spanish vocabulary simultaneously.

---

## 2. Why Clock Master Is the Reference Module

Clock Master was the first module built to the full MODULE_BIBLE spec. When in doubt about any pattern:

| Pattern | Where to look |
|---------|-------------|
| `LEVEL_MIN_AGE` + `isLevelAllowed()` | `clock-master/engine/ageBand.ts` |
| `data/sets/index.ts` structure | `clock-master/data/sets/index.ts` |
| 6-file test suite | `clock-master/__tests__/` |
| `i18n/i18n.ts` with `tUI()` + `tField()` | `clock-master/i18n/i18n.ts` |
| Engine pure functions | `clock-master/engine/` |

→ **Reference:** `.github/MODULE_BIBLE.md §17`, `doc/clock.md`, `doc/CLOCK_MASTER_PEDAGOGY_ALIGNMENT.md`

---

## 3. Clock Master — Skill Coverage

**Main skill:** Time Literacy  
**Sub-skills / Levels:**

| Level | Skill | Min Age | Description |
|-------|-------|---------|-------------|
| L0 | Hour recognition | 3 | Read whole hours on analogue clock |
| L1 | Half-hour | 4 | :30 positions |
| L2 | Quarter-hour | 5 | :15, :45 positions |
| L3 | 5-minute intervals | 6 | Minute hand in multiples of 5 |
| L4 | Any minute | 8 | Precise minute reading |
| L5 | Digital ↔ Analogue | 8 | Convert between formats |
| L6 | AM/PM | 8 | 12-hour context |
| L7 | 24-hour | 10 | Military/European time |
| L8 | Elapsed time | 10 | "How long until / since?" |
| L9 | Time zones | 13 | World time zones |

---

## 4. Hora Española — Skill Coverage

Hora Española extends Clock Master with Spanish language scaffolding:

| Level | English skill | Spanish layer |
|-------|--------------|---------------|
| L0 | Hour recognition | "Es la una", "Son las dos" |
| L1 | Half-hour | "Son las tres y media" |
| L2 | Quarter-hour | "Son las cuatro y cuarto" |
| L3 | 5-min intervals | "Son las cinco y veinte" |
| L4-L6 | Full time-telling | Complete Spanish sentence construction |

→ **Reference:** `doc/HORA_ESPANOLA_REDESIGN_L0_L9.md`, `doc/HORA_ESPANOLA_SDLC_PHASES.md`

---

## 5. Question Architecture

Both modules use `TimeQuestion` format (not ScenarioQuestion):

```typescript
interface TimeQuestion {
  id: string
  level: number              // 0-9
  ageBand: string            // '3-5' through '14-17'
  questionType: 'read-clock' | 'set-clock' | 'elapsed' | 'convert'
  prompt: LocalizedString    // en + hi + es (+ es for Hora Española)
  answer: string             // canonical correct answer
  acceptedAnswers?: string[] // alternate valid forms
  visualAsset: string        // clock face asset key
  qualityRank: 0 | 1 | 2 | 3
}
```

---

## 6. Session Architecture

```
SessionEngine.nextQuestion()
  → LevelProgressionStrategy   ← clock-master specific: advance by level mastery
  → TimeQuestionProvider       ← IContentProvider for time questions
  → SetAwareContentProvider    ← constrains to active question set
```

**Level progression:**
- 3 consecutive correct on L(n) easy → unlock L(n) medium
- 3 consecutive correct on L(n) medium → unlock L(n+1) easy
- Struggling on L(n) → drop to L(n-1) hard (AgeBandAdvisor pattern)

---

## 7. Hora Española SDLC Phases

| Phase | Status | Description |
|-------|--------|-------------|
| Phase 1: L0-L2 Foundation | Active | Basic hour/half/quarter in Spanish |
| Phase 2: L3-L4 Fluency | Planned | 5-min intervals + any minute |
| Phase 3: L5-L6 Context | Planned | AM/PM, daily schedule vocabulary |
| Phase 4: L7-L9 Advanced | Future | 24h, elapsed, time zones in Spanish |

→ **Reference:** `doc/HORA_ESPANOLA_SDLC_PHASES.md`

---

## 8. Data Files Structure

```
apps/web/src/components/game/
├── clock-master/                    ← REFERENCE IMPLEMENTATION
│   ├── data/
│   │   └── sets/index.ts
│   ├── engine/
│   │   ├── ageBand.ts              ← LEVEL_MIN_AGE + isLevelAllowed()
│   │   └── clockEvaluator.ts
│   ├── i18n/
│   │   └── i18n.ts                 ← tUI() + tField()
│   └── __tests__/ (6 mandatory files)
└── hora-espanola/
    ├── data/
    └── engine/
```

---

## 9. Compliance Checklist (Pre-Ship)

- [ ] All 6 `__tests__/` files present and green (clock-master is the 566-test reference)
- [ ] `LEVEL_MIN_AGE` exported from `engine/ageBand.ts`
- [ ] `isLevelAllowed()` exported from `engine/ageBand.ts`
- [ ] All text has `LocalizedString { en, hi, es }`
- [ ] TTS auto-play for ages 3-7
- [ ] No banned UI words
- [ ] Hora Española: Spanish text quality-checked by native speaker

---

## 10. Key Reference Documents

| Need | Document |
|------|---------|
| Clock Master full spec | `doc/clock.md` |
| Pedagogy alignment | `doc/CLOCK_MASTER_PEDAGOGY_ALIGNMENT.md` |
| Hora Española redesign | `doc/HORA_ESPANOLA_REDESIGN_L0_L9.md` |
| Hora Española SDLC | `doc/HORA_ESPANOLA_SDLC_PHASES.md` |
| Module reference | `.github/MODULE_BIBLE.md §17` |

