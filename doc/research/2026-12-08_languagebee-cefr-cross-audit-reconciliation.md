# LanguageBee CEFR Cross-Audit Reconciliation and Implementation Blueprint

**Date:** 2026-12-08
**Branch:** `agents/cefr-levels-and-age-appropriate-learning`
**Commit:** `6598ef525282b415336a4319e6cef88d0ca87352`
**Status:** Evidence reconciled and implementation-recommendation report
**Execution mode:** Read-only research; no source, test, content, migration, dependency, or configuration changes.

## Executive Decision

The smallest technically sound and pedagogically complete next implementation is a real A1 vertical learning journey for both priority directions:

1. English support language -> Spanish target language.
2. Spanish support language -> English target language.

This slice should combine a selected vocabulary set, contextual meaning, basic grammar, listening and reading, controlled speaking, a consequence-based role-play, one writing or sentence-construction task, reflection, retrieval, and parent-facing evidence. It should reuse the existing `LangWord` / `concept4()` concept infrastructure, `GrammarConcept`, task-pack shell, evidence engine, spaced repetition, and bidirectional progress repository rather than creating a new platform or game model.

This is not yet a complete A1 product. It is complete enough to prove one journey from placement through retrieval and parent reporting in either direction, without claiming CEFR certification or broad ecosystem readiness.

## 1. Cross-Audit Reconciliation

### 1.1 Previous reports

The requested prior report titles were not found in the repository:

- Principal Architect & Product Owner Repository Research
- Bilingual Architecture & Content Completeness Audit
- English & Spanish CEFR Content Completeness Audit

Repository searches, Markdown inventory, branch listing, commit-history text searches, and available documentation did not locate these three reports. Therefore, their exact report branches and commits could not be independently established.

Available related evidence includes:

- `doc/languagebee-spanish-grammar-a1-c2-verification.md`
- `doc/languagebee/LANGUAGE_BEE_GAME_CORE_PRD.md`
- `doc/languagebee/Language_Games_Final_PRD.md`
- `doc/languagebee/IMPLEMENTATION_SUMMARY.md`
- `doc/archive/INTELLIGENCE_REPORT_LANGUAGEBEE.md`
- `apps/web/src/components/game/languagebee/`

No named report is silently substituted for a missing report. No claim is made that a missing report's result was wrong without evidence.

### 1.2 Metric reconciliation

| Metric | Earlier / later reported | Reconciled current evidence | Finding |
|---|---:|---:|---|
| Unique neutral vocabulary concepts | 288 / 280 | 288 concept4 calls | Current evidence is 288; 280 is not recoverable from source without the prior report state |
| A1 concepts | 70 / 64 | 70 | Current source has 70 |
| A2 concepts | 66 / 64 | 66 | Current source has 66 |
| Spanish grammar practice items | 448 / 320 | 320 | 320 is the verified current AST count |
| LanguageBee tests | 988 / 1603 | 1603 Vitest tests | 1603 is the current result; 988 is likely an older/smaller subset or counting method |

### 1.3 Exact discrepancy analysis

**Vocabulary 288 vs 280**

The source currently contains 288 calls to `concept4()`: A1 70, A2 66, B1 48, B2 40, C1 32, C2 32. One call creates four target-language `LangWord` entries. A count of generated language forms therefore differs from a neutral-concept count. The 280 result could only be explained by an earlier commit, excluded concepts, duplicate removal, or counting only some target languages. Because neither report file is available and the report states/commits are unknown, this is unresolved.

**A1 70 vs 64 and A2 66 vs 64**

The current source count is direct: all `concept4()` calls in each CEFR directory. Two concepts explain the A1 delta and two explain the A2 delta if 64 was one earlier snapshot; the exact prior snapshot cannot be established. Counting `A1_WORDS.length` or a subset could produce a lower number because arrays are flattening and legacy/session paths can differ. This remains unresolved until the missing reports are supplied.

**Spanish practice items 448 vs 320**

