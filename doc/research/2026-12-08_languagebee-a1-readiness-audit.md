# PequeMente — LanguageBee A1 Implementation Readiness Audit

**Audit date:** 2026-12-08
**Scope:** English support → Spanish target; Spanish support → English target
**Method:** Read-only source and research-blueprint inspection. No source, test, content, or migration files were changed. No test suite was run.

## Executive findings

1. The repository has **64 loaded A1 neutral vocabulary concepts**, not 70. Each produces English and Spanish `LangWord` records, so both target forms exist for all 64. The existing [cross-audit blueprint](./2026-12-08_languagebee-cefr-cross-audit-reconciliation.md) reports 70 A1 concepts; its own counting method is concept-call count. The current [A1 barrel](../../apps/web/src/components/game/languagebee/data/words/a1/index.ts) and its eight imported topic files each contain eight concepts (64 total). The higher grep match count includes helper and documentation references, not extra concept records.
2. Spanish has eight A1 grammar concepts and 80 practice items (10 each). No English grammar catalogue exists; the selector returns no English grammar content.
3. There is useful bilingual content and infrastructure: 64 bilingual concept records, three A1 Bee Café packs, a Spanish can-do catalogue and cast, `TaskPack` types/compliance, an on-device STT adapter, reflection, and a separate SR-based Learn preview. But `TASK_PACKS` is empty and the TaskPack helpers have no production consumer.
4. The full LanguageBee component is reachable directly from `/languagebee-v2` (a preview) and by manifest from the `/play-v2` host. The manifest-to-host props do not match, so the latter path is not a verified working product route. `/languagebee-test` is an E2E harness, not a complete learner journey.
5. The first direction (English support → Spanish target) has one E2E spec. No reverse-direction E2E spec was found. The reverse vocabulary path is plausible when Spanish is explicitly selected as support, but changing target from the default Spanish to English leaves English as support, making target and support identical. The session type documents that they must differ, but the transition does not enforce it.
6. The current Play flow records per-target local progress and basic local session history, and stores Mistake Garden events in IndexedDB. Its immediate “review words” are not a scheduled SR queue. A separate Learn preview uses `SRRepository`; it is not integrated into the main LanguageBee home/game flow.
7. A skill-evidence schema, repository, sync queue, API, and migration exist, but the main LanguageBee game does not generate or record `EvidenceRecord`s. Parent UI shows target-language CEFR progress and recent sessions, not direction-keyed skill evidence.
8. A first complete A1 journey needs a small orchestration/content slice, not a new platform. The minimum launch bar also includes the module prop adapter, support/target invariant, English grammar, missing stage content/runner, evidence/SR integration, and tests for both directions.

## 1. Active runtime architecture

### Route map

```text
AppRoutes
├── /play-v2
│   └── ThinkFeelGameViewV2
│       ├── imports loadAllModules → ModuleRegistry
│       ├── HomeHub → select moduleId "languagebee"
│       └── ModuleRenderer → languageBeeManifest → lazy LanguageBee
│           ⚠ Host props do not match LanguageBeeProps (see below).
├── /languagebee-v2
│   └── LanguageBeeHomeV2Preview → LanguageBee directly
│       └── Correctly supplies childName, ageBand, uiLang, onExit.
├── /languagebee-test
│   └── LanguageBeeTestHarness → one selected game directly
│       └── Dev/test-only; does not exercise the full LanguageBee shell.
└── /languagebee-learn
    └── LanguageBeeLearnPreview → separate SR Learn prototype.
```

`/play` and `/play/:slug` are shared/static-game routes, not the LanguageBee React runtime. The manifest field `route: 'languagebee'` is registry metadata; it does not define a standalone `/languagebee` React route.

Relevant sources: [App.tsx](../../apps/web/src/App.tsx), [ThinkFeelGameView.v2.tsx](../../apps/web/src/components/game/ThinkFeelGameView.v2.tsx), [loadAllModules.ts](../../apps/web/src/components/game/_platform/registry/loadAllModules.ts), [HomeHub.tsx](../../apps/web/src/platform/home/HomeHub.tsx), [ModuleRenderer.tsx](../../apps/web/src/runtime/ModuleRenderer.tsx), [manifest.ts](../../apps/web/src/components/game/languagebee/manifest.ts), [LanguageBeeHomeV2Preview.tsx](../../apps/web/src/pages/LanguageBeeHomeV2Preview.tsx), [LanguageBeeTestHarness.tsx](../../apps/web/src/pages/LanguageBeeTestHarness.tsx), and [LanguageBeeLearnPreview.tsx](../../apps/web/src/pages/LanguageBeeLearnPreview.tsx).

