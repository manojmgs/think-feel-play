# LanguageBee — Spanish Grammar A1→C2 Vertical Slice Verification

**Scope:** Read-only verification of Spanish grammar content as a complete vertical slice in the
LanguageBee module, A1 through C2, plus the three minor fixes that followed from the review.

**Verdict:** PARTIAL PASS — content verified and green; repository build is blocked only by an
unrelated, uncommitted `TargetLanguage` union WIP (parked French/German work) that is out of scope
for this slice.

---

## 1. Coverage

Target-first grammar content lives at:

```text
apps/web/src/components/game/languagebee/data/grammar/es/{a1,a2,b1,b2,c1,c2}/{topic}.ts
```

Each topic file exports a `GrammarConcept[]`, aggregated by `data/grammar/es/index.ts` into
`ES_GRAMMAR_CONCEPTS`. All six CEFR bands (A1, A2, B1, B2, C1, C2) are populated.

Each concept carries:

- `cefr` band and `ageBands` consistent with the platform Bloom/age gates.
- Worked `examples`.
- `practice` items with localized `prompt` (en/es/fr/de/hi), localized `gloss` containing the
  `____` blank, a single `answer`, `distractors`, and a `mistakeType`.

---

## 2. Validation Results

| Check                                   | Result |
| --------------------------------------- | ------ |
| LanguageBee unit/integration tests      | 578 passing |
| Reflection tests                        | 17 passing |
| `grammarContent.compliance.test.ts`     | 513 generated tests passing |
| `grammarSelect.test.ts`                 | 15 passing |
| `validate-content-all.ps1`              | passing |
| `npx tsc -b --noEmit`                   | FAILS — out-of-scope `TargetLanguage` WIP only |

The compliance test auto-grades every authored concept (structural, localization, and pedagogy
rules), including the rule that every gloss must contain the `____` blank.

---

## 3. Findings and Fixes

Three minor defects were identified during review and have been corrected:

1. **`relative-clauses-9` (MEDIUM — fairness).** The original prompt
   `La razón por ____ vine es importante.` accepted `la que` but admitted `la cual` as an equally
   valid formal alternative. Reworked to a defining subject relative on a thing —
   `El motivo ____ explica el retraso es simple.` (answer `que`) — which has exactly one defensible
   answer, with `quien`/`cuyo`/`donde` clearly wrong. All five prompt and five gloss locale keys
   preserved with the `____` blank; `mistakeType: 'recall'`.

2. **`reflexive-verbs-10` (LOW — labeling).** `mistakeType` changed from `'meaning'` to `'recall'`
   to align item 10 with items 1–9.

3. **`grammarContent.compliance.test.ts` (LOW — hygiene).** Removed stray `4` / `0` no-op tokens
   that had crept into the gloss-blank assertion block.

---

## 4. Out of Scope

- The `TargetLanguage` union WIP in `languageBeeLanguage.ts` and `packages/shared/src/types/languagebee.ts`
  (parked French/German work) — this is the sole cause of the `tsc -b` failure and was not touched.
- Dashboard grammar `conceptId` wiring — explicitly excluded from this slice.