The current Spanish grammar source has 32 concepts and 320 `practice` objects. Distribution is 80 in A1, 80 in A2, and 40 each in B1, B2, C1, and C2. This is internally consistent and matches the repository's Spanish grammar verification document. The 448 figure is unresolved, but is not supported by the current AST inventory. It may have included alternative/generated items, examples, or content in a different branch or counting pass.

**988 vs 1603 test counts**

The current `LanguageBee` suite has 51 test files and Vitest reports exactly 1603 passing tests. Historical text-pattern counts are not comparable to Vitest pass counts because parameterized tests and nested suites expand at runtime. The 988 result is therefore likely a report on an earlier commit, a subset, or a different counting rule. The current 1603 result is verified from an actual Vitest run.

## 2. Verified Repository Inventory

### 2.1 Repository state

- Inspected branch: `agents/cefr-levels-and-age-appropriate-learning`
- Inspected commit: `6598ef525282b415336a4319e6cef88d0ca87352`
- Existing tracked modifications were left untouched:
  - `.github/copilot-instructions.md`
  - `apps/web/src/App.tsx`
  - `apps/web/vite.config.ts`
  - `package.json`
- Existing untracked files were left untouched.
- No staged changes were present when inspected.

### 2.2 Counting methodology

- Neutral concept count: count of `concept4()` calls in `data/words/{a1,a2,b1,b2,c1,c2}/`.
- Generated target-language form count: one concept4 call creates 4 `LangWord` entries.
- English and Spanish form count: 288 target entries per priority language, derived by filtering concept4-generated records to `language`.
- Spanish grammar concept count: AST count of `conceptId` properties in Spanish grammar data.
- Spanish practice count: AST count of objects in each `practice` array.
- Test count: actual Vitest test-case pass output.
- Canary evidence: repository source and test run, not report summaries.

### 2.3 Canonical source files

| Area | Canonical source |
|---|---|
| `LangWord`, language/session types | `apps/web/src/components/game/languagebee/types/languageBeeLanguage.ts` |
| Neutral concept identity and generation | `apps/web/src/components/game/languagebee/data/words/a1/helpers.ts` |
| Word-level data barrels | `apps/web/src/components/game/languagebee/data/words/{a1..c2}Words.ts` |
| All words aggregate | `apps/web/src/components/game/languagebee/data/words/index.ts` |
| Spanish grammar types | `apps/web/src/components/game/languagebee/types/languageBeeGrammar.ts` |
| Spanish grammar data | `apps/web/src/components/game/languagebee/data/grammar/es/{a1..c2}/` |
| Spanish grammar aggregate | `apps/web/src/components/game/languagebee/data/grammar/es/index.ts` |
| Task packs | `apps/web/src/components/game/languagebee/content/taskPacks.ts` |
| Spanish can-do draft | `apps/web/src/components/game/languagebee/content/es/canDoCatalogue.es.ts` |
| Spanish cast | `apps/web/src/components/game/languagebee/content/es/cast.es.ts` |
| Bee Café content | `apps/web/src/components/game/languagebee/content/beeCafeContent.ts` |
| Progress repository | `apps/web/src/components/game/languagebee/domain/multiLangProgressRepository.ts` |
| Evidence engine | `apps/web/src/components/game/languagebee/engine/evidenceEngine.ts` |
| Placement | `apps/web/src/components/game/languagebee/engine/placement.ts` |
| Spaced repetition | `apps/web/src/components/game/languagebee/engine/SREngine.ts` |

### 2.4 Verified counts

#### Vocabulary

| Level | Neutral concepts | Generated forms in en/es/fr/hi | English target forms | Spanish target forms |
|---|---:|---:|---:|---:|
| A1 | 70 | 280 | 70 | 70 |
| A2 | 66 | 264 | 66 | 66 |
| B1 | 48 | 192 | 48 | 48 |
| B2 | 40 | 160 | 40 | 40 |
| C1 | 32 | 128 | 32 | 32 |
| C2 | 32 | 128 | 32 | 32 |
| Total | 288 | 1152 | 288 | 288 |

