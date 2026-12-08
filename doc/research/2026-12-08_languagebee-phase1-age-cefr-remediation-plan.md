# LanguageBee — Phase 1: Age-Independent CEFR Architecture Remediation Plan

## Audit basis and boundaries

- Repository: `manojmgs/think-feel-play`
- Branch: `agents/cefr-levels-and-age-appropriate-learning`
- HEAD: `0482bef357c2e394bab00aa48a382538228859a4` (`feat(dev): add local Ollama architect tools and A1 audit`)
- Initial worktree: clean.
- This is a read-only source audit. No application, test, content, schema, migration, configuration, or dependency files were changed. This report is the only requested new file.
- “Verified” below means confirmed by source inspection and indexed reference searches. No tests or browser sessions were run for this plan.

## Executive decision

LanguageBee currently makes learner age a hard input to CEFR access, placement, vocabulary and grammar selection, level promotion, practice-level choices, and parent-facing level status. This contradicts the product principle that CEFR proficiency is independent of age.

The smallest safe remediation is to remove age from CEFR eligibility and progression decisions while retaining it as a separate presentation, accessibility, and child-safety input. Keep the existing per-target persisted progress model and its v1 records. Do not grant mastery or unlock every level merely because every CEFR level is age-accessible.

The key distinctions should be:

1. **Curriculum availability:** A1–C2 content may be considered for any learner regardless of age.
2. **Demonstrated proficiency:** Placement and progression depend on evidence, not age.
3. **Presentation and safety:** Age may still select themes, formats, scaffolding, Bloom/task eligibility, TTS, attention limits, and privacy controls. If a presentation is unsuitable, select or adapt another activity that assesses the same CEFR outcome rather than hiding that outcome.
4. **Target-language progress:** Continue to store progress per target language, not per support language. A support-language change must not reset target proficiency. Preserve the support/target pair on session and skill evidence so the learning context remains distinguishable.

## 1. Current architecture and runtime data flow

```text
Child profile (ageBand)
        │
        ▼
LanguageBee (LanguageBee.tsx)
  ├─ load languagebee_lang_progress_v1:{profileId}
  ├─ otherwise defaultMultiLangState(profileId, 'es') → target es, support en, A1
  ├─ target switch → switchActiveLanguage()
  ├─ placement UI → shouldOfferPlacement(ageBand, progress)
  │      └─ probe levels from age-based access/placement ceilings
  │             └─ getWordsByTarget(language, level, ageBand)
  │                    └─ applyPlacement() stores currentLevel/unlockedLevels
  └─ game session → LanguageSessionKey(ageBand, target, support, CEFR)
         ├─ words → getWordsByTarget() [age-based CEFR gate]
         ├─ grammar → getGrammarConcepts() [age gate + concept ageBands]
         └─ completion → recordLangSession(..., ageBand)
                └─ shouldLevelUp(progress, ageBand) [age-based promotion gate]

LanguageSelector / practice focus / home / parent widget
  └─ read AGE_BAND_CEFR_ACCESS or age-aware level-up view model
```

### Verified runtime facts

- [`LanguageBee.tsx`](../../apps/web/src/components/game/languagebee/LanguageBee.tsx) requires an `ageBand`, loads `MultiLangProgressState` from the existing local-storage adapter, and defaults a new state to target Spanish with English support. It passes age into placement, session keys, games, and `recordLangSession`.
- [`MultiLangProgressState`](../../apps/web/src/components/game/languagebee/domain/multiLangProgressRepository.ts) has a separate `activeLanguage` (target) and `supportLanguage`; `languageProgress` is keyed by `TargetLanguage`, not by support language. Its current storage key is `languagebee_lang_progress_v1:{profileId}` and the state version is `1`.
- [`LanguageCEFRProgress`](../../apps/web/src/components/game/languagebee/types/languageBeeLanguage.ts) stores `currentLevel`, `unlockedLevels`, words-at-level, mastery score, recent accuracies, last-played time, and optional `placementDone`. Fresh progress starts at A1 with only A1 unlocked.
- [`recordLangSession`](../../apps/web/src/components/game/languagebee/domain/multiLangProgressRepository.ts) passes `input.ageBand` to `shouldLevelUp`. Promotion also requires the existing words-at-level and consecutive-accuracy thresholds, but age can prevent the next level from being reached.
- [`LanguageSessionKey`](../../apps/web/src/components/game/languagebee/types/languageBeeLanguage.ts) carries age, target, support, and CEFR. Keep age available for presentation; do not make CEFR selectors depend on it.
- [`LanguageBeeLevelProgressWidget`](../../apps/web/src/components/dashboard/widgets/LanguageBeeLevelProgressWidget.tsx) passes a child’s age band into `getLevelUpProgress`, which can report an age ceiling to the parent. This is an active reporting consequence of the CEFR gate.
- The main target-progress state is local and per target language. Existing v1 records and session history must not be reset or rewritten as part of this remediation.

## 2. Coupling inventory

Classification:

- **A — Incorrect CEFR/age coupling:** remove from proficiency access, content eligibility, placement, or progression.
- **B — Developmental adaptation:** preserve independently; it must not remove a CEFR outcome.
- **C — Safety/compliance:** preserve and keep separate from CEFR proficiency.
- **D — Legacy compatibility:** preserve or deprecate safely; do not let it continue to constrain active CEFR paths.

