# LanguageBee Phase 1A — Age-Independent CEFR Implementation

## Outcome

All six CEFR levels are available independently of age. Access is distinct from unlocked progress: the change does not unlock every level or grant mastery. Existing evidence thresholds are unchanged. Direct placement remains capped at C1 for every age because the brief self-report is not sufficient evidence for C2; C2 remains reachable through the existing evidence-based progression.

## Files changed

### CEFR policy and progression

- `apps/web/src/components/game/languagebee/domain/cefr.ts` — made access helpers and compatibility maps age-neutral; kept the common C1 placement and C2 promotion bounds.
- `apps/web/src/components/game/languagebee/engine/placement.ts` — removed age eligibility/ceilings from placement probes and recommendations; kept C2 out of self-report placement and out of placement unlocks.
- `apps/web/src/components/game/languagebee/engine/adaptiveLevel.ts` — removed age from promotion decisions without changing thresholds.
- `apps/web/src/components/game/languagebee/engine/levelUpProgress.ts` — removed age ceilings and separated highest learning level from demonstrated proficiency.
- `apps/web/src/components/game/languagebee/engine/practiceFocus.ts` — practice choices now reflect earned unlocks, not age.
- `apps/web/src/components/game/languagebee/engine/grammarSelect.ts` — decoupled grammar selection from CEFR access-by-age and concept age tags; missing language catalogs still return no grammar.
- `apps/web/src/components/game/languagebee/data/words/index.ts` — removed the age-to-CEFR rejection from the main vocabulary selector.
- `apps/web/src/components/game/languagebee/data/words/a2/index.ts`
- `apps/web/src/components/game/languagebee/data/words/b1/index.ts`
- `apps/web/src/components/game/languagebee/data/words/b2/index.ts`
- `apps/web/src/components/game/languagebee/data/words/c1/index.ts`
- `apps/web/src/components/game/languagebee/data/words/c2/index.ts` — retained legacy selectors and signatures without age-based CEFR denial.
- `apps/web/src/components/game/languagebee/data/sets/index.ts` — kept the legacy minimum-age export as a deprecated compatibility map with no CEFR age restriction.
- `apps/web/src/components/game/languagebee/LanguageBeeLearn.tsx` — corrected the description of its all-level concept collection.
- `packages/shared/src/types/languagebee.ts` — documented that age may shape presentation, not CEFR eligibility.

### Learner and parent UI

- `apps/web/src/components/game/languagebee/LanguageSelector.tsx` — removed the “up to your age” ceiling copy while retaining its age prop for compatibility.
- `apps/web/src/components/game/languagebee/home-v2/GrowthStrip.tsx` — removed age-lock and champion/mastery interpretations.
- `apps/web/src/components/game/languagebee/i18n/i18n.ts` — replaced age-ceiling/champion copy with neutral learning-level wording in all supported UI locales; retained legacy keys.
- `apps/web/src/components/dashboard/widgets/LanguageBeeLevelProgressWidget.tsx` — labels current learning level, next level, and practice evidence separately; does not claim demonstrated proficiency.

### Tests

- `apps/web/src/components/game/languagebee/__tests__/LanguageSelector.test.tsx` — added UI regression coverage across all five age bands.
- `apps/web/src/components/game/languagebee/__tests__/adaptiveLevel.test.ts`
- `apps/web/src/components/game/languagebee/__tests__/ageBand.test.ts`
- `apps/web/src/components/game/languagebee/__tests__/c2Content.compliance.test.ts`
- `apps/web/src/components/game/languagebee/__tests__/cefrProgression.test.ts`
- `apps/web/src/components/game/languagebee/__tests__/content.compliance.test.ts`
- `apps/web/src/components/game/languagebee/__tests__/grammarSelect.test.ts`
- `apps/web/src/components/game/languagebee/__tests__/growthStrip.test.tsx`
- `apps/web/src/components/game/languagebee/__tests__/levelUpProgress.test.ts`
- `apps/web/src/components/game/languagebee/__tests__/pedagogyRules.compliance.test.ts`
- `apps/web/src/components/game/languagebee/__tests__/placement.test.ts`
- `apps/web/src/components/game/languagebee/__tests__/practiceFocus.test.ts`
- `apps/web/src/components/dashboard/__tests__/LanguageBeeLevelProgressWidget.test.tsx`

## Functions and behavior