This count does not add one concept for every translation. The English and Spanish forms are two representations of the same neutral concept.

#### Spanish grammar

| Level | Concepts | Practice items |
|---|---:|---:|
| A1 | 8 | 80 |
| A2 | 8 | 80 |
| B1 | 4 | 40 |
| B2 | 4 | 40 |
| C1 | 4 | 40 |
| C2 | 4 | 40 |
| Total | 32 | 320 |

#### Other current content

| Content area | Current evidence |
|---|---:|
| Spanish can-do statements | 26, all currently listed under A1 in the draft catalogue |
| Bee Café scenario declarations | 5 packs |
| Bee Café scenario/beat count | 5 scenario declarations; 85 `id` strings require semantic review to distinguish scenarios, beats, choices, and outcomes |
| Versioned `TaskPack` records | 0 in `content/taskPacks.ts`; shell and compliance infrastructure exist |
| Spanish cast | 1 cast with a draft authoring status |

#### Test inventory

Current suite result:

```text
Test Files  51 passed
Tests       1603 passed
Duration    36.30 seconds
```

The suite was executed with:

```powershell
cd apps/web
corepack pnpm exec vitest run src/components/game/languagebee/__tests__
```

## 3. LanguageBee Learning Specification

CEFR labels describe language proficiency, not a child's cognitive or emotional development. Every level must remain age-gated and child-safe. The Bloom-age exception for language `CREATE` activity is limited to the authored language module and must use the canonical helper.

### 3.1 Capability contract

| Capability | Learning objective | What a child can do | Required content | Example activity | Evidence | Age considerations | Acceptance |
|---|---|---|---|---|---|---|---|
| Vocabulary | Recognize, retrieve, and use meaning | Pair target word with meaning and context | Neutral concept, target forms, definition, pronunciation, 1+ example | Meaning-in-situation choice or picture/phrase matching | Recall, meaning check, retrieval | 3-7 use visual and short support; 8+ tap-to-hear | Concept appears with one meaning and direction-safe support |
| Grammar | Notice and apply a pattern | Choose or construct a grammatically defensible form | Concept, explanation, examples, distractors, practice | Consequence scenario or gap task | Quality-ranked attempt and mistake repair | 3-5 and 5-7 use action and visual patterns, not long metalanguage | Same concept is tested across support and target |
| Phrases/collocations | Use socially meaningful chunks | Reuse a phrase in its context | Phrase, register, situation, support gloss | Café or school scenario | Appropriate contextual choice | Avoid adult bureaucratic topics | Off-target choices receive gentle repair |
| Sentence construction | Build meaning progressively | Combine learned words and patterns | Word order content, templates, sentence pieces | Arrange consequences or complete a sentence | Correctness plus assisted/unassisted flag | Max choices follow working-memory limits | No A/B/C/D quiz framing |
| Reading | Extract meaning from age-fit text | Find specific information or infer simple meaning | Short authored passage and comprehension evidence | Follow a story beat | Task quality and content distinctness | 3-5 avoid independent decoding as assessment if unsupported | Human-reviewed text and accessible TTS |
| Listening | Interpret spoken language | Follow instructions, identify meaning, or notice detail | Recorded script or bundled TTS-safe text | Hear Bee give a task or listen to a dialogue | Listening attempt, repeated hear count | 3-4 block until complete; 5-7 auto-play after 3 seconds; 8+ tap-to-hear | No cloud speech recognition |
| Speaking/pronunciation | Produce and improve intelligible speech | Imitate, name, request, or explain | On-device speech task, prompts, example voice | Repeat a phrase or answer a role-play | Recognition confidence only informs practice, never shame or a score | Consent gate and on-device recognition | Low confidence is not counted as evidence |
| Conversation | Exchange meaning in context | Greet, request, respond, adapt | Multi-beat scenario, choices, repair | Bee Café role-play | Consequence quality and repair success | Children can stop or change topic | No dead ends or punitive feedback |
| Writing | Compose controlled target-language text | Complete or compose a relevant piece | Prompt, word bank, rubric | Card, note, story or explanation | Quality rank 0-3 and reflection | CEFR ceiling independent of age | Rubric is human/linguistically reviewed |
| Mediation/communication | Re-express meaning for a listener | Explain or adapt meaning between languages | Situation, audience, source, target, register | Explain a menu or family message | Clear meaning and age-appropriate register | No adult-only negotiation | Human-rated if recording is used |
| Retrieval/revision | Recover and retain knowledge | Recall after space and variety | Spaced-repetition queue, mistake garden, four skills | Mixed retry | Retention and distinct-content evidence | Never shame forgotten items | Recheck is due only after collection/retention rules pass |
| Assessment/progression | Measure durable evidence | Demonstrate proficiency at a level | Append-only evidence, retention recheck, placement | Mini-journey or vertical-slice assessment | Countable 0-1 quality, distinct content and days | Age gates apply before Bloom evidence | CEFR mastery is never claimed as certification |

