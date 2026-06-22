# Hora Española — Phase 1

This module implements the Phase 1 MVP for `Hora Española — Clock Master`.

## Included in Phase 1
- Levels 1–3
- Canonical `TimeModel`
- SVG analog clock with drag + mobile pointer handling
- `questionFactory`
- Basic question engine
- Evaluator with partial correctness + error subtype classification
- Reflection Gate state machine (`idle → notice → explain → fix_attempt → transfer → complete`)
- Versioned local storage with migration
- Hindi/English UI with Spanish learning phrases
- Unified session saving (`hora-espanola` canonical game ID)
- Offline-capable after first load via service worker

## Folder Layout
- `types/` — contracts and domain types
- `engine/` — pure logic
- `clock/` — SVG clock rendering + time math
- `state/` — persistence and mastery
- `i18n/` — local UI text + Spanish/English time phrasing
- `ui/` — screens and interactive components

## Quick Validation
From the repo root:

```powershell
npm --prefix apps/web run test -- src/components/game/hora-espanola/__tests__/timeMath.test.ts src/components/game/hora-espanola/__tests__/evaluator.test.ts src/components/game/hora-espanola/__tests__/reflectionGate.test.ts src/components/game/hora-espanola/__tests__/timeParsing.es.test.ts
npm --prefix apps/web run build
```

## Next Phase
Phase 2 adds Levels 4–6, digital + Roman clock support, richer question normalization, and selectors.