| File and symbol(s) | Current behaviour | Restricts CEFR? | Class and treatment |
|---|---|---:|---|
| [`domain/cefr.ts`](../../apps/web/src/components/game/languagebee/domain/cefr.ts): `AGE_BAND_CEFR_ACCESS`, `getAccessibleCEFRLevels`, `canAccessCEFRLevel`, `isLevelAllowedForAge` | Defines cumulative age ceilings: 3–5→A1; 6–7→A1/A2; 8–10→A1–B1; 11–13→A1–B2; 14–18→A1–C2. Unknown bands fall back to A1. | Yes—canonical hard gate | **A.** Remove age-based access policy and helpers from active selection. CEFR catalog availability must be independent of age. If exports need a compatibility window, mark them deprecated and ensure they cannot silently restore the old gate. |
| [`domain/cefr.ts`](../../apps/web/src/components/game/languagebee/domain/cefr.ts): `AGE_BAND_PLACEMENT_MAX`, `getPlacementMaxCEFRLevel`, `getPromotionMaxCEFRLevel` | Caps placement and promotion by age; C2 can only be promoted for 14–18, and direct placement stops at C1 for that band. | Yes | **A.** Remove age ceilings. Keep any C2 placement limit only if it is an evidence-quality rule applied equally to all ages, not an age rule. |
| [`domain/cefr.ts`](../../apps/web/src/components/game/languagebee/domain/cefr.ts): `DEFAULT_CEFR_BY_AGE_BAND` | Maps every age band to A1. The repository default progress already starts at A1; no production references to this map were found. | Not currently active; misleading age-keyed API | **D.** Remove after verifying imports at implementation time or retain temporarily as a deprecated A1 compatibility constant. Do not use it to pick a learner’s level. |
| [`engine/placement.ts`](../../apps/web/src/components/game/languagebee/engine/placement.ts): `isPlacementAgeEligible`, `shouldOfferPlacement`, `placeableLevels`, `buildPlacementProbe`, `recommendStartingLevel` | Placement is not offered before the age band reaches B1; probes stop at age-specific placement ceilings; the starting recommendation is capped by age. | Yes—starting level and availability | **A.** Offer evidence-based placement independent of age. Probe levels supported by authored content across A1–C2. Adapt probe format by presentation needs, not its CEFR ceiling. |
| [`PlacementCheck.tsx`](../../apps/web/src/components/game/languagebee/PlacementCheck.tsx) and [`LanguageBee.tsx`](../../apps/web/src/components/game/languagebee/LanguageBee.tsx): placement wiring | The UI describes a quick self-report placement, is invoked only when `shouldOfferPlacement` allows it, then persists the recommended level. Skip stores A1. | Yes, through the engine | **A.** Keep first-time placement and skip behaviour, but use an age-independent diagnostic. Do not treat a short self-report as mastery evidence without a validated rubric. |
| [`engine/adaptiveLevel.ts`](../../apps/web/src/components/game/languagebee/engine/adaptiveLevel.ts): `shouldLevelUp` | Requires existing mastery thresholds and also blocks promotion when the next level is outside the age-access map. | Yes—promotion | **A.** Remove `ageBand` from this decision. Retain evidence thresholds as an interim rule; audit separately whether word counts and session accuracy are sufficient evidence for CEFR claims. |
| [`engine/levelUpProgress.ts`](../../apps/web/src/components/game/languagebee/engine/levelUpProgress.ts): `getLevelUpProgress` | Treats a next level blocked by age as `atCeiling`, sets `nextLevel` to null, and reports `lockedNextLevel`. | Yes—presentation of progression status | **A.** Compute status from actual level completion/available curriculum only. Do not show “at ceiling” because of age. |
| [`engine/practiceFocus.ts`](../../apps/web/src/components/game/languagebee/engine/practiceFocus.ts): `selectablePracticeLevels` | Intersects persisted unlocked levels with the age-access map. | Yes—practice eligibility | **A.** Select from progress/unlock state and authored content only. Age may change the practice format. |
| [`data/words/index.ts`](../../apps/web/src/components/game/languagebee/data/words/index.ts): `canAccessLevel`, `getWordsByTarget` | Main selector returns an empty list if the requested CEFR level is outside the age-access map. It does not filter individual `LangWord.ageBands`. | Yes—vocabulary eligibility by level | **A.** Remove age from the level-access decision. Keep an optional presentation selector if needed, with a fallback activity at the same CEFR level. |
| [`data/words/a1/index.ts`](../../apps/web/src/components/game/languagebee/data/words/a1/index.ts): `getWordsForSession` | Explicitly ignores `ageBand`; A1 is available to all bands in this legacy selector. | No for A1 | **D.** Preserve compatibility; route future callers through the canonical selector. |
| [`data/words/a2/index.ts`](../../apps/web/src/components/game/languagebee/data/words/a2/index.ts), [`b1/index.ts`](../../apps/web/src/components/game/languagebee/data/words/b1/index.ts), [`b2/index.ts`](../../apps/web/src/components/game/languagebee/data/words/b2/index.ts), [`c1/index.ts`](../../apps/web/src/components/game/languagebee/data/words/c1/index.ts), [`c2/index.ts`](../../apps/web/src/components/game/languagebee/data/words/c2/index.ts): legacy level-specific selectors | Filter records by `ageBands`; C1/C2 wrappers require the 14–18 band. Reference search found no production callers for A2/B1/B2/C1; the C2 selector is used by tests. | Yes if called | **D/A.** Deprecate and delegate to the age-independent selector, preserving signatures for one compatibility window if needed. Update C2 tests so they test content, not age eligibility. |
| [`engine/grammarSelect.ts`](../../apps/web/src/components/game/languagebee/engine/grammarSelect.ts): `getGrammarConcepts`, `getGrammarByTarget` | Checks the age-to-CEFR map and then requires each concept’s `ageBands` to include the learner’s exact band. Spanish A1 grammar therefore returns no concepts for 3–5 or 6–7 even though A1 vocabulary is available. | Yes—grammar eligibility | **A.** Select grammar by target language and CEFR. Use age metadata only for presentation choice; do not make an otherwise valid CEFR grammar concept disappear. |
| [`LanguageSelector.tsx`](../../apps/web/src/components/game/languagebee/LanguageSelector.tsx): `LanguageCard` | Displays levels reachable under the age map and “up to your age” copy. | Yes—age ceiling exposed in UI | **A.** Display the learner’s current level, evidence-based next step, or a placement prompt. Remove age-capped labels. |
| [`LanguageBeeLearn.tsx`](../../apps/web/src/components/game/languagebee/LanguageBeeLearn.tsx): `collectConcepts` | Gathers “age-accessible” concepts by calling `getWordsByTarget` across CEFR levels with the age band. | Yes—SR content pool | **A.** Gather the levels available to the learner by progress/placement, without age ceilings; keep age-based SR formats and session length. |
| [`content/beeCafeContent.ts`](../../apps/web/src/components/game/languagebee/content/beeCafeContent.ts): `ScenarioPack.ageBands`, `selectScenarioPack` | Filters candidate scenarios by exact age-band membership as well as target language and CEFR. If no scenario matches, the activity can return null. | Indirectly: may leave a CEFR outcome with no activity | **B** when selecting a genuinely suitable presentation; otherwise a hidden CEFR availability restriction. Keep suitability metadata, author/adapt alternatives, and ensure the same outcome remains teachable. |
| [`types/contentCatalogue.ts`](../../apps/web/src/components/game/languagebee/types/contentCatalogue.ts): `CanDoStatement.ageBands`; Spanish can-do catalogue | Stores intended age bands on can-do statements. Catalogue compliance validates labels; no active CEFR policy should be inferred from the field alone. | Not shown to gate CEFR in the inspected selection path | **B.** Retain as presentation/suitability metadata. Do not use to determine a learner’s CEFR level or erase an outcome. |
| [`types/skillEvidence.ts`](../../apps/web/src/components/game/languagebee/types/skillEvidence.ts): `TaskMeta.ageBands`, `EvidenceRecord.ageBand`; [`engine/taskPackCompliance.ts`](../../apps/web/src/components/game/languagebee/engine/taskPackCompliance.ts) | Tasks carry age bands and Bloom; compliance validates nonempty/valid age tags. The shipped TaskPack registry is empty, so this infrastructure is not proof of an active age-filtered journey. Evidence retains age/Bloom at attempt time. | Not intrinsically; task choice can be filtered | **B/C.** Preserve evidence context and age-appropriate task choice. Verify that every CEFR outcome has an appropriate alternative. Keep safety/evidence rules separate from CEFR access. |
| [`data/sets/index.ts`](../../apps/web/src/components/game/languagebee/data/sets/index.ts): `LANG_SUBSKILL_MIN_AGE` | Declares minimum ages directly for A1–C1 language subskills; reference search found no callers. | No current runtime caller; misleading policy | **D/A.** Remove or deprecate as stale. Do not substitute it for the CEFR map. |
| [`LanguageBeeLevelProgressWidget.tsx`](../../apps/web/src/components/dashboard/widgets/LanguageBeeLevelProgressWidget.tsx), [`ParentDashboard.tsx`](../../apps/web/src/components/dashboard/ParentDashboard.tsx) | Parent widget passes age to `getLevelUpProgress`; an age cap can hide the next CEFR level and make the learner appear “at ceiling.” | Yes—parent-facing progression status | **A.** Remove age from the level view model. Report current/next level and evidence status without implying age-defined ability. |
| [`engine/skillProfile.ts`](../../apps/web/src/components/game/languagebee/engine/skillProfile.ts): `skillAvailability` | Some skills can be marked `notApplicableForAge`; voice can be `notYetAssessable` if unavailable. | Not directly a CEFR level gate; can distort a composite if counted as failure | **B/C.** Preserve genuine developmental/accessibility limits, but exclude “not applicable/not yet assessable” from mastery denominators. Do not treat them as low proficiency. |
| [`domain/worldRegistry.ts`](../../apps/web/src/components/game/languagebee/domain/worldRegistry.ts): `classifyWorld`, `selectWorlds` | Uses age/game/Bloom eligibility, `minAge`, and a separate `minCEFR` floor to decide which worlds are hidden, coming-soon, or playable. | `minAge` gates a game; `minCEFR` gates an activity, not the learner’s CEFR eligibility | **B/C.** Preserve legitimate age/Bloom/game safety. Keep CEFR floors tied to demonstrated progress. Ensure another age-appropriate activity can teach/evidence the same CEFR outcome. |
| [`engine/bloom.ts`](../../apps/web/src/components/game/languagebee/engine/bloom.ts): game eligibility and `isLanguageBloomEvidenceEligible` | Applies age-based Bloom/task rules. CREATE is formative-only for ages 3–7 and can count as evidence from age 8, consistent with the language-module exception. | No CEFR ceiling; it governs task/evidence eligibility | **B/C.** Preserve the age/Bloom and safety contract. Do not route it through CEFR access or infer that a child cannot attain a CEFR level. |
| Age-specific adaptations in [`engine/beeCafe.ts`](../../apps/web/src/components/game/languagebee/engine/beeCafe.ts), [`engine/dailyMission.ts`](../../apps/web/src/components/game/languagebee/engine/dailyMission.ts), [`engine/SREngine.ts`](../../apps/web/src/components/game/languagebee/engine/SREngine.ts), [`engine/feedbackTiming.ts`](../../apps/web/src/components/game/languagebee/engine/feedbackTiming.ts), [`engine/promptTtsPolicy.ts`](../../apps/web/src/components/game/languagebee/engine/promptTtsPolicy.ts), [`engine/reflection/reflectionMode.ts`](../../apps/web/src/components/game/languagebee/engine/reflection/reflectionMode.ts), [`engine/mistakes/garden.ts`](../../apps/web/src/components/game/languagebee/engine/mistakes/garden.ts), and [`engine/mistakes/repair.ts`](../../apps/web/src/components/game/languagebee/engine/mistakes/repair.ts) | Adjust choice/beat counts, mission length, SR formats and queue size, feedback timing, TTS, reflection, and mistake-repair limits. | No, by themselves | **B/C.** Preserve as developmental/safety adaptations. Verify they do not indirectly filter the CEFR content pool. |
| [`types/spacedRepetition.ts`](../../apps/web/src/components/game/languagebee/types/spacedRepetition.ts): `CEFR_RECOMMENDED_MIN_AGE_BAND` | Explicitly documented as a recommendation, not a hard gate. No production references were found; tests assert the values exist. | No active restriction found | **D/B.** Keep only if clearly labeled advisory and never used by access, placement, or progression. |
| [`domain/languageBeeUnlockRepository.ts`](../../apps/web/src/components/game/languagebee/domain/languageBeeUnlockRepository.ts), [`data/sets/index.ts`](../../apps/web/src/components/game/languagebee/data/sets/index.ts): age-keyed game/set progression | Stores or groups game/set unlock information by age band. | Not the target-language CEFR progress store | **D/B.** Preserve unrelated game progression and custom-set compatibility; audit any later use as a CEFR gate separately. |
| [`__tests__/ageBand.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/ageBand.test.ts), [`cefrProgression.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/cefrProgression.test.ts), [`placement.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/placement.test.ts), [`adaptiveLevel.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/adaptiveLevel.test.ts), [`c2Content.compliance.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/c2Content.compliance.test.ts) | Tests currently assert age-based CEFR access, age placement ceilings, promotion caps, or age-limited C2 eligibility. | Yes—the tests encode the coupling | **A.** Replace only those expectations with age-independence assertions. Retain tests for Bloom, accessibility, age-safe presentation, and content-quality requirements. |

### Inventory limitations and caution

The broad search covered LanguageBee implementation paths and relevant content/test directories. Repetitive per-entry metadata is summarized by content group below. Static `ageBands` fields are not proof that the content is filtered at runtime; each selector’s actual use is called out separately. The deprecated level-specific word selectors are still exported even where no production callers were found, so preserve compatibility until callers are checked during implementation.

## 3. Content age metadata and current runtime treatment

### Vocabulary

`LangWord.ageBands` is required metadata produced by `concept4()`. The type comment says “Age bands that should see this word,” but the active [`getWordsByTarget`](../../apps/web/src/components/game/languagebee/data/words/index.ts) selector filters by the age-to-CEFR map, not by each word’s `ageBands`.

| CEFR | Current word content folders / age tags found | Runtime implications |
|---|---|---|
| A1 | Eight topic files under `data/words/a1/`; actual records use `['3-5', '6-7']`. The file comments say `3-5, 5-7`, which does not match the canonical `6-7` band label. | Main selector allows A1 at all defined bands, but the canonical selector still requires an age band and checks the CEFR access map. |
| A2 | Eight topic files under `data/words/a2/`; records use `['6-7', '8-10']`. | Main selector blocks A2 for 3–5. Legacy A2 wrapper filters exact word age tags; no production callers found. |
| B1 | Six topic files under `data/words/b1/`; records use `['8-10', '11-13']`. | Main selector blocks B1 below 8–10. Legacy wrapper filters exact tags; no production callers found. |
| B2 | Five topic files under `data/words/b2/`; records use `['11-13', '14-18']`. | Main selector blocks B2 below 11–13. Legacy wrapper filters exact tags; no production callers found. |
| C1 | Two topic files under `data/words/c1/`; records use `['14-18']`. | Main selector blocks C1 below 14–18; legacy wrapper requires that age band. |
| C2 | Ten topic files under `data/words/c2/`; records use `['14-18']`. | Main selector blocks C2 below 14–18; legacy wrapper requires that age band and has test callers. |

The vocabulary model emits target-language records for English, Spanish, French, and Hindi using the same concept age tags. Do not split the canonical language concepts into age-specific CEFR banks merely to achieve age-appropriate presentation.

### Grammar

`GrammarConcept.ageBands` is explicitly used as a selection filter by `getGrammarConcepts`, in addition to the age-based CEFR ceiling.

| Language/level | Age bands on authored concepts |
|---|---|
| Spanish A1 (8 concepts) | 8–10, 11–13, 14–18 |
| Spanish A2 (8 concepts) | 8–10, 11–13, 14–18 |
| Spanish B1 (4 concepts) | 8–10, 11–13, 14–18 |
| Spanish B2 (4 concepts) | 11–13, 14–18 |
| Spanish C1 (4 concepts) | 14–18 |
| Spanish C2 (4 concepts) | 14–18 |
| French A1 (3 concepts) | 8–10, 11–13, 14–18 |
| English | No English grammar catalogue found in this branch. |
| Hindi | No grammar catalogue found in the inspected LanguageBee grammar barrels. |

These age lists currently hide valid grammar content from some learners. Keep the metadata for suitability/presentation review, but decouple it from CEFR concept selection. If a specific example is unsuitable, choose another example or activity at the same CEFR outcome.

### Other content metadata

- Bee Café `ScenarioPack.ageBands` is a real selector filter. A pack may be excluded even when its target language and CEFR tier fit.
- Spanish `CanDoStatement.ageBands` records intended age bands. The field should remain presentation metadata; it must not establish a CEFR ceiling.
- `TaskMeta.ageBands` is required and task-pack compliance validates it. The shipped `TASK_PACKS` registry is empty; this infrastructure does not establish that production tasks are currently being served by age.
- `LANG_SUBSKILL_MIN_AGE` maps A1–C1 to minimum ages, but no callers were found. `CEFR_RECOMMENDED_MIN_AGE_BAND` is explicitly advisory and has no production callers found.
- No silent metadata deletion is recommended. First establish which age tags mean presentation preference, editorial suitability, or an actual safety constraint; then migrate semantics while retaining old records.

## 4. Target architecture

Use the existing models rather than introducing a generalized learner framework:

| Concern | Existing source | Phase 1 treatment |
|---|---|---|
| Learner identity/profile | Child profile and `ageBand` supplied to LanguageBee | Keep age for the child experience, safety, and presentation. It must not be required by CEFR access functions. Adult profiles are not represented by the current five child age bands; decide separately whether adults are in product scope. |
| Proficiency | `LanguageCEFRProgress` | Keep `currentLevel`, evidence counters, timestamps, and `placementDone`. Do not add age to proficiency state. Preserve its persisted shape/version. |
| Target language | `MultiLangProgressState.activeLanguage` and `languageProgress[target]` | Keep per-target progress. English and Spanish are independent target records. French/Hindi remain supported by existing language types and data. |
| Support language | `MultiLangProgressState.supportLanguage`, `LanguageSessionKey.supportLanguage` | Keep separate from target proficiency. Switching support language does not reset progress. Enforce `supportLanguage !== targetLanguage` at both state transitions. |
| Developmental presentation | Existing `ageBand` props and content tags | Pass only to presentation/task-format selectors. A tag mismatch may select another presentation, never block the CEFR outcome. Avoid a new abstraction until more than one real consumer requires it. |
| Safety/accessibility | Existing Bloom, voice availability, COPPA/GDPR, TTS, and age-adaptation policies | Preserve as independent policies. They can constrain a specific activity or evidence type, not a learner’s CEFR ceiling. |
| Learning evidence | Existing `EvidenceRecord`, skill evidence, local-first repository/sync | Keep age/Bloom as attempt context where required. Associate future evidence with target and support direction. Do not infer CEFR mastery from age or from an unsupported single skill. |

### CEFR access and progression contract

1. **Level catalogue:** A1–C2 are age-independent curriculum levels. A selector may report that a particular language has no authored content for a level, but must not return “unavailable because of age.”
2. **Initial state:** Fresh learners may start at A1 as a safe default independent of age. An optional placement process may recommend a different starting level only from demonstrated evidence.
3. **Placement:** Probe the authored range A1–C2. Use age-adapted task formats and accessible instructions, but the age band does not choose the highest probe or cap the result. A placement probe must have a validated scoring rule; the present quick self-report must not be represented as mastery.
4. **Access versus mastery:** Removing age ceilings does not unlock mastery. Preserve `unlockedLevels` and `currentLevel` as evidence/progression state. Do not populate all six levels merely because they are available to study.
5. **Advancement:** Remove age from `shouldLevelUp`; retain current thresholds for the first compatibility release. Define a later evidence review before claiming whole-level CEFR mastery because current progress is heavily word/accuracy based rather than a multi-skill demonstration.
6. **Practice/review:** Use current level, placement evidence, review state, and authored content. Age may select the task format, session length, or scaffolding.
7. **Returning learners:** Load existing progress without reset or forced re-placement. A change in the learner’s age band must not change their level, unlocks, mastery score, or progress count.
8. **Directions:** Keep target-language progress per target, not support language. Thus `target=es, support=en` and `target=en, support=es` have different target progress naturally. Session/evidence records should retain both language fields; changing support for the same target must not create duplicate proficiency or erase history.
9. **Level-down behaviour:** `shouldLevelDown` currently responds to performance, not age. It may be retained as a practice-focus adjustment, but must not erase historical evidence or imply previously demonstrated proficiency has been lost. Decide whether `currentLevel` is “active study level” or “attained proficiency” before using it as a parent-facing mastery claim.

## 5. Backward compatibility and migration

### Persisted data

- Preserve `languagebee_lang_progress_v1:{profileId}`, `MultiLangProgressState.version: 1`, existing target-language keys, timestamps, and progress fields. This remediation needs no destructive migration.
- Preserve `placementDone` when present. Its absence on legacy records must not cause progress reset or automatic level grants.
- Leave `languagebee_progress_v1:` and the existing session/history repository untouched. Do not rewrite or re-key records because the access policy changes.
- Keep each language’s `currentLevel`, `unlockedLevels`, `wordsAtLevel`, accuracy history, and placement state exactly as stored. Removing age restrictions only removes a ceiling; it does not confer mastery.
- Do not infer language proficiency from the legacy age-keyed game unlock repository. Keep that system separate.
- If an optional direction field is added to new evidence, make it optional for old records and use a deterministic “unknown/not recorded” display for historical evidence. Do not fabricate a support language.

### API and content compatibility

- Prefer adding age-independent canonical selectors and migrating internal callers. Keep old age-accepting signatures temporarily as deprecated wrappers if other modules or consumers rely on them; wrappers must not retain CEFR restrictions.
- Preserve `LangWord.ageBands`, `GrammarConcept.ageBands`, `CanDoStatement.ageBands`, and `TaskMeta.ageBands` while their semantics are reviewed. Do not drop or rewrite content during the code-only phase.
- Keep language unions and catalogue loading for French and Hindi unchanged. Add regression tests for existing data shape, forms, and selection.
- Search found no production callers for several A2–C1 legacy vocabulary wrappers, and no callers for the CEFR age maps outside LanguageBee implementation/tests. Verify once more before removing exports; do not assume indexed “no references” means an undocumented external consumer cannot exist.

## 6. Exact file-level implementation plan

| File(s) | Planned change |
|---|---|
| [`domain/cefr.ts`](../../apps/web/src/components/game/languagebee/domain/cefr.ts) | Keep CEFR order, metadata, ranks, and mastery thresholds. Remove active age access/placement/promotion/default maps and helpers. If compatibility exports remain, deprecate them and make their behaviour incapable of age-gating. |
| [`engine/placement.ts`](../../apps/web/src/components/game/languagebee/engine/placement.ts), [`PlacementCheck.tsx`](../../apps/web/src/components/game/languagebee/PlacementCheck.tsx) | Remove age eligibility and placement ceiling; produce probes from authored CEFR levels. Improve/validate evidence before allowing a high starting level. Keep age only for task presentation. |
| [`engine/adaptiveLevel.ts`](../../apps/web/src/components/game/languagebee/engine/adaptiveLevel.ts) | Change `shouldLevelUp` to depend on progress/evidence only. Do not change mastery thresholds in the same patch unless separately approved. |
| [`domain/multiLangProgressRepository.ts`](../../apps/web/src/components/game/languagebee/domain/multiLangProgressRepository.ts) | Stop passing `ageBand` into CEFR promotion. Preserve the v1 persisted schema and target-keyed progress. Ensure switching target cannot leave support equal to target (for target English, select a valid non-English support). |
| [`engine/levelUpProgress.ts`](../../apps/web/src/components/game/languagebee/engine/levelUpProgress.ts), [`engine/practiceFocus.ts`](../../apps/web/src/components/game/languagebee/engine/practiceFocus.ts) | Derive next level/practice levels from progress and authored content, not age ceilings. Keep age-specific activity formatting outside these helpers. |
| [`data/words/index.ts`](../../apps/web/src/components/game/languagebee/data/words/index.ts) | Remove age from CEFR-level eligibility. Provide a compatibility path for existing age-accepting callers while clearly separating presentation filtering. |
| [`engine/grammarSelect.ts`](../../apps/web/src/components/game/languagebee/engine/grammarSelect.ts) | Select by target language and CEFR. Do not filter concepts by `ageBands`; keep presentation variation separate. Ensure French remains selectable and English/Hindi absence is reported as missing content, not age denial. |
| [`LanguageSelector.tsx`](../../apps/web/src/components/game/languagebee/LanguageSelector.tsx), [`LanguageBeeLearn.tsx`](../../apps/web/src/components/game/languagebee/LanguageBeeLearn.tsx) | Remove “up to your age” and age-limited concept gathering. Show progress/placement state; keep age-specific SR presentation. |
| [`LanguageBee.tsx`](../../apps/web/src/components/game/languagebee/LanguageBee.tsx) | Keep age in `LanguageSessionKey` and age-sensitive child UI. Stop routing age into placement/progression eligibility. Preserve current local persistence and target progress. |
| [`content/beeCafeContent.ts`](../../apps/web/src/components/game/languagebee/content/beeCafeContent.ts), [`engine/taskPackCompliance.ts`](../../apps/web/src/components/game/languagebee/engine/taskPackCompliance.ts), [`types/contentCatalogue.ts`](../../apps/web/src/components/game/languagebee/types/contentCatalogue.ts), [`types/taskPack.ts`](../../apps/web/src/components/game/languagebee/types/taskPack.ts), [`types/skillEvidence.ts`](../../apps/web/src/components/game/languagebee/types/skillEvidence.ts) | Preserve metadata. Clarify age tags as presentation suitability; ensure an age-filtered pack does not remove a CEFR outcome. Add optional support-language evidence metadata only if required by the direction contract. |
| [`data/words/a1/index.ts`](../../apps/web/src/components/game/languagebee/data/words/a1/index.ts), [`data/words/a2/index.ts`](../../apps/web/src/components/game/languagebee/data/words/a2/index.ts), [`data/words/b1/index.ts`](../../apps/web/src/components/game/languagebee/data/words/b1/index.ts), [`data/words/b2/index.ts`](../../apps/web/src/components/game/languagebee/data/words/b2/index.ts), [`data/words/c1/index.ts`](../../apps/web/src/components/game/languagebee/data/words/c1/index.ts), [`data/words/c2/index.ts`](../../apps/web/src/components/game/languagebee/data/words/c2/index.ts) | Keep the A1 behavior. Deprecate or delegate unused level-specific age-filtering wrappers so a future caller cannot reintroduce the gate. |
| [`data/sets/index.ts`](../../apps/web/src/components/game/languagebee/data/sets/index.ts), [`types/spacedRepetition.ts`](../../apps/web/src/components/game/languagebee/types/spacedRepetition.ts) | Remove/deprecate unused age-as-CEFR minimum constants after call-site verification. Retain explicitly advisory data only if it is not used as a gate. |
| [`domain/worldRegistry.ts`](../../apps/web/src/components/game/languagebee/domain/worldRegistry.ts), [`engine/bloom.ts`](../../apps/web/src/components/game/languagebee/engine/bloom.ts), age-specific presentation engines | No broad removal. Preserve real task/Bloom/accessibility restrictions and ensure they do not determine CEFR access or advancement. |
| [`LanguageBeeLevelProgressWidget.tsx`](../../apps/web/src/components/dashboard/widgets/LanguageBeeLevelProgressWidget.tsx), [`ParentDashboard.tsx`](../../apps/web/src/components/dashboard/ParentDashboard.tsx) | Remove age from CEFR status calculation. Keep parent progress target-language-specific and distinguish evidence from practice/placement. |

### No new production abstraction required

Existing `LanguageCEFRProgress`, `MultiLangProgressState`, `LanguageSessionKey`, and content types can support this change. A new generic learner/presentation framework is not justified for Phase 1. Add an optional presentation-variant field only if content review demonstrates a concrete need that the existing `ageBands` cannot express.

## 7. Tests to update and add

### Existing tests to update

| Test file | Required test changes |
|---|---|
| [`__tests__/ageBand.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/ageBand.test.ts) | Remove age-to-CEFR ceiling expectations. Keep age-boundary tests for Bloom, TTS, feedback, choice/session limits, and other legitimate presentation/safety adaptations. |
| [`__tests__/cefrProgression.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/cefrProgression.test.ts) | Replace access/placement/promotion map assertions with age-independent A1–C2 availability and evidence-based progression. |
| [`__tests__/placement.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/placement.test.ts) | Test placement for every age band; probes are not capped by age; placement result depends on demonstrated responses; age changes presentation only. |
| [`__tests__/adaptiveLevel.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/adaptiveLevel.test.ts) | Remove age parameter from promotion logic and prove identical evidence produces identical promotion decisions. Preserve thresholds and non-punitive behavior. |
| [`__tests__/practiceFocus.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/practiceFocus.test.ts) | Prove selectable CEFR practice levels come from progress/evidence, not age. |
| [`__tests__/grammarSelect.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/grammarSelect.test.ts) | Prove a matching grammar concept is selected at the same CEFR level across ages; retain target-language isolation and test French compatibility. |
| [`__tests__/c2Content.compliance.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/c2Content.compliance.test.ts) | Remove the C2-age-band partition as an eligibility assertion. Keep C2 content quality, localization, age-safe presentation, and evidence requirements. |
| [`__tests__/languageMode.test.ts`](../../apps/web/src/components/game/languagebee/__tests__/languageMode.test.ts) | Add target-switch tests for both EN/ES directions and assert support never equals target, including the target-English fallback edge. |
| [`apps/web/src/components/dashboard/__tests__/LanguageBeeLevelProgressWidget.test.tsx`](../../apps/web/src/components/dashboard/__tests__/LanguageBeeLevelProgressWidget.test.tsx) | Same stored progress must report the same next CEFR level for different age bands. |