### 3.2 Level progression

| Level | Vocabulary and grammar difference | Child-facing capability | Required content expansion | Assessment |
|---|---|---|---|---|
| A1 | Familiar everyday concepts; present-tense basics; articles, pronouns, negation, simple question structure | Survives simple exchange: greet, identify, describe, count, request | 70 concepts; 8 Spanish grammar concepts; 80 practice items; 26 Spanish can-do draft statements | Recognize meaning, make single turns, controlled construction |
| A2 | More routines, past/future basics, comparisons and useful social phrases | Manage routine situations, narrate familiar experience, ask follow-ups | Extend concept pack, add past/future and routine scenarios | Independent word and phrase use across 2-3 turns |
| B1 | Connect ideas, conditions, relative clauses, detailed narrative | Explain reasons, plans and experiences; maintain a conversation | Expanded reading/listening and mediation | Consistent use with repair and limited form choice |
| B2 | Complex clauses, argument, register, passive/reporting | Explain viewpoints, compare options, describe consequences and nuance | Age-fit debate, opinion and creative narrative | Evidence across multiple skills and distinct content |
| C1 | Hedging, nominalisation, subtext, rhetorical and register variation | Construct sustained, nuanced meaning appropriate to a child context | Storytelling, investigation, explanation and debate | Controlled transfer and discourse-level evidence |
| C2 | Precision, satire, professional negotiation, stylistic variation | Make precise, appropriate choices across subtle contexts | Advanced authored literature-adjacent and communication content | Sustained precision and self-correction, not adult CEFR certification |

### 3.3 English and Spanish completeness

The English and Spanish learning contracts must be symmetrical in capability coverage even when forms differ.

- **English target:** shared neutral concepts, English forms, English pronunciation, English-specific grammar, examples, reading/listening, and direction-keyed progress.
- **Spanish target:** shared neutral concepts, Spanish forms and regional variety, gender/articles, examples, cast variety, reading/listening, and direction-keyed progress.
- **Support language:** UI language and learning support are separate; in V1 support can be English or Spanish. French and Hindi source forms remain backward-compatible but are outside launch priority.
- CEFR C1/C2 are child-safe only with an appropriate topic, age band, length, and scaffolding; complex language does not imply adult subject matter.

## 4. Recommended Content Scope

The responsible rule is to justify each quantity from the learning journey, not an arbitrary 1000-word target.

| Content type | Recommendation for A1 first vertical slice | Rationale |
|---|---|---|
| Unique concepts | 40-70 reviewed neutral concepts, using existing A1 70 as an upper pool | Covers core domains with spaced reuse |
| Individual language forms | 80-140 priority en/es forms | 2 target-language forms per concept |
| Phrases/collocations | 30-50 | Gives socially useful chunks beyond isolated words |
| Example sentences | 4-8 per grammar concept plus 1 per word | Supports meaning and construction |
| Grammar concepts | 8 Spanish A1 concepts initially; parallel English model required | Mirrors the currently populated Spanish A1 block |
| Reading passages | 3-5 short passages | One context per cluster |
| Listening scripts | 6-10 short dialogues/scripts | One per scenario and retrieval |
| Speaking prompts | 12-20 | Enough for meaningful use, no voice evidence overcollection |
| Conversation scenarios | 3-5 scenario packs | Greeting, request, family/school/cafe context |
| Writing tasks | 3-6 | Sentence completion through short composition |
| Practice activities | 320 Spanish grammar items are a broad pool; A1 slice should expose only selected items | Quantity is evidence/variety, not a launch requirement |