### Host integration defect (inferred from current code)

`ModuleRenderer` supplies `profileId`, `playerName`, `playerAge`, `language`, `onComplete`, and `onQuit` as `GameModuleProps`. `LanguageBee` requires `profileId`, `childName`, `ageBand`, `onExit`, and optional `uiLang`. The manifest casts `LanguageBee` to `ComponentType<GameModuleProps>` but does not adapt those names; `ModuleRenderer` renders that component directly. Consequently, `/play-v2` → LanguageBee passes no `ageBand`, `childName`, or `onExit`. This is a source-level integration finding, not a browser-verified failure. The direct preview wrapper passes the expected props.

### Runtime data flow

| Stage | Current function/type and data flow | Status |
|---|---|---|
| Initialization | `LanguageBee` loads legacy progress, unlock state, and `MultiLangProgressState` through `BrowserLocalStorageAdapter`; a fresh state defaults to target `es`, support `en`. | Active in direct preview; host path has the prop mismatch above. |
| Target/support selection | `handleLanguageChange` calls `switchActiveLanguage`; `handleSupportLanguageChange` calls `setSupportLanguage`. `LanguageSessionKey` carries `language` (target) and `supportLanguage` separately. | Both controls exist; target switch does not normalize support. |
| Vocabulary | Game components pass `sessionKey.language`, CEFR, and age band to `getWordsByTarget`; returned `LangWord.target` is the answer and `translations[supportLanguage]`/localized definition is the hint. | Target selection is data-driven for `en` and `es`. |
| Grammar | `LanguageBee` routes `sentence-builder` to `GrammarGame`; it obtains items through `getGrammarByTarget` → `getGrammarConcepts`. | Spanish is populated. English selector returns an empty list. Harness game list omits `sentence-builder`. |
| Game routing | `LanguageBee` routes flashcard, meaning-to-word, sentence-to-word, pronunciation, emotion-matching, mixed-practice, Bee Café, and sentence-builder. Other `LanguageGameType` names fall through to “coming soon.” | Eight routed cases; the type/name map also contains `timed-practice`, `rewrite-tone`, and `argument-debate`, which have no cases here. |
| Answer evaluation | Games create `QuestionResult`s with `qualityRank` (0 best, 3 needs practice); flashcard preserves deprecated `isCorrect`. `handleGameComplete` counts only rank 0 for level progress. | Active for routed games; not equivalent to a cross-skill assessment. |
| Mistake recording | `handleGameComplete` passes each result’s `wordId`, `qualityRank`, and `mistakeType` to `recordSessionMistakes(offlineKv, …)` with `targetLanguage`; Mistake Garden reads/repairs the same store. | Active, offline-first, but keyed by target language rather than the complete support/target pair. |
| Spaced repetition | Main Play calls `buildReviewWords` to show immediate revisit suggestions. `updateScheduleAfterPractice` has no caller. Separately, `/languagebee-learn` uses `SRRepository.buildSession` and `recordSessionResults` through `LearnSessionRunner`. | Scheduled retrieval exists in the separate preview branch; it is not wired into the main Play flow. |
| Evidence generation | `EvidenceRecord`, `evidenceEngine`, `evidenceRepository`, SyncQueue replay, and `/api/languagebee-evidence` exist. No active LanguageBee game call to `recordEvidence`/`recordSkillEvidence` was found. | Infrastructure only; not generated from the main journey. |
| Progress/session persistence | `recordGameSession` and `recordLangSession` save via the local storage adapter. `recordSessionMistakes` uses `offlineKv`. `UnifiedSessionService.saveSession` stores the session in its local `UNIFIED_SESSIONS_KEY`; the LanguageBee caller supplies target language/level but not support language. | Local state is active; a server session API/service exists separately but is not called by this Play completion path. |
| Reflection | `persistThenReflect` saves the unified session before applying `shouldReflect`; `ReflectionStep` is conditional on age/session cadence. Metadata is saved locally and free-text reflection goes through the reflection service. | Active, but not a reflection step after every game. |
| Parent reporting | `ParentDashboard` renders `LanguageBeeLevelProgressWidget`, which reads `MultiLangProgressState` from browser storage; recent activity reads local unified sessions. | Target-language level and session summaries are visible. No support direction or per-skill evidence is shown. |

