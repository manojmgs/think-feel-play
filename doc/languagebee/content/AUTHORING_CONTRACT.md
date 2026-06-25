# Language Bee Content Authoring Contract

**Version:** 2.0  
**Status:** Active  
**Audience:** Product, Curriculum, Engineering, AI-assisted content authors  
**Canonical path:** `doc/languagebee/content/AUTHORING_CONTRACT.md`  
**Applies to:** Bee Café, School Day, Birthday Party, and future Language Bee scenario packs

---

## 1. Purpose

This contract defines how Language Bee scenario content must be authored before it is imported into the production catalog.

The goal is to keep content:

- child-safe
- CEFR-aligned
- age-aware
- shame-free
- deterministic to integrate
- easy to review in JSON before code changes
- compatible with the current Bee Café engine, catalog selector, and renderer

This contract exists because authored JSON is the source of truth for scenario content. Engineering should not silently invent missing narration, reactions, repair text, or learning intent during integration.

---

## 2. Source-of-Truth Rule

All authored scenario content must first be saved under:

```text
doc/languagebee/content/
```

Do **not** use:

```text
docs/
```

The on-disk JSON file is the canonical authored source.

Conversation output from Claude, Copilot, or any other AI is only an editorial preview until it is saved into `doc/languagebee/content/`.

No catalog import should happen before the JSON file exists on disk.

---

## 3. Current Canonical Content Files

Current authored sources include:

```text
doc/languagebee/content/bee-cafe-a1-en-es-off-target.json
doc/languagebee/content/bee-cafe-a2-en-es.json
```

Future files should follow predictable names, for example:

```text
doc/languagebee/content/bee-cafe-b1-en-es.json
doc/languagebee/content/school-day-a1-en-es.json
doc/languagebee/content/birthday-party-a1-en-es.json
```

---

## 4. Scenario Pack Model

Each CEFR variant is its own authored scenario pack.

Use this model:

```text
context = stable family key
id      = concrete pack id
cefr    = level this pack targets
```

Examples:

```text
context: cafe
id: cafe-order
cefr: A1

context: cafe
id: cafe-order-a2
cefr: A2

context: cafe
id: cafe-order-b1
cefr: B1
```

Do not assume that all CEFR variants share the same pack id.

The current selector serves the highest authored CEFR tier that is less than or equal to the child’s current CEFR level.

Example:

```text
Child CEFR: B2
Authored cafe packs: A1, A2
Selected pack: A2
```

Authors must therefore treat each authored CEFR tier as a complete playable experience.

---

## 5. Required Top-Level JSON Shape

Each authored pack should include:

```json
{
  "context": "cafe",
  "cefr": "A2",
  "languagePair": {
    "support": "en",
    "target": "es"
  },
  "ageBands": ["6-7", "8-10", "11-13", "14-18"],
  "scenarioId": "cafe-order-a2",
  "beats": []
}
```

Top-level fields:

- `context`: scenario family, for example `cafe`, `school`, `birthday`.
- `cefr`: target CEFR tier.
- `languagePair.support`: narration/help language.
- `languagePair.target`: language the child is practicing.
- `ageBands`: eligible canonical age bands.
- `scenarioId`: concrete pack id.
- `beats`: ordered scenario beats.

---

## 6. Canonical Age Bands

Use only these canonical age bands:

```text
3-5
6-7
8-10
11-13
14-18
```

Rules:

- A1 may include `3-5` only when content is genuinely suitable for pre-readers.
- A2, B1, and B2 should use:

```json
["6-7", "8-10", "11-13", "14-18"]
```

- Do not use legacy bands:

```text
5-7
14-17
```

- Do not narrow A2/B1/B2 by age band unless there is a specific product decision.
- CEFR level is the main difficulty gate. Age band is an eligibility and experience-shaping axis.

---

## 7. Beat Structure Rules

Beat skeleton should stay recognizable across CEFR tiers.

Allowed evolution rule:

```text
At most one beat may be added or replaced per CEFR jump.
```

If a beat is added, place it near the end and make it droppable. The engine can trim trailing beats for younger or lower-attention profiles.

Example Café ladder:

```text
A1: greet → order → customize → thank
A2: greet → order → confirm → thank
B1: greet → order → confirm → thank → small-problem
B2: greet → order → confirm → thank → preference-justification
```

---

## 8. Required Beat Shape

Each beat must include:

```json
{
  "id": "order",
  "intent": "Bee orders a warm drink and asks for one polite adjustment.",
  "prompt": {
    "en": "The barista asks what Bee would like.",
    "es": "El camarero pregunta qué quiere Bee."
  },
  "reactions": {
    "warm": {
      "en": "The barista smiles warmly.",
      "es": "El camarero sonríe con cariño."
    },
    "neutral": {
      "en": "The barista nods.",
      "es": "El camarero asiente."
    },
    "shy": {
      "en": "The barista waits kindly.",
      "es": "El camarero espera con amabilidad."
    }
  },
  "choices": []
}
```