Shared neutral concepts should cover meaning and progress identity. English and Spanish forms must be authored separately. A single translation is not automatically two learning concepts.

## 5. Canonical Content Architecture

### 5.1 Preserve existing types

Keep compatibility with:

- `LangWord`
- `LocalizedString`
- `concept4()`
- `GrammarConcept`
- `TaskPack`
- Bee Café `ScenarioPack`
- CEFR and age-band types
- Translation fields and the deprecated `english` compatibility field

The existing architecture has a concept-oriented word model: `concept4()` creates one conceptual identity and four target-language `LangWord` entries. This should be generalized into a concept model, not replaced.

### 5.2 Recommended separation

```text
Language-neutral concept
  - stable baseId
  - topic
  - CEFR
  - age bands
  - set
  - provenance

Language-specific forms
  - word/phrase form
  - definition
  - translation lineages
  - pronunciation/audio key
  - gender/article/register
  - examples

Learning content
  - grammar
  - phrases
  - sentences
  - reading
  - listening
  - speaking
  - conversation
  - writing
  - mediation

Learning metadata
  - CEFR
  - age
  - topic
  - skill
  - difficulty
  - review status
  - provenance
  - publication status

Game adapters
  - LanguageBee session
  - Word Sudoku
  - Language Tic-Tac-Toe
  - Future language experiences
```

`TaskPack` remains a versioned, game-facing content unit. It should not become a universal game model.

### 5.3 Backward-compatible migration

1. Preserve `baseId` and derived IDs such as `${baseId}-en` and `${baseId}-es`.
2. Keep `concept4()` as a compatibility factory.
3. Add explicit neutral concept metadata only where a neutral concept cannot be inferred.
4. Keep existing `LangWord.language`, `target`, `translations`, and `english`.
5. Move review/publication metadata into optional envelope fields, never by mutating child/session progress.
6. Add English support progressively alongside Spanish; do not immediately normalize all legacy French/Hindi content.
7. Keep task packs versioned and add publishable content status.

## 6. Bidirectional Learning Contract

### 6.1 Learning identity

Use a two-key identity:

```text
neutralConceptId = concept4 baseId
directionKey = targetLanguage + "|" + supportLanguage
formKey = neutralConceptId + "|" + targetLanguage
progressKey = profileId + "|" + targetLanguage + "|" + supportLanguage
```

Examples:

- `a1-colour-red|es|en`
- `a1-colour-red|en|es`

The neutral concept permits cross-game reuse. The direction key prevents progress and mastered state from mixing.

### 6.2 Exact behaviour

| Capability | English support -> Spanish target | Spanish support -> English target |
|---|---|---|
| Meaning | `definition.en` is primary support; `target` is Spanish | `definition.es` is primary support; `target` is English |
| Definitions | Use support locale independent of UI locale | Use support locale independent of UI locale |
| Grammar | Spanish grammar concepts | English grammar concepts; architecture supports it even where English data is absent |
| Examples | Spanish target sentence with English gloss | English target sentence with Spanish gloss |
| Pronunciation | Spanish TTS locale and cast variety | English TTS locale and cast |
| Reading/listening | Spanish scripts and text | English scripts and text |
| Progress | Per target-language and direction key | Per target-language and direction key |
| Mistakes | Mistake Garden keyed by concept and target/direction | Same rule, separate direction key |
| Spaced repetition | Scheduled by `conceptId` + direction | Scheduled by `conceptId` + direction |
| Placement | Spanish placement pool | English placement pool |
| Parent reporting | Spanish journey evidence and level | English journey evidence and level |

