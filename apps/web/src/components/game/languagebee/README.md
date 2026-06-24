# 🐝 LanguageBee Module

Self-contained language learning module following the Hora Española pattern.

## Game-Core Direction (read before building features)

LanguageBee is a **game first** — Bee guides the child through *worlds* and *missions*,
not a quiz with game paint. The module instantiates the platform arc
**Learn → Remember → Express → Evolve** on a constant floor of **Safety + Joy**.

- Canonical product spec: [`doc/languagebee/LANGUAGE_BEE_GAME_CORE_PRD.md`](../../../../../../doc/languagebee/LANGUAGE_BEE_GAME_CORE_PRD.md)
- Implementation plan + acceptance criteria: [`doc/languagebee/LANGUAGE_BEE_IMPLEMENTATION_PLAN.md`](../../../../../../doc/languagebee/LANGUAGE_BEE_IMPLEMENTATION_PLAN.md)

Non-negotiables: no quiz/XP/scores; consequence scenarios only; Bloom + age + working-memory
gates apply to **all** content (including parent/teacher custom words); reflection is a
first-class engine step; adaptive difficulty + CEFR are silent/bidirectional, world unlocks
are one-way and celebrated (never re-locked).

## Folder Layout

| Folder / File | Contents |
|---------------|----------|
| `types/core.ts` | Module-owned types + re-exports from `@pequemente/shared/types/languagebee` |
| `types/index.ts` | Barrel re-export |
| `engine/index.ts` | Barrel re-exporting pure domain logic from `domain/` |
| `domain/` | Pure logic repositories (progress tracking, unlock state) |
| `manifest.ts` | Self-registers with `ModuleRegistry` for plug-and-play |
| `index.ts` | Barrel export: components + public types + manifest |
| `__tests__/` | Co-located unit tests |

## UI Components

| Component | Lines | Purpose |
|-----------|-------|---------|
| `LanguageBee` | 284 | Main orchestrator — routes between home/game/results |
| `LanguageBeeHome` | 418 | Game launcher — shows progress + available games |
| `LanguageBeeResults` | 210 | Session results — growth-mindset feedback |
| `FlashcardGame` | 343 | Word ↔ meaning matching (Recognition stage) |
| `MeaningToWordGame` | 271 | Definition → word recall (Recall stage) |
| `SentenceToWordGame` | 357 | Fill-the-blank context (Usage stage) |
| `PronunciationGame` | 750 | Listen & speak (Production stage) — largest |
| `EmotionMatchingGame` | 356 | Emotion → scenario matching (EQ) |

## Domain Logic

| File | Purpose |
|------|---------|
| `languageBeeProgressRepository.ts` | Progress state, sessions, streaks, word mastery |
| `languageBeeUnlockRepository.ts` | Age-band unlock state, self-comparison system |

Both use a `ProgressStoragePort` / `KeyValueStoragePort` (dependency injection).

## External Dependencies

- `@pequemente/shared/types/languagebee` — 336 lines of shared types
- `@/data/languagebee/foundationWords` — Tier-0 word bank
- `@/data/languagebee/sentenceTemplates` — Sentence fill-the-blank templates
- `@/data/languagebee/emotionScenarios` — Emotion scenarios
- `@/services/progression/moduleProgressionEngine` — Generic unlock engine

## Migration History (Phase 5)

- Types extracted → `types/core.ts` + `types/index.ts`
- Engine barrel created → `engine/index.ts` (re-exports from `domain/`)
- Engine unit tests added → `__tests__/languageBeeEngine.test.ts`
- Manifest created → `manifest.ts`
- Index updated → `index.ts`

## Running Tests

```powershell
cd apps/web
npx vitest run --reporter=verbose src/components/game/languagebee/__tests__/
```

