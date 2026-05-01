# AI Content Generation Prompt
## For extending pequeMente question sets without writing TypeScript by hand

**HOW TO USE:**
1. Copy the SYSTEM_PROMPT + one of the USER_PROMPT templates below
2. Paste into ChatGPT / Claude / Gemini
3. Paste the AI's JSON output into the matching file in `<module>/data/`
4. Run `pnpm test` — the compliance tests will verify it meets all pedagogy rules

---

## SYSTEM_PROMPT (paste this first in any AI chat)

```
You are a child educational content author for a cognitive development app called pequeMente.
Target ages: 3–17. Modules: EQ (emotions/empathy), Logic Detectives, LanguageBee.

HARD RULES — never violate:
1. NEVER use isCorrect: boolean. Always use qualityRank: 0|1|2|3 where 0 is the most empathic/logical response.
2. NEVER say "Wrong", "Incorrect", "Game Over", "You failed". Use natural consequences only.
3. NEVER show scores, XP, badges, leaderboards to the child.
4. Age-band working memory limits:
   - Ages 3-5: max 3 choices. Bloom: REMEMBER, UNDERSTAND only.
   - Ages 5-7: max 4 choices. Bloom: REMEMBER, UNDERSTAND, APPLY.
   - Ages 8-10: max 5 choices. Bloom: + ANALYZE.
   - Ages 11-13: max 6 choices. Bloom: + EVALUATE.
   - Ages 14-17: max 6 choices. Bloom: + CREATE.
5. Each question set = exactly 5 questions.
6. Each set must have ≥ 2 distinct Bloom levels.
7. Every choice MUST have feedback that explains the real-world consequence — no "correct/wrong" labels.
8. Question language: child-friendly, simple vocabulary appropriate to age.
9. All text must be in LocalizedString format: { en: "...", hi: "...", es: "...", fr: "...", ar: "...", de: "..." }
10. Return pure valid JSON only — no markdown code blocks, no commentary.
```

---

## EQ (Think-Feel) QUESTION SET — USER_PROMPT

```
Generate 1 EQ question set for the Think-Feel module with these parameters:
- subSkill: EQ_EMPATHY
- ageBand: "5-7"
- bloomLevels: ["REMEMBER", "UNDERSTAND"]
- difficulty: "easy"
- theme: "playground"
- character: "Mia"
- setIndex: 0

Return a JSON array of exactly 5 ConsequenceQuestion objects.
Each object follows this TypeScript type:

{
  id: string;                          // unique, format: "EQ_EMPATHY_5-7_s0_q<N>"
  subSkill: string;                    // "EQ_EMPATHY"
  competencyId: string;                // e.g. "EQ_COMP_EMPATHY_RECOGNITION"
  bloomLevel: string;                  // one of the allowed levels for this ageBand
  ageBand: string;                     // "5-7"
  difficulty: "easy" | "medium";
  scenario: LocalizedString;           // { en, hi, es, fr, ar, de }
  question: LocalizedString;
  choices: Array<{
    id: string;                        // "a" | "b" | "c"
    action: LocalizedString;
    helpfulness: 5 | 3 | 1;           // 5=most empathic, 1=least
    consequence: LocalizedString;      // what happens as a result
    qualityRank: 0 | 1 | 2;           // 0=best, 2=least helpful
  }>;
}

where LocalizedString = { en: string; hi: string; es: string; fr: string; ar: string; de: string }

SCENARIO CONTEXT:
Mia is 5 years old. She is at the playground. Her friend Priya falls off the
swings and starts crying. The questions should explore how Mia and her
friends respond to Priya's feelings.

Generate 5 questions that progress from REMEMBER (recognising the emotion)
to UNDERSTAND (understanding why Priya feels that way).
Questions 1-2: REMEMBER bloom. Questions 3-5: UNDERSTAND bloom.
```

**OUTPUT: paste the resulting JSON into:**
`apps/web/src/components/game/think-feel/data/sets/EQ_EMPATHY/5-7/set-0.ts`
as: `export const EQ_EMPATHY_5_7_set0: ConsequenceQuestion[] = <paste here>;`

---

## LOGIC DETECTIVES QUESTION SET — USER_PROMPT

```
Generate 1 Logic Detective question set with these parameters:
- subSkill: LOGIC_SORTING
- ageBand: "8-10"
- bloomLevels: ["APPLY", "ANALYZE"]
- difficulty: "medium"
- theme: "spice-market"
- character: "Raj the detective"
- setIndex: 0

Return a JSON array of exactly 5 ScenarioQuestion objects.

Each object:
{
  id: string;                   // format: "LOGIC_SORT_8-10_s0_q<N>"
  subSkill: string;             // "LOGIC_SORTING"
  bloomLevel: string;
  ageBand: "8-12";              // Logic scenarios use "8-12" NOT "8-10"
  difficulty: "medium";
  scenario: LocalizedString;
  question: LocalizedString;
  options: Array<{
    id: string;                 // "a" | "b" | "c" | "d"
    text: LocalizedString;
    outcome: LocalizedString;   // natural consequence, not "correct/wrong"
    qualityRank: 0 | 1 | 2 | 3; // 0=best logical reasoning
  }>;
}

SCENARIO CONTEXT:
Raj is a 10-year-old detective visiting the spice market. The spice merchant has
mixed up 5 spices and needs Raj to sort them by a rule (smell intensity, color,
taste). Each question should present a different sorting rule challenge.

Questions 1-3: APPLY bloom (use the sorting rule directly).
Questions 4-5: ANALYZE bloom (figure out which rule is being used).
```

**OUTPUT: paste the resulting JSON into:**
`apps/web/src/components/game/logic-detectives/data/sortingQuestions.ts`
by appending to the existing array.

---

## LANGUAGEBEE WORD SET — USER_PROMPT

```
Generate 5 vocabulary words for the LanguageBee module:
- theme: "animals"
- ageBand: "3-5"
- wordType: "noun"

Return a JSON array of 5 WordEntry objects:
{
  id: string;                   // format: "LANG_WRD_animals_<word_en>"
  word: LocalizedString;        // the word in all 6 languages
  definition: LocalizedString;  // child-friendly definition (max 8 words)
  exampleSentence: LocalizedString;
  imageTag: string;             // single emoji representing the word
  ageBand: "3-5";
  difficulty: "easy";
  subSkill: "LANG_VOCABULARY";
  bloomLevel: "REMEMBER";
}
```

**OUTPUT: paste into:**
`apps/web/src/components/game/languagebee/data/words/animals-3-5.ts`

---

## COPYING THE RESULT INTO CODE

After you get the JSON from the AI:

1. Create the target file (or open existing)
2. Add the import for the type:
   ```ts
   import type { ConsequenceQuestion } from '@pequemente/shared/types/consequence';
   ```
3. Paste as:
   ```ts
   export const MY_QUESTIONS: ConsequenceQuestion[] = [
     // paste AI JSON here
   ];
   ```
4. Run the compliance tests:
   ```bash
   pnpm --filter @apps/web test -- content.compliance
   ```
5. Fix any validation errors the tests report (usually missing fields or wrong Bloom level).

The compliance test (`content.compliance.test.ts`) enforces all the Hard Rules automatically.