Primary runtime sources: [LanguageBee.tsx](../../apps/web/src/components/game/languagebee/LanguageBee.tsx), [languageBeeLanguage.ts](../../apps/web/src/components/game/languagebee/types/languageBeeLanguage.ts), [multiLangProgressRepository.ts](../../apps/web/src/components/game/languagebee/domain/multiLangProgressRepository.ts), [words/index.ts](../../apps/web/src/components/game/languagebee/data/words/index.ts), [grammarSelect.ts](../../apps/web/src/components/game/languagebee/engine/grammarSelect.ts), [mistakeRepository.ts](../../apps/web/src/components/game/languagebee/domain/mistakeRepository.ts), [reviewWords.ts](../../apps/web/src/components/game/languagebee/engine/reviewWords.ts), [srRepository.ts](../../apps/web/src/components/game/languagebee/domain/srRepository.ts), [evidenceRepository.ts](../../apps/web/src/components/game/languagebee/domain/evidenceRepository.ts), [skillEvidence.ts](../../apps/web/src/components/game/languagebee/types/skillEvidence.ts), [UnifiedSessionService.ts](../../apps/web/src/services/game/UnifiedSessionService.ts), [LanguageBeeLevelProgressWidget.tsx](../../apps/web/src/components/dashboard/widgets/LanguageBeeLevelProgressWidget.tsx), and [ParentDashboard.tsx](../../apps/web/src/components/dashboard/ParentDashboard.tsx).

### Spaced-repetition and evidence boundary

The main Play completion path persists progress and immediate revisit words, but does not call `SREngine`/`SRRepository` to schedule a future due date. The legacy `spacedRepetitionService` and schedule API exist, but `updateScheduleAfterPractice` has no caller. The SR-based `/languagebee-learn` preview is a separate path and its `SRRepository` is keyed by profile and target language.

The evidence path is likewise split: `recordEvidence` is designed to persist locally then queue cloud sync, and server validation/storage are present, but the main gameplay completion does not invoke it. `EvidenceRecord` includes target language, skill, CEFR, task and quality metadata, but not support language.

## 2. A1 vocabulary inventory

### Count and identity reconciliation

The loaded [A1 word barrel](../../apps/web/src/components/game/languagebee/data/words/a1/index.ts) imports eight topic arrays. Each array has eight `concept4()` calls. The resulting total is **64 neutral concepts**, each expanded to IDs `${baseId}-en`, `${baseId}-es`, `${baseId}-fr`, and `${baseId}-hi` by [helpers.ts](../../apps/web/src/components/game/languagebee/data/words/a1/helpers.ts). The source barrel explicitly says 64 concepts / 256 entries.

The prior blueprint reports 70 A1 concepts and says it counts `concept4()` calls. In the current A1 directory, the 70 raw text matches include five helper/comment references and one barrel instruction; only 64 are actual concept records. This audit therefore treats 64 as the current loaded inventory and 70 as an unresolved blueprint/source discrepancy—not as six missing IDs that can be inferred.

For **every row** below:

- The stable neutral ID is the `baseId`; generated target IDs append `-en` and `-es`.
- `cefrLevel` is `A1`; `ageBands` is `['3-5', '6-7']`; the topic is the table’s topic.
- Both English and Spanish word forms exist. The shared definition contains English and Spanish text (the factory schema also requires French and Hindi); no `exampleSentence` is authored in the A1 word files.
- The forms are in the A1 barrel and are selectable by target-based games. This means pool availability, not proof that every row has already been played.
- The files carry no per-concept translation-review/publication status. Forms look mostly plausible in a spot check, but no linguistic certification is claimed. Regional variation is not represented. Review points include `plátano` (regional use), `maestro` as the sole teacher form, and family definitions that assume biological parenthood/caregiving.

The selector `getWordsByTarget` enforces level access but does not filter each `LangWord.ageBands`; the A1 data is tagged only for ages 3–7 while the CEFR gate can admit older A1 learners. This makes authored age eligibility advisory rather than enforced on this path. Do not silently broaden those tags; review/author age-appropriate use for older beginners.

