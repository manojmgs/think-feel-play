# LanguageBee Phase 1A — Independent Verification & Regression Audit

## 1. Executive verdict: FAIL

The implementation removes age as a CEFR eligibility, placement, and progression ceiling. The C1 direct-placement limit is consistent across bands and C2 remains evidence-earned. The storage contract is unchanged, and the parent-facing wording no longer presents practice as CEFR proficiency.

**Do not approve Phase 1A yet.** The changed vocabulary and grammar selectors ignore existing authored age-suitability metadata, and no alternative age-adapted presentation path was found. The tests now explicitly assert that content tagged for ages 14–18 is returned to every age band. This is a HIGH child-development suitability finding; preserve access to CEFR outcomes while ensuring age-appropriate content/presentation is selected.

The implementation also broadens how many earned levels can appear as stars in the existing child-facing language selector. This is a HIGH product-policy finding because child-facing stars are prohibited. No such UI code was added, but the new cross-age progression can expose more of this existing reward indicator.

## 2. Repository and worktree state

Captured before creating this report:

- Repository: `manojmgs/think-feel-play`
- Branch: `agents/cefr-levels-and-age-appropriate-learning` (matches expected)
- HEAD: `1ae6303c319c95f183164ebc8feba1e191b7032d` (matches expected)
- Upstream: branch is ahead of `origin/agents/cefr-levels-and-age-appropriate-learning` by two commits.
- `git status --short`: 31 modified tracked files and two untracked files, listed below. No staged changes.
- `git diff --stat`: **31 files changed, 386 insertions(+), 463 deletions(-)**. The two untracked files are not included in Git diff statistics.
- `git diff --check`: passed.

Modified tracked files:

1. `apps/web/src/components/dashboard/__tests__/LanguageBeeLevelProgressWidget.test.tsx`
2. `apps/web/src/components/dashboard/widgets/LanguageBeeLevelProgressWidget.tsx`
3. `apps/web/src/components/game/languagebee/LanguageBeeLearn.tsx`
4. `apps/web/src/components/game/languagebee/LanguageSelector.tsx`
5. `apps/web/src/components/game/languagebee/__tests__/adaptiveLevel.test.ts`
6. `apps/web/src/components/game/languagebee/__tests__/ageBand.test.ts`
7. `apps/web/src/components/game/languagebee/__tests__/c2Content.compliance.test.ts`
8. `apps/web/src/components/game/languagebee/__tests__/cefrProgression.test.ts`
9. `apps/web/src/components/game/languagebee/__tests__/content.compliance.test.ts`
10. `apps/web/src/components/game/languagebee/__tests__/grammarSelect.test.ts`
11. `apps/web/src/components/game/languagebee/__tests__/growthStrip.test.tsx`
12. `apps/web/src/components/game/languagebee/__tests__/levelUpProgress.test.ts`
13. `apps/web/src/components/game/languagebee/__tests__/pedagogyRules.compliance.test.ts`
14. `apps/web/src/components/game/languagebee/__tests__/placement.test.ts`
15. `apps/web/src/components/game/languagebee/__tests__/practiceFocus.test.ts`
16. `apps/web/src/components/game/languagebee/data/sets/index.ts`
17. `apps/web/src/components/game/languagebee/data/words/a2/index.ts`
18. `apps/web/src/components/game/languagebee/data/words/b1/index.ts`
19. `apps/web/src/components/game/languagebee/data/words/b2/index.ts`
20. `apps/web/src/components/game/languagebee/data/words/c1/index.ts`
21. `apps/web/src/components/game/languagebee/data/words/c2/index.ts`
22. `apps/web/src/components/game/languagebee/data/words/index.ts`
23. `apps/web/src/components/game/languagebee/domain/cefr.ts`
24. `apps/web/src/components/game/languagebee/engine/adaptiveLevel.ts`
25. `apps/web/src/components/game/languagebee/engine/grammarSelect.ts`
26. `apps/web/src/components/game/languagebee/engine/levelUpProgress.ts`
27. `apps/web/src/components/game/languagebee/engine/placement.ts`
28. `apps/web/src/components/game/languagebee/engine/practiceFocus.ts`
29. `apps/web/src/components/game/languagebee/home-v2/GrowthStrip.tsx`
30. `apps/web/src/components/game/languagebee/i18n/i18n.ts`
31. `packages/shared/src/types/languagebee.ts`

Untracked at audit entry:

- `apps/web/src/components/game/languagebee/__tests__/LanguageSelector.test.tsx`
- `doc/research/2026-12-08_languagebee-phase1a-implementation-report.md`

Historical evidence: the prior remediation-plan report records a clean worktree at `0482bef357c2e394bab00aa48a382538228859a4`; the only commit from that HEAD to the expected Phase 1A HEAD is the documentation-only remediation-plan commit. This supports a clean **tracked** baseline before Phase 1A, but no snapshot establishes whether untracked files existed immediately before Phase 1A. The current untracked implementation report attributes the listed changes to Phase 1A but is not independent proof of their exact start time. This verification report is the only additional file created by this audit.

## 3. Age-independent CEFR verification matrix by age band

The current access helpers and compatibility map expose the canonical A1–C2 order for every existing band (`domain/cefr.ts:146–180`). Tests exercise every band and the authored Spanish A1–C2 vocabulary and C2 language sets (`ageBand.test.ts`, `content.compliance.test.ts`, `c2Content.compliance.test.ts`).

| Age band | A1–C2 CEFR access | Placement maximum | Evidence-based progression |
|---|---|---|---|
| 3–5 | All authored levels | C1 | Can progress through C2 |
| 6–7 | All authored levels | C1 | Can progress through C2 |
| 8–10 | All authored levels | C1 | Can progress through C2 |
| 11–13 | All authored levels | C1 | Can progress through C2 |
| 14–18 | All authored levels | C1 | Can progress through C2 |

Answers:

1. **Can age prevent access to an authored CEFR level?** No, in the CEFR access helpers, practice selector, placement engine, and promotion engine.
2. **Can age cap placement?** No. Placement is offered for fresh progress at every band; the same authored A1–C1 probe/recommendation is used. There is a common C1 placement cap, not an age-dependent cap.
3. **Can age affect promotion or demotion?** No. The age parameter is ignored by promotion and progress-view calculations. Demotion remains the same sustained-struggle rule at all ages.
4. **Can age filter vocabulary or grammar and hide a valid CEFR outcome?** No age filter remains in these selectors. However, the removal also bypasses separate age-suitability metadata; see HIGH finding F-1.
5. **Is missing content distinguishable from age ineligibility?** Age is no longer a selector rejection reason. Vocabulary returns an empty result if no words are authored; grammar returns no concepts when no catalog is available and otherwise uses its documented highest-authored-level-at-or-below fallback. These APIs do not return a structured “missing content” reason, so callers must inspect results/effective grammar level.
6. **Are evidence thresholds unchanged?** Yes. `CEFR_LEVEL_META` is unchanged: A1 30 words/75%/3 sessions; A2 50/75%/3; B1 80/80%/3; B2 100/80%/4; C1 120/85%/4; C2 150/85%/4. The sustained step-down threshold remains below 40% for three consecutive sessions.
7. **Is C2 evidence-earned?** Yes. New progress starts at A1; placement excludes C2 and unlocks at most through C1; promotion from C1 to C2 requires the existing C1 evidence threshold.
8. **Is the C1 placement cap intentional and consistent?** Yes. The domain compatibility map and helper use C1 for every band, while the placement probe excludes C2. The source comments and implementation report document that self-report placement is insufficient evidence for C2.

## 4. Placement and promotion verification

- `shouldOfferPlacement` ignores age and gates only on fresh, unplaced A1 progress (`engine/placement.ts:50–65`). `isPlacementAgeEligible` is a compatibility helper returning true for every band.
- `buildPlacementProbe`, `recommendStartingLevel`, and `unlockedLevelsForStart` share the A1–C1 placement boundary (`engine/placement.ts:68–123`). C2 is excluded even if supplied by a legacy caller.
- `shouldLevelUp` advances to the next canonical CEFR level after the unchanged word and consecutive-accuracy thresholds (`engine/adaptiveLevel.ts:43–65`). At C2 there is no next level, so no automatic further promotion occurs.
- `getLevelUpProgress` reports the next level and readiness from those same thresholds; it does not claim mastery (`engine/levelUpProgress.ts:59–95`).
- No age-dependent promotion or placement cap remains in active engine decisions. The “ages 8+” comment in `LanguageBee.tsx:185` is stale and contradicts the actual logic and tests (LOW finding F-3).

## 5. Vocabulary and grammar selection

