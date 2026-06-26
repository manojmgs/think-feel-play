# LanguageBee — `gloss` Field Policy

Decision record for the optional support-localized `gloss` comprehension aid.

## What `gloss` is

A `gloss` is the **target-language sentence translated into the child's support
language** (`en`/`es`/`fr`/`de`/`hi`), with any fill-in blank kept as `____` so
the answer is never revealed. It aids comprehension for `meaning` items and for
learners whose L1 is not English.

```ts
readonly gloss?: LocalizedString; // optional, all 5 support keys when present, each contains `____`
```

Type: [apps/web/src/components/game/languagebee/types/languageBeeGrammar.ts](../apps/web/src/components/game/languagebee/types/languageBeeGrammar.ts)
Validation: [apps/web/src/components/game/languagebee/__tests__/grammarContent.compliance.test.ts](../apps/web/src/components/game/languagebee/__tests__/grammarContent.compliance.test.ts)

## The rule (when `gloss` is justified)

> Add `gloss` **only** to a content type where the child is shown a full
> target-language **sentence/phrase** AND that sentence has **no other
> standalone L1 rendering** in the same item.

If the item already carries its meaning through a `LocalizedString` field
(e.g. `definition`, `exampleSentence`) or a multi-language record
(e.g. `Record<'en'|'es', string>`), a `gloss` is **redundant** — do not add it.

Do **not** add `gloss` speculatively to empty/placeholder content types. Add it
to a type's interface **at the time that content is authored** (the grammar
precedent), never before.

## Inventory & verdicts (2026-06-26 deep research)

### Populated content — verdict

| Content type | Target-text field | L1 meaning already present | Verdict |
|---|---|---|---|
| **Grammar practice** (`GrammarPracticeItem`) | cloze sentence in `prompt` + `answer` | ❌ `prompt` is an *instruction*, not a translation of the sentence | **ADD — done** |
| Words — Flashcard, MeaningToWord, Pronunciation, WordChallenge, EmotionMatching (`MultiLangWordEntry`) | `word` (single word) | ✅ `definition: LocalizedString` | Redundant — skip |
| SentenceToWord cloze (`MultiLangWordEntry.exampleSentence`) | example sentence | ✅ `exampleSentence: LocalizedString` (en/hi key = gloss) | Redundant — skip |
| Bee Café phrases (`ChoiceContent.phrase`) | target phrase | ✅ `phrase: Record<'en'\|'es', string>` (non-target key = gloss) | Redundant — skip |

### Empty skeletons (~2-3 lines/file) — defer

`dialogs`, `idioms`, `reading`, `listening`, `phrases`, `collocations`,
`functions`, `speaking`, `writing`, `assessments`, `pronunciation` packs.

These have no authored content and no finalized item interface. **Do not add
`gloss` now.** When each layer is authored, decide per the rule above:

- **Likely STRONG when authored:** idioms (literal translation misleads —
  gloss should explain *meaning*), dialogs, reading/listening passages — full
  multi-sentence target text with no other L1 rendering.
- **Likely redundant:** single-word pronunciation/collocation items that will
  carry a `definition` LocalizedString.

## Authoring rules for `gloss` (when used)

- Support language only (`en`/`es`/`fr`/`de`/`hi`) — all 5 keys non-empty.
- Cloze items: keep the blank as `____`; never reveal the answer.
- Idioms: explain the *meaning*, not a literal word-by-word translation.
- Compliance: the conditional test enforces all-5-keys + `____` when `gloss`
  is present; absent `gloss` stays green (no backfill required).

## Out of scope

- **No backfill** of existing grammar files — `gloss` is optional.
- **Renderer support is deferred** — no game currently displays `gloss`.
- Bee Café / SentenceToWord renderer changes are deferred game/engine work.

---

# Practice-item feedback / teaching notes — policy (decided 2026-06-26)

Decision on whether practice items should explain *why* the answer fits.

## Decision

- **Policy now. Schema later. Content field only when the UI consumes it.**
- Do **not** add any feedback field to content yet — there is still **no
  renderer** (neither `prompt` nor `gloss` is displayed). A third unrendered
  field is dead data plus a ×5-locale authoring tax.
- Add it **only when a Review / Results / parent-insight surface exists** —
  that surface is its real consumer (post-session review, never first attempt).
- Roll it out exactly like `gloss` did: optional field → conditional
  compliance → new topics only → **no broad backfill**.

## Schema (when a UI consumes it)

Flat, optional, **A2+** to start. Avoid a nested `feedback` object (premature
wrapper). Add siblings, not nests:

```ts
readonly teachingNote?: LocalizedString;            // MVP: one short reason the answer fits
readonly distractorHints?: Record<string, LocalizedString>; // LATER, trap topics only, analytics-driven
```

## Authoring rules (when used)

- One sentence, ~8–14 words; name the **cue/rule**, not "Correct/Wrong".
- One plain string serves all age bands — **do not fork by age**.
- Shame-free; the banned-words compliance check must extend to `teachingNote`.
- Show in **review mode** first (ages 8+), never interrupt a young child's
  first attempt (Commandment #2).
- `distractorHints` explain the *rule*, never "you were wrong".

## Backfill priority (when the surface is built)

- **First (trap topics):** `irregular-verbs-present`, `ser-estar`,
  `gender-agreement`, `comparatives` (mejor/peor), `past-simple`.
- **Wait (self-explaining via forcing clause/form):** `articles`,
  `basic-questions`, `pronouns`, `negation`, `present-simple`, `frequency`,
  `future-basic`.

## Final stance

- **Do now:** lock this policy; keep authoring A2 content as-is.
- **Do next:** add optional `teachingNote?` + conditional compliance when
  Review/Results is built; author for new topics; backfill the 5 trap topics.
- **Defer:** `distractorHints` until session analytics prove confusion.
- **Never:** mandatory feedback, age-forked feedback strings, nested `feedback`
  object, feedback on a young child's first attempt.