| Topic | Stable concept ID | English | Spanish |
|---|---|---|---|
| colours | `a1-colour-red` | red | rojo |
| colours | `a1-colour-blue` | blue | azul |
| colours | `a1-colour-yellow` | yellow | amarillo |
| colours | `a1-colour-green` | green | verde |
| colours | `a1-colour-white` | white | blanco |
| colours | `a1-colour-black` | black | negro |
| colours | `a1-colour-orange` | orange | naranja |
| colours | `a1-colour-pink` | pink | rosa |
| numbers | `a1-num-one` | one | uno |
| numbers | `a1-num-two` | two | dos |
| numbers | `a1-num-three` | three | tres |
| numbers | `a1-num-four` | four | cuatro |
| numbers | `a1-num-five` | five | cinco |
| numbers | `a1-num-six` | six | seis |
| numbers | `a1-num-seven` | seven | siete |
| numbers | `a1-num-eight` | eight | ocho |
| animals | `a1-animal-cat` | cat | gato |
| animals | `a1-animal-dog` | dog | perro |
| animals | `a1-animal-bird` | bird | pájaro |
| animals | `a1-animal-fish` | fish | pez |
| animals | `a1-animal-rabbit` | rabbit | conejo |
| animals | `a1-animal-elephant` | elephant | elefante |
| animals | `a1-animal-lion` | lion | león |
| animals | `a1-animal-butterfly` | butterfly | mariposa |
| family | `a1-family-mother` | mother | madre |
| family | `a1-family-father` | father | padre |
| family | `a1-family-sister` | sister | hermana |
| family | `a1-family-brother` | brother | hermano |
| family | `a1-family-grandmother` | grandmother | abuela |
| family | `a1-family-grandfather` | grandfather | abuelo |
| family | `a1-family-baby` | baby | bebé |
| family | `a1-family-family` | family | familia |
| greetings | `a1-greet-hello` | hello | hola |
| greetings | `a1-greet-goodbye` | goodbye | adiós |
| greetings | `a1-greet-please` | please | por favor |
| greetings | `a1-greet-thankyou` | thank you | gracias |
| greetings | `a1-greet-sorry` | sorry | lo siento |
| greetings | `a1-greet-yes` | yes | sí |
| greetings | `a1-greet-no` | no | no |
| greetings | `a1-greet-goodmorning` | good morning | buenos días |
| body | `a1-body-head` | head | cabeza |
| body | `a1-body-hand` | hand | mano |
| body | `a1-body-eye` | eye | ojo |
| body | `a1-body-ear` | ear | oreja |
| body | `a1-body-mouth` | mouth | boca |
| body | `a1-body-nose` | nose | nariz |
| body | `a1-body-foot` | foot | pie |
| body | `a1-body-leg` | leg | pierna |
| classroom | `a1-class-book` | book | libro |
| classroom | `a1-class-pencil` | pencil | lápiz |
| classroom | `a1-class-school` | school | escuela |
| classroom | `a1-class-teacher` | teacher | maestro |
| classroom | `a1-class-chair` | chair | silla |
| classroom | `a1-class-table` | table | mesa |
| classroom | `a1-class-bag` | bag | mochila |
| classroom | `a1-class-pen` | pen | bolígrafo |
| food-basics | `a1-food-apple` | apple | manzana |
| food-basics | `a1-food-banana` | banana | plátano |
| food-basics | `a1-food-milk` | milk | leche |
| food-basics | `a1-food-water` | water | agua |
| food-basics | `a1-food-bread` | bread | pan |
| food-basics | `a1-food-rice` | rice | arroz |
| food-basics | `a1-food-egg` | egg | huevo |
| food-basics | `a1-food-orange` | orange | naranja |

## 3. Grammar, scenarios, and other A1 assets

### Spanish grammar

The eight current A1 files under [Spanish grammar data](../../apps/web/src/components/game/languagebee/data/grammar/es/a1/) are all `targetLanguage: 'es'`, `cefr: 'A1'`, and age-tagged `8-10`, `11-13`, `14-18`. The eight concepts each contain 10 practice items (80 total):

| Stable concept ID | Topic | Practice |
|---|---|---:|
| `grammar-es-a1-articles` | articles | 10 |
| `grammar-es-a1-basic-questions` | basic questions | 10 |
| `grammar-es-a1-gender-agreement` | gender agreement | 10 |
| `grammar-es-a1-irregular-verbs-present` | irregular present verbs | 10 |
| `grammar-es-a1-negation` | negation | 10 |
| `grammar-es-a1-present-simple` | present simple | 10 |
| `grammar-es-a1-pronouns` | pronouns | 10 |
| `grammar-es-a1-ser-estar` | ser/estar | 10 |

Items contain support-localized prompts/glosses and choice/distractor answers. Grammar concepts also have authored example sentences. They are grammar practice data, not a bilingual reading/listening curriculum.