### Focused new coverage

Add a small age-independent selector integration suite only if existing word/grammar selector tests do not provide the coverage:

- For each of the five child age bands, a request for the same target/CEFR returns the same authored learning outcomes.
- A1 vocabulary and available grammar remain selectable at every age band; missing language content is reported as missing content, not age-ineligible.
- C1 and C2 selectors can return authored content at every age band, while current/unlocked level remains unchanged until evidence supports it.
- Presentation variants may change example/theme/format while preserving target language, CEFR, and can-do outcome identity.
- French and Hindi vocabulary still load; French grammar selection remains intact; unsupported English/Hindi grammar is not disguised as an age restriction.
- Existing v1 storage records load unchanged; changing age band does not alter current level, unlocks, or counters.
- Age/Bloom safety tests still prevent ineligible tasks/evidence (including the formative CREATE rule for younger learners).

## 8. Acceptance criteria

1. For the same target language, CEFR level, progress, and authored content, changing age band does not change CEFR access.
2. Every age band can select authored A1–C2 vocabulary and grammar when that language/level content exists.
3. Placement eligibility, probe ceiling, and recommended starting level do not depend on age.
4. Two learners of different ages with identical evidence receive the same CEFR promotion decision.
5. Access to study a level does not grant mastery, unlocks, or parent-facing “can do” claims without evidence.
6. A presentation adaptation can alter theme, reading support, choices, TTS, or task format while preserving CEFR outcome and evidence identity.
7. Age-appropriate safety, Bloom, privacy, accessibility, and task eligibility remain enforced independently of CEFR.
8. Target progress remains per target language; changing support language does not reset it. Target and support are never equal after initialization or switching.
9. Existing v1 progress, historical sessions, French/Hindi data, and existing session IDs continue to load without destructive migration.
10. Parent reporting no longer describes an age-defined CEFR ceiling and does not present placement or practice counts as mastery.