Fields:

- `id`: lowercase kebab-case beat id.
- `intent`: short English authoring note; useful for review.
- `prompt`: support-language narration shown/heard before choices.
- `reactions`: per-warmth responses used after on-target choices.
- `choices`: child-selectable phrases.

Important:

- `prompt` and `reactions` are mandatory.
- Do not rely on engineering to invent them during catalog import.
- Reactions must be kind, warm, in-character, non-judgmental, and shame-free.

---

## 9. Required Choice Shape

Each choice must include:

```json
{
  "id": "order-warm",
  "conceptId": "cafe-order",
  "warmth": "warm",
  "phrase": {
    "en": "A small cocoa with extra warm milk, please!",
    "es": "Un cacao pequeño con leche caliente, ¡por favor!"
  },
  "outcome": {
    "kind": "on-target"
  }
}
```

Fields:

- `id`: lowercase kebab-case and unique within the beat.
- `conceptId`: lowercase kebab-case, usually prefixed by context, for example `cafe-order`.
- `warmth`: one of `warm`, `neutral`, `shy`.
- `phrase.en`: English support phrase.
- `phrase.es`: Spain Spanish target phrase.
- `outcome.kind`: `on-target` or `off-target`.

Production catalog convention:

- On-target choices may omit `outcome` during TypeScript import if the current `ChoiceContent` convention treats absent outcome as on-target.
- Authored JSON should still include `outcome.kind` for review clarity.

---

## 10. Off-Target Choice Rules

Off-target choices are allowed, but must be controlled.

Rules:

- Maximum one off-target choice per beat.
- A1 and A2 should usually ship only one off-target across the full scenario.
- The off-target choice must be plausible, not nonsense.
- The off-target choice must still be a real phrase the child could say.
- Never add two off-target choices to the same beat.

Example:

```json
{
  "id": "order-iced-lemonade",
  "conceptId": "cafe-order-wrong-item",
  "warmth": "shy",
  "phrase": {
    "en": "An iced lemonade, please.",
    "es": "Una limonada con hielo, por favor."
  },
  "outcome": {
    "kind": "off-target",
    "mistakeType": "comprehension",
    "repair": {
      "en": "Bee feels a little cold today and is dreaming of a warm cocoa. You can try again or keep it.",
      "es": "Bee tiene un poco de frío hoy y sueña con un cacao caliente. Puedes intentarlo otra vez o quedarte con esto."
    }
  }
}
```

---

## 11. Active Off-Target Outcome Contract

The current active off-target outcome shape is:

```json
{
  "kind": "off-target",
  "mistakeType": "comprehension",
  "repair": {
    "en": "...",
    "es": "..."
  }
}
```

Active rules:

- `kind` must be `off-target`.
- `mistakeType` must be valid.
- `repair.en` and `repair.es` are mandatory.
- Repair must offer agency.
- Repair must be in-fantasy and shame-free.

Do not author `outcome.reaction` yet.

---

## 12. Deferred Off-Target Acknowledgement Field

A future version may support an additional off-target acknowledgement field, for example:

```json
{
  "kind": "off-target",
  "mistakeType": "comprehension",
  "reaction": {
    "en": "The barista hears Bee kindly.",
    "es": "El camarero escucha a Bee con amabilidad."
  },
  "repair": {
    "en": "...",
    "es": "..."
  }
}
```

This is deferred.

Do not include `reaction` inside `outcome` until the content type, `toScenario`, engine, and renderer explicitly support it.

For now:

```text
Off-target = repair only.
```

---

## 13. Canonical MistakeType Taxonomy

Use only this platform taxonomy:

```text
recall
meaning
pronunciation
word-order
gender-article
false-friend
comprehension
```

Do not invent new values.

Do not use:

```text
vocabulary
grammar
phonology
register
```

Mapping rules:

- `vocabulary` → use `recall`.
- `grammar` → choose `word-order` or `gender-article` when appropriate.
- `phonology` → use `pronunciation`.
- `register` → do not use as `mistakeType`; handle informality through `warmth` or defer until the platform ships a register type.

Rules of thumb:

- `recall`: child could not retrieve the needed word.
- `meaning`: child chose the wrong sense of a known word.
- `pronunciation`: spoken/heard form mismatch.
- `word-order`: syntax or sequencing issue.
- `gender-article`: article or gender mismatch.
- `false-friend`: similar-looking word misled the child.
- `comprehension`: child misread the situation, goal, or story context.

---

## 14. Repair Copy Safety Rules

Repair copy must:

- stay in the scenario fantasy
- be kind and non-punitive
- offer agency
- be CEFR-appropriate
- be age-safe
- avoid sarcasm
- avoid hard vocabulary above the pack’s CEFR