### English grammar — inspected independently

There is no English grammar data barrel. `conceptsForLanguage()` returns Spanish and French catalogues, then `[]` for English. English target A1 therefore gets no GrammarGame concepts/items. Do not copy the Spanish list mechanically: an English A1 set needs its own authored scope (for example English articles/plurals, subject pronouns and *be*, present-simple forms, and question/negative patterns) reviewed against English CEFR progression.

### Bee Café

The [Bee Café catalog](../../apps/web/src/components/game/languagebee/content/beeCafeContent.ts) has five packs overall. Three are A1 and are authored with `en` and `es` fields for target phrases and support narration:

| Pack | Scenario |
|---|---|
| `cafe-order` | greeting, ordering cocoa, customizing, thanking |
| `school-pencil` | asking for and receiving a pencil, thanking |
| `birthday-gift` | greeting, giving a gift, thanking the host |

`buildBeeCafeScenario(target, support, options)` selects by target, CEFR, age band, and optional context; `toScenario` chooses prompt/reaction in the support language and phrase in the target language. This is reusable scripted contextual-choice dialogue, not open conversation, free speaking, or an authored audio/listening test.

### Sentence, reading, listening, and authored task data

- `LangWord.target.exampleSentence` is optional and `SentenceToWordGame` uses it for a cloze, but none of the 64 A1 word entries supplies one. It falls back to a blank plus definition. This is not sentence construction.
- Spanish grammar examples/practice provide target-language sentences and multiple-choice cloze practice. They do not provide English-target grammar.
- The [TaskPack registry](../../apps/web/src/components/game/languagebee/content/taskPacks.ts) has `TASK_PACKS = []`; `taskPacksFor`/`playableTasks` are not called by production gameplay. The schema and compliance functions are infrastructure only.
- There is one Spanish can-do catalogue with 26 A1 statements, described in source as draft/awaiting native-teacher review, and one Spanish cast with draft status. There is no English can-do catalogue or cast.
- Reading/listening fixtures found under the LanguageBee test fixtures are test data, not an active authored content pack.

### Pronunciation

`PronunciationGame` uses `speakText` with the target locale and the app’s `OnDeviceWebSpeechSTTAdapter`. The adapter requires `processLocally` support and sets it to `true`; it checks availability and has a preparation path. This is real speech practice capability, but coverage depends on the device/browser locale.

There is a scoring defect to address before using voice attempts as evidence: `decideSpeechAttempt()` returns `countsAsEvidence: false` for an unconfident match, but `PronunciationGame` ignores that property and still creates a rank-0 result when its text/phonetic comparison matches. `LanguageBee.handleGameComplete` then counts rank 0 toward CEFR progress. Low-confidence matches can therefore advance progress despite the intended “not evidence” rule. No cross-layer test was found for this case.

## 4. Directional compatibility matrix

| Capability | English support → Spanish target | Spanish support → English target | Evidence / gap |
|---|---|---|---|
| Word identity and forms | `baseId-es` target + `translations.en` support | `baseId-en` target + `translations.es` support | Both forms are generated by `concept4()`. |
| Flashcard selection | Target selector returns Spanish; prompt uses English support | Target selector returns English; prompt uses Spanish support **only if support is explicitly set to `es`** | `FlashcardGame` has an English-target branch; E2E covers only EN→ES. |
| Target/support validity | Default `es/en` is valid | Default target switch `es→en` leaves `en/en` | `switchActiveLanguage` preserves support; `setSupportLanguage` falls back to `'en'` even when target is English. |
| Grammar | Spanish A1 concepts available at 8+ | Empty grammar selector for English | `conceptsForLanguage('en')` returns `[]`; English grammar data missing. |
| Bee Café | A1 `es` phrases with `en` narration | A1 `en` phrases with `es` narration | Pack materializer supports both; three A1 bilingual packs. |
| Sentence/context | A1 word examples absent, so vocab cloze falls back to definitions | Same | No free sentence construction; Spanish grammar choice items are target-specific. |
| Pronunciation | Spanish target locale if available | English target locale if available | Same component/adapter; low-confidence result can still count rank 0. |
| Mistakes and progress | Target `es` key | Target `en` key | The two specified directions do not collide because targets differ. Support language is not stored; same target with another support language would merge. |
| Scheduled retrieval | Main Play does not schedule SR | Same | Separate Learn preview keys SR by target, not support. |
| Evidence/reporting | Session says target `es` only | Session says target `en` only | No support direction in session metadata or `EvidenceRecord`; evidence generation is not wired to main Play. |
| Tests | E2E asserts English prompt, Spanish choices, shame-free advancement | No matching E2E spec found | Reverse is code-level inference only, not verified behavior. |

