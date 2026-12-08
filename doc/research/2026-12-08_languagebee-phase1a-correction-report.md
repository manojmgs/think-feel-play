# LanguageBee Phase 1A Correction Report

**Verdict: FAIL — the age-suitability finding F-1 remains a release blocker.**

## 1. Files changed

Correction changes:

- Child progress UI: [LanguageSelector.tsx](../../apps/web/src/components/game/languagebee/LanguageSelector.tsx), [GrowthStrip.tsx](../../apps/web/src/components/game/languagebee/home-v2/GrowthStrip.tsx), [TodayWithBeeHome.tsx](../../apps/web/src/components/game/languagebee/home-v2/TodayWithBeeHome.tsx), [LanguageBee.tsx](../../apps/web/src/components/game/languagebee/LanguageBee.tsx); removed [LevelUpCelebration.tsx](../../apps/web/src/components/game/languagebee/LevelUpCelebration.tsx).
- Selector contracts/comments: [words/index.ts](../../apps/web/src/components/game/languagebee/data/words/index.ts), [grammarSelect.ts](../../apps/web/src/components/game/languagebee/engine/grammarSelect.ts), [GrammarGame.tsx](../../apps/web/src/components/game/languagebee/GrammarGame.tsx), [multiLangProgressRepository.ts](../../apps/web/src/components/game/languagebee/domain/multiLangProgressRepository.ts).
- Tests: [LanguageSelector.test.tsx](../../apps/web/src/components/game/languagebee/__tests__/LanguageSelector.test.tsx), [growthStrip.test.tsx](../../apps/web/src/components/game/languagebee/__tests__/growthStrip.test.tsx), [content.compliance.test.ts](../../apps/web/src/components/game/languagebee/__tests__/content.compliance.test.ts), [c2Content.compliance.test.ts](../../apps/web/src/components/game/languagebee/__tests__/c2Content.compliance.test.ts), [grammarSelect.test.ts](../../apps/web/src/components/game/languagebee/__tests__/grammarSelect.test.ts), [pedagogyRules.compliance.test.ts](../../apps/web/src/components/game/languagebee/__tests__/pedagogyRules.compliance.test.ts); removed the obsolete [levelUpCelebration.test.tsx](../../apps/web/src/components/game/languagebee/__tests__/levelUpCelebration.test.tsx).
- Updated current policy documentation: [LANGUAGE_BEE_GAME_CORE_PRD.md](../languagebee/LANGUAGE_BEE_GAME_CORE_PRD.md) and [LANGUAGE_BEE_IMPLEMENTATION_PLAN.md](../languagebee/LANGUAGE_BEE_IMPLEMENTATION_PLAN.md).
- This report.

The branch remains `agents/cefr-levels-and-age-appropriate-learning` at `1ae6303c319c95f183164ebc8feba1e191b7032d`. Existing uncommitted Phase 1A changes and reports were present before this correction and were preserved. No commit or push was made.

## 2. How age-independent CEFR access is preserved

No CEFR eligibility, placement, promotion, evidence threshold, or persistence logic was changed by this correction. Placement remains globally capped at C1; C2 remains evidence-earned. The Phase 1A age-independent CEFR behavior and age/Bloom/world task gates remain as they were.

This is not a confirmation that every age band has a safe presentation of every authored outcome. The current content selectors still ignore suitability metadata; see the F-1 blocker below.

## 3. How age-appropriate presentation now works

It does **not yet** work for the affected vocabulary and grammar selectors. No presentation variants were found that would support safe selection across all age bands, and this correction did not invent content or mechanically restore an age-based CEFR gate.