- `getWordsByTarget` ignores its compatibility age argument and returns the authored language/CEFR/topic pool (`data/words/index.ts:96–106`). Legacy A2–C2 session selectors also ignore age.
- `getGrammarConcepts` selects the highest authored grammar level at or below the requested CEFR and no longer filters by age (`engine/grammarSelect.ts:44–68`). An unsupported language with no grammar catalog yields an empty result; French has A1 grammar only and other gaps remain content-availability issues.
- **Important qualification:** the `GrammarConcept.ageBands` contract still says which ages “may see” a concept (`types/languageBeeGrammar.ts:80–81`), and the word records retain age-band metadata. The selectors ignore these tags without an age-adapted alternative. The C2 compliance test preserves `['14-18']` as C2 word suitability metadata while asserting that the legacy selector returns those words at every band (`c2Content.compliance.test.ts:122–170`). See F-1.

## 6. Developmental presentation and safety preservation

The Phase 1A diff does not modify Bloom/task eligibility, voice/speech, TTS, privacy, session limits, attention, reflection, or scaffolding modules. Existing age-aware behavior remains in the source: LanguageBee’s Bloom gate delegates to the canonical language-domain gate; prompt TTS remains immediate/blocking for 3–5, delayed/blocking for 6–7, and tap-to-hear for 8+; reflection modality remains age-specific; speech evidence can remain “not yet assessable” when on-device voice input is unavailable.

Those unaffected safeguards do **not** solve the content-suitability gap: grammar `ageBands` are ignored in selection and age-tagged C2 vocabulary is explicitly served to younger bands. No alternate age-specific presentation/variant selector was found in the grammar/vocabulary paths. The current age-independence tests replaced prior age-gate expectations but do not assert age-appropriate presentation for content tags. This is HIGH finding F-1 and blocks approval.

## 7. v1 storage compatibility

Verified against the unchanged persistence source (`domain/multiLangProgressRepository.ts`):

- Key remains `languagebee_lang_progress_v1:{profileId}` (`LANG_PROGRESS_KEY`, line 29).
- `MultiLangProgressState` retains `version: 1`, `profileId`, `activeLanguage`, `supportLanguage`, `startedLanguages`, `languageProgress`, and `updatedAtIso` (lines 33–49).
- `loadMultiLangState` parses and returns the existing JSON as v1; it does not normalize or rewrite on load (lines 70–81). `saveMultiLangState` writes only when existing operations explicitly save (lines 83–91).
- `applyPlacement` spreads existing state and per-language progress before changing placement fields; starting an already-started language does not replace its progress. Session history uses the separate unchanged `languagebee_sessions_v1` repository.
- No migration, reset, storage rewrite, or persistence implementation change is present in the Phase 1A diff. The parent widget regression test verifies the serialized v1 value is unchanged by rendering.
- Existing French/Hindi target-language progress remains in the same `languageProgress` map; no language-key or schema change was made. Content availability remains language-catalog dependent, not age dependent.

The audit did not write to browser storage, user data, or test accounts.

## 8. Child and parent reporting

- No active age-ceiling message remains in the selector or growth strip. Old locale keys are retained for compatibility but have neutralized text and are not used by the current growth-state selection.
- Child and parent surfaces say “learning level,” not demonstrated proficiency. The parent widget distinguishes current learning level from the next level and says practice evidence is not proof of demonstrated CEFR proficiency (`LanguageBeeLevelProgressWidget.tsx:47–111`).
- Placement can set the current learning level, but this UI does not call it mastery or certification. Ordinary session practice is likewise explicitly disclaimed as proof.
- The growth strip’s highest-level copy no longer claims champion/mastery, and `getLevelUpProgress.isMasteryComplete` is always false.
- **F-2 (HIGH):** `LanguageSelector.tsx:148–150` renders a gold star for every `unlockedLevels` entry. Cross-age evidence-based progression expands the ages and levels that can accumulate this child-facing star indicator. This is an existing UI element, not newly added markup, but its reachable display grows as a consequence of Phase 1A. It conflicts with the product’s no-stars/no-extrinsic-rewards rule and should not be expanded.

No screenshots were taken; no browser test environment or user data was used.

## 9. Broader test failure investigation