Existing [language-mode tests](../../apps/web/src/components/game/languagebee/__tests__/languageMode.test.ts) assert that switching the target leaves support language unchanged and test the equal-language fallback only for target Spanish. They do not cover the English-target/equal-support edge. The only directional E2E source found is [en-to-es.spec.ts](../../e2e/languagebee/en-to-es.spec.ts), which drives the test harness rather than the full lesson shell.

## 5. Existing versus missing learning stages

| Learning stage | Existing component/content | Active runtime? | Reusable? | Missing work |
|---|---|---:|---:|---|
| Introduction | LanguageBee home and placement probe | Yes in direct preview | Yes | Make an A1 journey goal/context explicit; fix the module host adapter. |
| Vocabulary | `LangWord`, A1 barrel, Flashcard/Meaning-to-Word | Yes | Yes | Resolve 64-vs-70 scope; translation/editorial review; age eligibility enforcement. |
| Contextual meaning | Bee Café A1 scenarios | Yes when selected | Yes | More varied A1 contexts; review age/variety and support-language copy. |
| Grammar discovery | `GrammarGame`, Spanish `GrammarConcept` | Spanish only | Yes | Author independent English A1 grammar; ensure both targets route into it. |
| Sentence construction | `SentenceToWordGame` cloze; grammar choices | Partial recognition only | Reuse as scaffold | Add an actual controlled construction task (e.g. word ordering); A1 sentence examples are absent. |
| Listening | Browser TTS / speech prompt | No authored listening task | TTS adapter reusable | Add short scripted comprehension prompts and a task renderer; test age policy. |
| Reading | Grammar example strings and optional word cloze | Partial, no A1 word examples | Reuse selectors and text fields | Add short age-reviewed target-language text with a comprehension response. |
| Speaking | `PronunciationGame` + local STT adapter | Yes for single-word speech | Reusable after scoring fix | Add a short phrase response; gate evidence on recognition confidence. |
| Conversation | Bee Café scripted choice exchange | Partial | Yes | Not open speech; add a short supported turn-taking task if required by journey scope. |
| Writing | No active writing game/task | No | `TaskPack` supports text response metadata | Add controlled written sentence construction and deterministic, non-AI scoring. |
| Retrieval | Main Play immediate revisit words; Learn preview uses SRRepository | Preview only for scheduled SR | Reuse `SREngine`/`LearnSessionRunner` | Integrate SR into the main journey without a second scheduler. |
| Reflection | `ReflectionStep`, `shouldReflect`, reflection service | Yes, cadence-gated | Yes | Ensure the first complete journey gets a reflection stage and it survives persistence failures appropriately. |
| Assessment | Per-game `qualityRank` and adaptive CEFR level | Partial | Reuse rank/evidence primitives | Add cross-skill task evidence; fix low-confidence voice promotion. |
| Parent evidence | Local CEFR level widget and session history | Yes, local summary | Reuse dashboard | Add direction-aware skill evidence and make the source/sync contract explicit. |

## 6. Smallest implementation plan

### Reuse unchanged where possible

- Keep the neutral concept/legacy form model: [LangWord and language types](../../apps/web/src/components/game/languagebee/types/languageBeeLanguage.ts), [concept4](../../apps/web/src/components/game/languagebee/data/words/a1/helpers.ts), and the generated `${baseId}-en`/`${baseId}-es` IDs.
- Reuse the loaded A1 vocabulary entries for a first reviewed slice; do not duplicate them as separate English and Spanish banks.
- Reuse [Spanish A1 grammar data](../../apps/web/src/components/game/languagebee/data/grammar/es/a1/), the [GrammarConcept schema](../../apps/web/src/components/game/languagebee/types/languageBeeGrammar.ts), and the grammar game.
- Reuse the bilingual [Bee Café ScenarioPack selector/materializer](../../apps/web/src/components/game/languagebee/content/beeCafeContent.ts).
- Reuse `TaskPack`, can-do/cast types, compliance checks, `evidenceEngine`, `evidenceRepository`, SyncQueue, serverless evidence endpoint, `ReflectionStep`, Mistake Garden, and the on-device STT adapter. They are scaffolding, not proof of an integrated feature.
- Preserve `LangWord`, `LocalizedString`, `LanguageSessionKey`, `GrammarConcept`, `TaskPack`, scenario pack shapes, and existing session IDs. Prefer optional metadata additions and backward-compatible reads over schema replacement.