Repair copy must never use:

```text
wrong
incorrect
mistake
no
bad
fail
error
oops
```

Good repair pattern:

```text
Bee was hoping for the warm cocoa today. You can try again or keep it.
```

Bad repair pattern:

```text
No, that is wrong. Try again.
```

---

## 15. Spain Spanish Rules

For Spanish target content, use Spain Spanish by default.

Rules:

- Use `zumo`, not `jugo`.
- Use `cacao` for the chocolate drink.
- Use `hasta luego` in friendly café/social goodbye settings.
- Use `por favor`, `gracias`, and `perdona` naturally.
- Use `vale` sparingly and only when natural.
- Do not use Latin American slang.
- Use `Bee` as a proper character name in Spanish.

Preferred examples:

```text
Quiero un zumo, por favor.
Un cacao pequeño con menos azúcar, por favor.
Gracias. Hasta luego.
Bee tiene un poco de frío hoy.
```

---

## 16. CEFR Style Rules

### A1

- Single words or very short phrases.
- Basic greetings, thanks, simple requests.
- One concrete intention.
- Avoid multi-clause sentences.

### A2

- Short polite real-life phrases.
- Simple adjustments such as size, sweetness, temperature, milk.
- Short confirmation phrases.
- Avoid complex subordinate clauses.

### B1

- Slightly longer turns.
- Simple problems or alternatives.
- Natural connectors.
- May include one small problem beat appended at the end.

### B2

- Polite negotiation or preference justification.
- Mild subordinate clauses.
- More nuanced choices.
- Still child-safe and not overly adult.

---

## 17. Warmth Axis

Use `warm`, `neutral`, and `shy` to represent social-emotional expression, not correctness.

- `warm`: expressive, confident, cheerful.
- `neutral`: simple, appropriate, clear.
- `shy`: hesitant but still valid and accepted.

A shy answer is not wrong.

Do not use `warmth` to shame the child.

---

## 18. Prompt and Reaction Tone

Prompts should:

- be short
- set the scene clearly
- stay in the scenario fantasy
- avoid burdening the child with too much text

Reactions should:

- acknowledge the child’s phrase warmly
- match the warmth level
- avoid judgmental language
- avoid correcting tone unless the outcome is off-target and handled by `repair`

Example reaction progression:

```json
"reactions": {
  "warm": {
    "en": "The barista smiles brightly.",
    "es": "El camarero sonríe con alegría."
  },
  "neutral": {
    "en": "The barista nods kindly.",
    "es": "El camarero asiente con amabilidad."
  },
  "shy": {
    "en": "The barista waits with a gentle smile.",
    "es": "El camarero espera con una sonrisa amable."
  }
}
```

---

## 19. Authoring Output Rules for AI Assistants

When asked to author content, AI assistants must output JSON only unless explicitly asked for review notes.

Rules:

- No markdown.
- No code fences.
- No commentary.
- No extra fields.
- Straight quotes only.
- Use the exact schema requested.
- Do not invent new mistake types.
- Do not use `docs/` paths.
- Do not suggest code changes unless asked.

---

## 20. Engineering Import Rules

Before importing content into TypeScript:

1. Save authored JSON under `doc/languagebee/content/`.
2. Review the JSON against this contract.
3. Import into `beeCafeContent.ts` or the correct scenario catalog file.
4. Preserve content exactly unless product review approves changes.
5. Add or update a small test proving:
   - the pack ships
   - selector chooses the expected CEFR tier
   - off-target outcome maps through `toScenario`
   - `mistakeType` is preserved
6. Run:

```powershell
pnpm vitest run apps/web/src/components/game/languagebee
npx tsc -b --noEmit
```

---

## 21. Known Selector Behavior

The selector currently serves:

```text
highest authored CEFR tier <= child CEFR
```

Therefore:

- Adding A2 changes what an A2/B1/B2 child sees.
- Tests that assert language pairing should pin CEFR explicitly.
- Tests that assert tier selection should explicitly name the expected pack id.

Example:

```text
A1 child + cafe context → cafe-order
A2 child + cafe context → cafe-order-a2
B2 child + cafe context + only A1/A2 authored → cafe-order-a2
```

---

## 22. Deferred Items

Deferred until separately approved:

- `outcome.reaction` support for off-target acknowledgements.
- Public JSON schema validator.
- Automated content import pipeline.
- B1/B2 authoring at scale.
- Full School/Birthday scenario ladder.
- Deep-linking scenario/world routes.
- Full localization beyond en/es.

---

## 23. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 2.0 | 2026-06-25 | Product + Architecture | Added mandatory prompt/reactions per beat, clarified selector behavior, locked canonical mistake taxonomy, clarified active off-target repair-only contract, and deferred `outcome.reaction` until code support exists. |