1. **Package/export missing?** No. `packages/reflection/package.json` declares `@pequemente/reflection` and exports `./src/index.ts`; that file exists.
2. **Workspace configuration?** `apps/web/vitest.config.ts` defines the alias to `../../packages/reflection/src`; the app’s Vite config also defines it. The import is valid under the app configuration.
3. **Should the test import resolve?** Yes, when Vitest is run with `apps/web` as its working directory so it loads that configuration.
4. **Present before Phase 1A?** Not established. The prior remediation audit says no tests were run. The test, package, and config were not modified in this Phase 1A diff; that alone is not historical proof of a baseline run result.
5. **Runtime impact?** The failure affects collection under the repository-root invocation, not the LanguageBee runtime. Running the test from `apps/web` passes.

Independent reproduction:

- From repository root, `npm --prefix apps/web exec -- vitest run src/components/game/languagebee/__tests__/captureLanguageBeeReflection.test.ts` fails resolving the alias because Vitest starts with the repository root as its working directory.
- From `apps/web`, `npm exec -- vitest run src/components/game/languagebee/__tests__/captureLanguageBeeReflection.test.ts` passes: **1 file, 7 tests**.
- The full LanguageBee directory plus parent widget, run from `apps/web` with the app config, passes: **53 files, 1,584 tests**.

Conclusion: the reported collection failure is invocation/config-root dependent, not a missing package/export. Use the app workspace as the test working directory. Do not change dependencies or config for this audit.

## 10. Full diff review and findings

The complete 31-file tracked diff was reviewed. All edits are confined to LanguageBee CEFR selection/progression, related UI/copy, shared type documentation, and their tests. No configuration, dependency, migration, schema, consent, GDPR, TTS, storage implementation, or unrelated module files were changed. Tests replace old age-ceiling assertions with cross-age access assertions; evidence-threshold behavior remains unchanged. The age-suitability assertion gap is described in F-1.

### Findings

- **HIGH — F-1: Age-suitability metadata is bypassed without an alternative presentation.** `getGrammarConcepts` drops `c.ageBands` filtering (`engine/grammarSelect.ts:58–68`) even though the public concept type retains “Age bands that may see this concept” (`types/languageBeeGrammar.ts:80–81`). Vocabulary selectors likewise ignore age; C2 records remain tagged `14-18`, and the changed compliance test expects them to be returned to every band (`data/words/c2/index.ts:49–53`; `__tests__/c2Content.compliance.test.ts:122–170`). This preserves CEFR access by making the content itself age-blind, not by providing an age-appropriate presentation. No alternate presentation path was found. **Blocks approval.**
- **HIGH — F-2: Newly reachable progression expands a child-facing star indicator.** `LanguageSelector.tsx:148–150` renders one gold star per earned/unlocked CEFR level. Phase 1A broadens evidence-based unlocks across age bands, increasing the possible stars displayed. The markup predates this diff, but the behavior is coupled to the new progression and conflicts with the no-extrinsic-rewards rule. **Blocks approval unless the indicator is made non-rewarding or this expansion is otherwise removed.**
- **LOW — F-3: Stale age-ceiling comments.** `LanguageBee.tsx:185` describes placement as “ages 8+” although the placement function now offers it across all bands; `domain/multiLangProgressRepository.ts`’s `applyPlacement` doc still says its start level is capped to an age ceiling. These are not runtime gates but can mislead future maintenance.

No destructive state change, incorrect evidence default, storage compatibility regression, or unrelated diff was found.

## 11. Remaining risks and unresolved questions

- The age suitability represented by grammar `ageBands` and vocabulary age metadata needs to be preserved independently of CEFR eligibility. Confirm whether those tags are binding content-suitability constraints or merely advisory, and identify the intended child-appropriate variant/presentation path. Current tests assume the tags do not constrain selection.
- Replace or remove the star-per-unlocked-level display before expanding the progression audience, consistent with the product’s no-reward rule.
- The prior test failure’s historical presence is unknown; only the root invocation failure and correctly configured app-workspace pass were verified.
- Some target-language grammar catalogs remain sparse or absent; this is a content gap, not an age gate.
- The audit’s “pre-existing modifications” conclusion is limited to the last recorded clean **tracked** state at `0482bef`; no immediate pre-Phase 1A untracked-file snapshot exists.

## 12. Recommended next action

Do not approve Phase 1A as-is. Make a separate, narrowly scoped correction before proceeding: maintain age-independent CEFR eligibility while routing age-tagged vocabulary and grammar through suitable age-appropriate content/presentation, and avoid expanding the child-facing star indicator. Keep the v1 storage contract and existing evidence thresholds unchanged. Then add focused tests proving both cross-age CEFR availability and age-appropriate content selection/presentation, and rerun the LanguageBee suite from `apps/web`.