### Existing files to extend

| File | Minimal change |
|---|---|
| [manifest.ts](../../apps/web/src/components/game/languagebee/manifest.ts) | Add a typed adapter from `GameModuleProps` to `LanguageBeeProps`; do not cast incompatible props. |
| [LanguageBee.tsx](../../apps/web/src/components/game/languagebee/LanguageBee.tsx) | Keep the current home/game flow; add the small journey entry/exit and feed support direction through each stage. |
| [multiLangProgressRepository.ts](../../apps/web/src/components/game/languagebee/domain/multiLangProgressRepository.ts) | Enforce `supportLanguage !== activeLanguage` at target transitions and support changes; for EN target choose an available non-EN support. Preserve existing behavior for other pairs. |
| [grammarSelect.ts](../../apps/web/src/components/game/languagebee/engine/grammarSelect.ts) | Register the English grammar catalogue and select by target language without borrowing Spanish grammar. |
| [taskPacks.ts](../../apps/web/src/components/game/languagebee/content/taskPacks.ts) | Register only reviewed/approved A1 packs for both target languages; do not expose drafts by accident. |
| [LanguageBeeLearn.tsx](../../apps/web/src/components/game/languagebee/LanguageBeeLearn.tsx) / [LearnSessionRunner.tsx](../../apps/web/src/components/game/languagebee/LearnSessionRunner.tsx) | Reuse the existing SR flow for scheduled retrieval in the main journey instead of wiring a second scheduling service. |
| [PronunciationGame.tsx](../../apps/web/src/components/game/languagebee/PronunciationGame.tsx) | Do not allow `countsAsEvidence: false` attempts to produce rank-0 progress; retain practice feedback without lowering the learner. |
| [skillEvidence.ts](../../apps/web/src/components/game/languagebee/types/skillEvidence.ts), [LanguageBee.tsx](../../apps/web/src/components/game/languagebee/LanguageBee.tsx), [evidenceRepository.ts](../../apps/web/src/components/game/languagebee/domain/evidenceRepository.ts) | Build evidence from task results and carry support language/direction as optional, backward-compatible metadata; call the existing local-first/sync repository. |
| [ParentDashboard.tsx](../../apps/web/src/components/dashboard/ParentDashboard.tsx), [LanguageBeeLevelProgressWidget.tsx](../../apps/web/src/components/dashboard/widgets/LanguageBeeLevelProgressWidget.tsx) | Show skill evidence and distinguish EN-support/ES-target from ES-support/EN-target; retain the existing target-level view for older records. |
| [words/index.ts](../../apps/web/src/components/game/languagebee/data/words/index.ts) and selected A1 word files | Enforce reviewed word-level age eligibility. For the first 8–10 journey, explicitly author/approve an age-appropriate subset instead of silently treating the current 3–7 tags as all-age content. Add example sentences only where selected tasks need them. |

### New files genuinely needed

1. **English grammar catalogue:** `apps/web/src/components/game/languagebee/data/grammar/en/index.ts` plus the smallest reviewed `a1/` concept files using the existing `GrammarConcept` shape. Do not mirror the eight Spanish topics by count or structure.
2. **English authoring catalogue:** `apps/web/src/components/game/languagebee/content/en/canDoCatalogue.en.ts` and `content/en/cast.en.ts`, using the existing types and approval/review workflow. The Spanish catalogue/cast remain draft until their stated review is complete.
3. **A1 journey runner:** one focused component under `apps/web/src/components/game/languagebee/` that sequences the existing word, Bee Café, grammar, pronunciation, reflection, and retrieval stages and accepts reviewed TaskPack content. No new platform or generic workflow framework is justified. Add a pure engine only if transition rules cannot remain simple in this runner.
4. **Target-specific A1 task-pack data:** one approved pack per target language (English and Spanish) under the existing `content/` boundary, with the same neutral scenario/content identity where it is genuinely shared. Author the missing reading/listening/controlled-writing tasks; do not duplicate the whole vocabulary bank.
5. **Six vocabulary records only if “70 A1 concepts” is a hard product acceptance target:** add six linguist-selected `concept4()` records to existing topic files and export them through the existing A1 barrel. The current repository cannot identify what those six concepts should be; curriculum authors must choose them. A representative first journey can use a reviewed subset of the current 64 without claiming the 70-item inventory is complete.