## 9. Risks and unresolved product decisions

1. **C2 placement standard:** Should an age-independent diagnostic ever place a learner directly at C2? Recommendation: allow only with robust multi-skill evidence; do not preserve the current age-specific C2 cap as a proxy for diagnostic reliability.
2. **Placement validity:** The current quick placement is described as a short self-report. Decide whether it can establish a starting point only, or whether it has enough evidence to update `unlockedLevels`. Never equate “starting level” with proven mastery.
3. **Meaning of `currentLevel`:** It is both the current learning level and a parent-facing progress signal. Decide whether it represents active study focus or a demonstrated CEFR attainment. Preserve historical evidence if adaptive practice steps down.
4. **Age tags and adults:** Existing age-band unions cover child bands through 14–18, not adults. If adult learners are in scope, use an optional presentation context rather than inventing an adult age band solely for CEFR access.
5. **Age-specific content suitability:** Current C1/C2 topics often carry only 14–18 tags. Review whether the concepts/outcomes can be taught with suitable presentation variants for younger learners. A lack of suitable presentation must not be described as a CEFR ceiling.
6. **Skill evidence quality:** Existing promotion inputs are word counts and recent session accuracy. Decide whether those are sufficient for level advancement or whether listening, reading, speaking, writing, interaction, and retention evidence are required before making CEFR claims.
7. **Support-language equality:** `switchActiveLanguage` preserves support language. When target changes to English while support is already English, the invariant can fail. The fallback in `setSupportLanguage` is also English, so target-English needs a distinct valid fallback/selection rule.
8. **Legacy exports:** Age access constants are re-exported from the LanguageBee type barrel. Confirm external consumers before removing them; retain only a clearly deprecated bridge if needed.
9. **Task coverage:** Age filtering in Bee Café can leave no scenario for a CEFR tier. The remediation must not simply disable the filter without reviewing safety and presentation suitability.