UI language remains independent. For example, UI could be French while learning Spanish from English support; this is valid but outside the launch pair.

### 6.3 Existing progress model

`MultiLangProgressState` already separates active target language, support language, started languages, and per-language progress. This is a strong compatibility base. It must be extended with support-language/direction-keyed evidence rather than folding support variation into target-only mastery.

Legacy streak/stat storage is child-facing analytics and must not be expanded as a reward mechanism.

## 7. A1 Vertical Learning Slice

### 7.1 Journey

1. **Place or start:** Offer the quick placement probe only when eligible.
2. **Meet the goal:** Show a meaningful 5-10 minute family/school scenario.
3. **Learn 3-5 concepts:** Reveal target words with support meaning and pronunciation.
4. **Apply meaning:** Choose the consequence or response that fits the context.
5. **Grammar discovery:** Complete an everyday articles/pronouns/present-tense pattern.
6. **Listen:** Hear a short two-turn scenario.
7. **Read:** Read the same context or a short follow-up.
8. **Speak:** Repeat or produce a short target-language line using on-device speech; low confidence is practice-only.
9. **Reflect:** Use binary "know/guess" or age-appropriate strategy reflection.
10. **Construct:** Build one short sentence or write a controlled response.
11. **Retrieve:** Run a short spaced-repetition review after the session.
12. **Report:** Show parent/teacher the skill evidence, not a reward score.

The 80 Spanish A1 grammar practice items are a pool, not an intended 80-question first journey.

### 7.2 Direction-specific and shared components

| Shared component | English-support -> Spanish-target difference | Spanish-support -> English-target difference |
|---|---|---|
| Placement probe | Spanish word pool | English word pool |
| Concept list | Neutral concepts with Spanish forms | Neutral concepts with English forms |
| Grammar | Spanish articles/pronouns/present | English articles/pronouns/present |
| Prompt instruction templates | English support | Spanish support |
| Listening cast | Spanish cast | English cast |
| Reading/writing | Spanish authored text | English authored text |
| Progress | Direction key `es/en` | Direction key `en/es` |

### 7.3 Acceptance criteria

- A child can complete the journey without network dependence.
- One concept has both target-language forms and one shared neutral definition.
- Switching support language does not change the target or reset the target's progress.
- Switching target language creates a separate learning journey.
- Every task has a content and CEFR metadata id.
- No child-facing labels call answers "wrong" or "incorrect".
- TTS follows the canonical age policy.
- Speech recognition is on-device-only and low confidence is excluded from evidence.
- Reflection is present before session end.
- Parent reporting receives skill evidence and can distinguish direction.
- All 51 existing LanguageBee test files remain green; new focused tests cover both direction keys and the journey lifecycle.

## 8. Cross-Game Reuse

One reviewed concept can feed multiple experiences:

- LanguageBee teaches meaning and form.
- Word Sudoku uses the concept in a puzzle constraint.
- Language Tic-Tac-Toe asks contextual recognition.
- Conversation role-play uses the phrase or concept in dialogue.
- Reading/listening uses the same concept in a contextual passage.

Each adapter must:

1. Select published content and an appropriate CEFR/age band.
2. Generate a game-specific task purpose.
3. Avoid repeating the exact prompt.
4. Produce evidence in a shared append-only skill record.
5. Attribute evidence to neutral concept and direction.
6. Apply Bloom gates before serving an evidence-countable task.

No cross-game content pool should make games identical or infer mastery from a single experience.

## 9. Human Review and Content Governance

### 9.1 Publication statuses

```text
Draft
AI-assisted
Linguistically reviewed
Pedagogically reviewed
Approved
Published
Retired
```

`TaskApproval` currently carries only approval metadata in the task shell. The publication lifecycle should be represented in an optional content envelope rather than hardcoding it into each game.

### 9.2 Required review