| Area | Before | After |
|---|---|---|
| CEFR access helpers | Age bands exposed progressively higher ceilings. | Compatibility helpers/maps expose A1–C2 for every band; unknown band values do not create an access ceiling. |
| Placement | Some bands could not take the probe; probe range and starting recommendation were age-capped. | Every band gets the same authored A1–C1 probe and recommendation behavior. C2 is not assigned by self-report. |
| Promotion | Identical evidence could produce different decisions by age. | `shouldLevelUp` and its progress view use the same existing word and consecutive-accuracy thresholds at every age. |
| Practice selection | Earned levels could be hidden by an age ceiling. | Only stored unlocked levels are selectable; age does not filter them or unlock additional levels. |
| Vocabulary and grammar | CEFR level access and grammar concept selection could be denied by age. | Authored content is selected independently of age. Unauthored language/level content remains unavailable as missing content, not age ineligibility. |
| Parent reporting | Age-lock copy and a top-level “mastery” state conflated practice with proficiency. | Current learning level, next level, and practice evidence are separate; practice is explicitly not proof of demonstrated proficiency. |

No persisted progress fields, storage keys, thresholds, or language-progress write paths changed.

## Compatibility verification

- Kept the `languagebee_lang_progress_v1:{profileId}` key and existing v1 state shape; no migration, reset, or rewrite was added.
- The parent widget test verifies serialized v1 state is unchanged during rendering.
- Per-target-language progress and historical session paths were not modified.
- Spanish, French, and Hindi vocabulary compatibility passed; French grammar passed. English and Hindi grammar remain absent and are reported as missing authored content, not age denial.
- Existing compatibility function signatures/exports remain available and no longer impose age-based CEFR restrictions.

## Age-related logic intentionally retained

- Bloom/task eligibility, child safety, privacy, accessibility, voice availability, TTS, attention/session limits, feedback, and scaffolding remain separate age-sensitive policies.
- Bee Café scenario selection still filters scenario presentations by authored age bands. This does not change the independent vocabulary/grammar CEFR selectors.
- Word and grammar age-band metadata remains available for presentation/suitability review; it is not used as a CEFR eligibility gate.
- Task-pack compliance and task-format safety checks remain intact. The current task-pack registry has no active packs.
- Age arguments remain on compatibility APIs where removing them would break callers, but are ignored for CEFR access and progression.

## Limitations and work not completed

- The quick placement check probes A1–C1, not C2. Its self-report is not treated as demonstrated C2 proficiency; existing evidence-based progression is required for C2.
- No vocabulary, grammar, scenario, learning journey, or evidence architecture was added.
- English and Hindi grammar catalogues are not authored in this branch.
- No support-language, schema, migration, or dependency changes were made.

## Validation

- `npm --prefix apps/web exec -- tsc --noEmit` — passed.
- Focused Vitest command: `npm --prefix apps/web exec -- vitest run` with:
  - LanguageBee: `ageBand.test.ts`, `cefrProgression.test.ts`, `placement.test.ts`, `adaptiveLevel.test.ts`, `levelUpProgress.test.ts`, `practiceFocus.test.ts`, `grammarSelect.test.ts`, `grammarContent.compliance.test.ts`, `grammarFrContent.compliance.test.ts`, `content.compliance.test.ts`, `c2Content.compliance.test.ts`, `pedagogyRules.compliance.test.ts`, `growthStrip.test.tsx`, `LanguageSelector.test.tsx`, `beeCafeContent.test.ts`, `taskPacks.compliance.test.ts`.
  - Dashboard: `LanguageBeeLevelProgressWidget.test.tsx`.
  - Result: **17 files passed; 1,135 tests passed**.
- Broader LanguageBee directory run plus the parent-widget test — **52 files passed; 1,577 tests passed; 1 suite failed during collection** because Vite could not resolve the existing `@pequemente/reflection` import in `captureLanguageBeeReflection.test.ts`. This unrelated import-resolution issue was not changed.
- `npm --prefix apps/web run build` — passed. Existing build warnings remain for stale `caniuse-lite`, dependency `eval`, mixed static/dynamic imports, and large chunks.
- `git diff --check` — passed.

## Final repository state

- Branch: `agents/cefr-levels-and-age-appropriate-learning`
- HEAD: `1ae6303c319c95f183164ebc8feba1e191b7032d`
- Worktree: implementation, tests, and this report are uncommitted; no commit or push was made.