## 7. Tests and acceptance criteria

Add focused coverage in existing LanguageBee tests and one reverse E2E spec; do not weaken current assertions:

- **Module integration:** selecting LanguageBee from `/play-v2` passes `childName`, `ageBand`, `onExit`, and UI language correctly; smoke-test the route. Keep the direct preview/harness classified separately.
- **Direction invariants:** `es/en` and `en/es` always yield distinct target/support values; switching target preserves a valid support choice; no data or prompt can silently use the target language as its own support.
- **Vocabulary:** for every approved A1 concept, both generated forms share one neutral base ID and select the correct target form. Test authored age-band eligibility and the expected count (64 or reviewed 70).
- **EN→ES and ES→EN E2E:** test prompt language, target-only answers, no answer leakage, feedback/advance, and completion through the full journey. Existing E2E covers only an EN→ES Flashcard harness.
- **Grammar:** Spanish selector returns its eight A1 concepts/80 items; English returns authored English concepts/items; age bands and CEFR remain independently constrained.
- **Journey state:** one uninterrupted journey reaches contextual meaning, grammar, construction, listening, reading, speaking, retrieval, reflection, and completion in both directions, including a retry path.
- **Assessment/evidence:** correct/needs-scaffolding rank semantics; no low-confidence STT result becomes progress evidence; evidence is locally durable, queued/replayed, direction-aware, and visible to the owning parent.
- **Persistence isolation:** target-language progress remains separate for `es` and `en`; support direction is preserved in session/evidence; old target-only records still render.
- **Content compliance:** approved TaskPacks only, required locale fields, authored age band/CEFR metadata, child-safe copy, and human review status. Keep no-cloud-AI runtime and process-locally STT boundaries.
- **Regression:** retain the existing LanguageBee test suite and run focused route, grammar, SR, evidence-sync, and dashboard tests before the full suite.

### Tested versus inferred

- **Existing test source proves intended/covered:** the EN-support → ES-target flashcard harness assertions in [en-to-es.spec.ts](../../e2e/languagebee/en-to-es.spec.ts); target/support separation expectations in [languageMode.test.ts](../../apps/web/src/components/game/languagebee/__tests__/languageMode.test.ts); repository/API/sync unit tests for their isolated contracts.
- **Not proven by those tests:** the reverse direction, end-to-end LanguageBee module host, grammar selection in the harness, cross-stage journey, main-Play scheduled SR, gameplay-to-evidence wiring, parent evidence, and low-confidence speech-to-progress interaction.
- The prior blueprint reports a historical LanguageBee suite result of 51 files / 1,603 tests. It was not rerun for this read-only audit and is not reported here as a current test result.

## 8. Effort estimate

Estimates are for a **first complete, representative A1 journey for one age band (recommend 8–10), in both directions**, not the entire A1 syllabus across every age band.

| Work | Estimate |
|---|---:|
| Engineering: module adapter, direction invariant/metadata, English grammar selector, journey runner, SR/evidence/report wiring, voice-confidence fix, focused tests | 12–18 engineer-days |
| Content/curriculum: review selected EN/ES forms and age fit; English grammar authoring; bilingual reading/listening/controlled-writing and scenario tasks; can-do/cast review | 15–25 content-author/reviewer-days |
| Additional if the 70-concept count is mandatory | Six new neutral concept records plus translation/definition/age review; estimate after authors select the concepts. |

Extending this into complete, age-tailored A1 coverage across all supported age bands and all 70 concepts is additional scope; do not present the vertical slice as the full CEFR course.

## Conclusion

**What is the smallest set of code changes needed to deliver the first genuinely complete A1 journey in both directions without damaging existing LanguageBee functionality?**

Keep the current concept IDs, word model, Spanish grammar, Bee Café, reflection, Mistake Garden, and SR/evidence infrastructure. Add a typed LanguageBee module adapter; enforce a distinct and persisted support/target pair; author an independent English A1 grammar set and a reviewed, age-appropriate bilingual A1 task slice; add one small journey runner that reuses the existing games and fills the reading/listening/controlled-writing gaps; connect its results to the existing SR/evidence repositories and parent view; fix low-confidence speech evidence; and add reverse-direction plus full-journey acceptance tests. Reconcile the 64-versus-70 content count before claiming the A1 vocabulary inventory is complete.