| Artifact | Human reviewer |
|---|---|
| English linguistic quality | Native/proficient English educator |
| Spanish linguistic quality | Native Spanish educator |
| Regional variation | Reviewer familiar with the declared Spanish region |
| CEFR appropriateness | CEFR curriculum specialist |
| Age appropriateness | Child-learning designer |
| Translation quality | Bilingual linguist |
| Audio quality | Audio/voice reviewer |
| Pedagogy | Learning designer |
| Child safety | Product/content safety reviewer |

AI-assisted output may draft, translate, gloss, and suggest audio. It does not establish linguistic correctness or approve publication.

## 10. Prioritized Implementation Roadmap

| Phase | Objective | Existing assets | Code changes | Content | Tests | Human review | Dependencies | Acceptance | Effort |
|---|---|---|---|---|---|---|---|---|---|
| 1. Reconcile and publish source of truth | Inventory and report | Existing data and commit history | No product code change | None | Inventory scripts and reports | Linguistic count verification | Missing reports if available | Unique methodology and counts | 2-5 engineering days |
| 2. Neutral concept identity | Make concept/direction identity explicit | `concept4()`, `LangWord` | Optional neutral concept metadata and keyed adapters | A1 40-70 concepts | Identity, duplicate, migration tests | Data-author review | Phase 1 | Existing data loads without ID break | 5-10 engineering days |
| 3. Bidirectional contract | Fully separate target/support/direction | `multiLangProgressRepository`, placement, session language | Direction-keyed progress/evidence/adapters | English and Spanish A1 form mappings | Direction, switching, placement tests | Linguistic support review | Phase 2 | Switch never mixes progress | 8-15 engineering days |
| 4. English grammar authoring | Add English GrammarConcepts | Spanish grammar type pattern | English grammar barrel only if not already canonical | 8-12 A1 concepts, 80-120 items | Compliance and locale tests | English linguist/pedagogy | Phase 3 | Symmetric A1 contract | 5-10 engineering + 10-20 linguist days |
| 5. Publication workflow | Move from draft to publish | Task approval, catalogues | Add optional lifecycle metadata/repository/UI | Status backfill | Lifecycle and stale-translation tests | Editorial process | Phase 2 | No draft content reaches published journeys | 5-10 engineering days |
| 6. A1 vertical slice | Real complete English-Spanish journeys | Word banks, grammar, Bee Cafe, evidence, SREngine | Integrate selected components and parent report | 40-70 concepts, A1 grammar, reading/listening/writing/speech | New journey integration tests | Native/education/safety | Phases 2-5 | Both directions complete and measurable | 15-25 engineering days + 20-40 linguistic days |
| 7. A2/B1 | Expand vertical journey | Existing 66 A2 and 48 B1 concepts | Level adapters and evidence requirements | Complete capabilities | CEFR progression/compliance | Curriculum review | A1 journey proved | A2/B1 pass acceptance matrix | 30-60 engineering days, 40-100 linguistic days |
| 8. B2-C2 | Advanced child-safe growth | Existing 72 concepts and Spanish grammar | Advanced content shell, no adult-only topics | Reading/conversation/writing | C2 and Bloom/age compliance | Native CEFR + pedagogy | A2/B1 stable | Nuanced evidence and no certification claim | 60-120 engineering days, 100-250 linguistic days |
| 9. Cross-game adapters | Reuse published content | Task packs and Bee Cafe concepts | Thin adapters per game | Shared published subset | Cross-game identity/evidence tests | Game and pedagogy review | Publication workflow | Same concept, purpose-specific gameplay | 20-50 engineering days |
| 10. Cross-game cloud evidence | Canonical parent/teacher view | Evidence and progress repositories | Cloud sync/authorization/aggregation | None | Auth, RLS, replay, ownership tests | Privacy review | Identity infrastructure | Evidence is attributable and resilient offline | 15-30 engineering days |

## 11. Product and Launch Strategy