`LangWord.ageBands` is documented as the bands that “should see” a word ([languageBeeLanguage.ts:201](../../apps/web/src/components/game/languagebee/types/languageBeeLanguage.ts#L201)); `GrammarConcept.ageBands` identifies bands that “may see” a concept ([languageBeeGrammar.ts:80](../../apps/web/src/components/game/languagebee/types/languageBeeGrammar.ts#L80)). `getWordsByTarget` treats `ageBand` as compatibility-only and does not filter results ([words/index.ts:85](../../apps/web/src/components/game/languagebee/data/words/index.ts#L85)). `getGrammarConcepts` also does not resolve presentation suitability ([grammarSelect.ts:55](../../apps/web/src/components/game/languagebee/engine/grammarSelect.ts#L55)).

The Sentence Builder remains age-gated as a task at 8+ by the world registry ([worldRegistry.ts:96](../../apps/web/src/components/game/languagebee/domain/worldRegistry.ts#L96)); that gate is separate from its CEFR content selection. It does not prevent an 8–10 learner from receiving Spanish C1/C2 grammar whose authored metadata is 14–18 only.

## 4. How missing alternatives are handled

The runtime currently does not distinguish:

- whether a CEFR outcome is authored;
- whether the requested language has content for it;
- whether any content is suitable for the learner’s age; or
- whether an age-adapted presentation exists.

An empty result and an age-unsuitable result therefore have no distinct availability status. The selectors can still return content tagged for other age bands. This is the unresolved F-1 issue; the implementation is not safe to approve until the content and selector path distinguish these cases while keeping concept/evidence identity stable.

The cross-age tests that asserted identical content for every band were replaced with five explicit TODOs, not passing claims: two vocabulary, one C2 vocabulary, and two grammar presentation/availability tests ([content.compliance.test.ts:395](../../apps/web/src/components/game/languagebee/__tests__/content.compliance.test.ts#L395), [c2Content.compliance.test.ts:159](../../apps/web/src/components/game/languagebee/__tests__/c2Content.compliance.test.ts#L159), [grammarSelect.test.ts:33](../../apps/web/src/components/game/languagebee/__tests__/grammarSelect.test.ts#L33)).

## 5. How stars and reward-like indicators were removed

- The star-per-unlocked-level display was replaced with the localized text “Available learning levels” and a comma-separated level list ([LanguageSelector.tsx:138](../../apps/web/src/components/game/languagebee/LanguageSelector.tsx#L138)).
- GrowthStrip now shows plain text labels for the current learning level and next learning step. Its progress bar, words-to-level-up counter, level-badge pulse, flower/plant counters, and ready-state glow were removed ([GrowthStrip.tsx:27](../../apps/web/src/components/game/languagebee/home-v2/GrowthStrip.tsx#L27)).
- The level-up confetti/modal and victory sound path were removed. The underlying progression and session-history fields remain in place.
- The continue action is neutral; no points, XP, stars, badges, trophies, streaks, or comparative indicators were added.

## 6. Tests and exact results

Run from `apps/web`:

```text
npm run test -- src/components/game/languagebee src/components/dashboard/__tests__/LanguageBeeLevelProgressWidget.test.tsx
Test Files  54 passed (54)
Tests       1598 passed | 5 todo (1603)
```

The five TODOs are outstanding suitability work, not passes. No collection failure occurred.

Other validation:

- `npm --prefix apps/web exec -- tsc --noEmit -p apps/web/tsconfig.app.json` — passed.
- Vite production build to a temporary output directory — passed. Existing warnings remain for stale `caniuse-lite`, dependency `eval`, static/dynamic imports, and large chunks.
- `git diff --check` — passed.

The parent progress widget test passed. Its wording describes the “current” learning level and practice evidence, not certification or proven overall proficiency ([LanguageBeeLevelProgressWidget.tsx:42](../../apps/web/src/components/dashboard/widgets/LanguageBeeLevelProgressWidget.tsx#L42)).

## 7. Storage, language, TTS, GDPR, and safety compatibility

- The correction did not change the v1 storage key, schema, version, migrations, data normalization, progress writes, or history. The only change in `multiLangProgressRepository.ts` is a stale comment corrected to say the placement ceiling is global C1.
- No consent, GDPR, privacy, TTS, speech, or safety implementation paths were changed. No browser storage or user data was written by this work.
- French and Hindi behavior was not changed. The focused suite passed the authored C2-language checks, French A1 grammar fallback for grammar-eligible ages, and the existing no-grammar behavior for unauthored English/Hindi grammar catalogs.

## 8. Remaining content gaps and risks

**HIGH — F-1 remains unresolved.**

- Every C2 vocabulary entry tested is tagged `14-18`, with no authored alternatives for `3-5`, `6-7`, `8-10`, or `11-13` ([c2Content.compliance.test.ts:124](../../apps/web/src/components/game/languagebee/__tests__/c2Content.compliance.test.ts#L124)).
- Spanish grammar examples show A1/A2/B1 tagged for ages 8–18 ([A1](../../apps/web/src/components/game/languagebee/data/grammar/es/a1/articles.ts#L11), [A2](../../apps/web/src/components/game/languagebee/data/grammar/es/a2/comparatives.ts#L11), [B1](../../apps/web/src/components/game/languagebee/data/grammar/es/b1/conditionals-basic.ts#L11)); B2 tagged for 11–18 ([B2](../../apps/web/src/components/game/languagebee/data/grammar/es/b2/conditionals-advanced.ts#L11)); and C1/C2 tagged for 14–18 ([C1](../../apps/web/src/components/game/languagebee/data/grammar/es/c1/advanced-connectors.ts#L11), [C2](../../apps/web/src/components/game/languagebee/data/grammar/es/c2/precision-structures.ts#L11)). French grammar currently has A1 content for ages 8–18 only ([French A1](../../apps/web/src/components/game/languagebee/data/grammar/fr/a1/articles.ts#L11)). English and Hindi grammar catalogs remain unauthored. These are content/presentation gaps, not evidence that CEFR itself should be age-capped.
- No age-specific example/variant structure was found to provide equivalent outcomes while preserving concept and evidence identity.
- The selector comments now state the limitation; runtime selection is otherwise unchanged. Consequently, content explicitly authored for older bands may still be returned to younger eligible learners.

Required follow-up: content owners must review the intended meaning of the age metadata and author reviewed age-suitable presentations for the missing bands/outcomes. Then add selector behavior that keeps CEFR outcome availability distinct from content availability and age suitability. Do not fabricate examples or silently hide the outcome.

## 9. Final verdict

**FAIL.** F-2 and F-3 are corrected. F-1 remains a HIGH blocker, so Phase 1A is **not safe to approve**. A separate content-and-selector correction is required before proceeding; this report intentionally does not claim that the pending age-appropriate presentation behavior is implemented.
