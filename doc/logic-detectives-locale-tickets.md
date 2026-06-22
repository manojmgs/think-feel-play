# Logic Detectives Locale Tickets

Generated from the locale audit after moving extended locales into overlay packs.

## Needs translation review
The following locale packs currently contain `ar` strings that still mirror English and should be replaced with real Arabic translations:

- `apps/web/src/components/game/logic-detectives/data/advancedReasoningQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/argumentationQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/conditionalQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/formalLogicQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/hypothesisQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/inductiveQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/metacognitionQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/perspectiveShiftQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/puzzlesAge3to5.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/scenarios14to17_advanced.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/sequencingQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/sortingQuestions.locales.ts`
- `apps/web/src/components/game/logic-detectives/data/systemsThinkingQuestions.locales.ts`

## Notes
- Base banks are now stripped to the supported core path and wired through locale overlay packs.
- The app registry currently supports `en`, `hi`, `es`, `fr`, `ar`, and `de`.
- The layout components now resolve language direction from the registry instead of hardcoding LTR.

## Extraction exports
I extracted the current placeholder strings (from the overlay packs) into JSON files for translators under:

- `i18n/ld-overlay-extract/*.extract.json`

These files contain entries with `id`, `locale` (fr/ar/de), a short `context` array, and the source `text` (currently English placeholders). Use these JSON files as the source for a translation pass and then update the corresponding `*.locales.ts` packs.