| Stage | Allowed scope | Minimum conditions |
|---|---|---|
| Internal prototype | One or two A1 journeys, draft content | Instrumented, no child public use, human review can be partial |
| Controlled family pilot | English->Spanish and Spanish->English A1 | Privacy/consent, offline-safe, TTS, reflection, mistake-safe UX, human linguistic review |
| Paid pilot | Small validated set of families | Commercial support, reporting, bug/recovery path, content publication process, no unsupported CEFR claims |
| Public launch | A1 vertical slice as a mature module | Safety, accessibility, retention, performance, support, moderation, regional audio, and parent reporting |
| Complete A1-C2 product | Full six-level capability | Full language content, human review, evidence reliability, no CEFR certification claim |

PequeMente should launch the first excellent learning module as an ecosystem experience, not market itself as merely a vocabulary or flashcard app.

## 12. Read-Only Validation Commands

```powershell
git --no-pager status --short --branch
git --no-pager rev-parse HEAD
git --no-pager branch --show-current
git --no-pager log -8 --oneline --decorate
git --no-pager log --all --grep='audit|research|CEFR|bilingual' -i --oneline -30
git --no-pager diff --stat
git --no-pager diff --name-only
git --no-pager diff --name-only --cached
rg -n -i "bilingual architecture|CEFR content completeness|288 concepts|448|320 practice|1603|988 focused" --hidden --glob "!node_modules/**" --glob "!dist/**" .
```

Inventory commands:

```powershell
# Concept count
node -e '... concept4 call scan ...'

# Spanish grammar AST count
node -e '... TypeScript AST practice/conceptId scan ...'

# Test file and source-test count
node -e '... test and describe scan ...'

# Actual test run
cd apps/web
corepack pnpm exec vitest run src/components/game/languagebee/__tests__
```

Current result: 51 test files, 1603 passing tests.

## 13. Facts, Recommendations, and Assumptions

### Facts

- The inspected commit and branch are identified.
- Current source contains 288 neutral concepts.
- Current source contains 320 Spanish grammar practice items.
- Current test run passes 1603 tests.
- Spanish can-do data contains only an A1 draft block with 26 statements.
- `TASK_PACKS` is empty.
- Existing working-tree changes were untouched.

### Recommendations

- Build the A1 bidirectional vertical journey before broad A2-C2 expansion.
- Separate neutral concepts, language forms, learning content, metadata, and game adapters.
- Treat support and target languages as independent session keys.
- Prefer reviewed content over quantity targets.
- Keep progress and evidence append-only and direction-aware.
- Preserve legacy French/Hindi code but exclude it from immediate delivery priority.

### Assumptions

- The missing report names were not stored in the current Git worktree or accessible branch history.
- The 288 concept count is the current canonical neutral-concept count.
- One generated `LangWord` record per language is a language form, not an independent vocabulary concept.
- 320 Spanish practice items are the current verifiable count, because 448 cannot be derived from current AST source.
- The 988 test number requires the prior report or exact branch/commit to reproduce.

## 14. Unresolved Questions

1. Supply or restore the three named previous reports, or their exact branch/commit states.
2. If 288 vs 280 is based on a previous branch, identify the branch and counting script.
3. If 448 practice items was a report result, identify whether it counted generated variants, both Spanish and French, or an older data state.
4. Decide whether 988 referred to source test declarations or Vitest runtime tests.
5. Decide the launch English grammar authoring contract because English grammar data is not currently a parallel barrel.
6. Decide the approved Spanish regional variety for all Spanish audio and examples.

## 15. Final Deliverables

1. Cross-audit reconciliation: completed in Section 1.
2. Verified repository inventory: completed in Section 2.
3. LanguageBee learning specification: completed in Section 3.
4. Canonical content architecture: completed in Section 5.
5. Bidirectional learning contract: completed in Section 6.
6. A1 vertical slice blueprint: completed in Section 7.
7. Implementation roadmap: completed in Section 10.

The next implementation should be narrow, complete, and measurable: a selected A1 bidirectional journey that proves concept identity, content review, grammar, listening, reading, controlled speech, role-play, writing, retrieval, reflection, and parent evidence before expanding to A2-C2 or additional games.