## 10. Effort estimate

Engineering estimate for the Phase 1 code change, excluding the broader A1–C2 curriculum authoring:

| Work | Estimate |
|---|---:|
| Remove central access/placement/promotion ceilings and update pure engines | 2–3 engineer-days |
| Migrate word/grammar/SR selectors and LanguageBee/selector/home call sites | 2–3 engineer-days |
| Update parent progress display, compatibility shims, and direction invariant | 1–2 engineer-days |
| Focused tests and regression across Bloom, French/Hindi, existing storage, and child UI | 2–3 engineer-days |
| Editorial review of existing age-band metadata and C1/C2 presentation suitability | 2–5 reviewer-days |

**Total:** approximately **7–11 engineering days**, plus **2–5 content/pedagogy review days**. This assumes no schema migration, no new generic framework, and no full rewrite of placement or CEFR mastery. A richer multi-skill CEFR evidence model is a separate, larger decision.

## Conclusion

The core defect is centralized but widely consumed: age-band access maps currently control content selectors, placement, promotion, practice focus, language-picker messaging, and parent reporting. Remove that CEFR dependency first while retaining age-aware presentation and safety policies. Keep v1 target-language progress unchanged, require evidence for placement/progression, and make support language a separate session/evidence dimension. This gives LanguageBee an age-independent CEFR foundation without discarding existing learner progress or French/Hindi compatibility.
