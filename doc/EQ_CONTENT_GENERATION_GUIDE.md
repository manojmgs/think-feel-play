# EQ Content Generation Guide — Step-by-Step

> **Who:** Human who uses an external AI (ChatGPT, Claude, Gemini) to generate question batches
> **What:** Complete walkthrough from gap analysis → AI generation → code merge → validation
> **Version:** April 2026

---

## 🎯 PRIORITY ORDER — Generate in this exact order

### Phase 1 (Ship-blocker — do these first)
Target: `5-7`, `8-10` bands across all 10 sub-skills. These are the core active players.

| Priority | Sub-skill | Band | Sets to generate |
|----------|-----------|------|-----------------|
| 1 | EQ_EMPATHY | 5-7 | Sets 0–5 (6 × 5 = 30 questions) |
| 2 | EQ_EMPATHY | 8-10 | Sets 0–5 |
| 3 | EQ_EMOTION_AWARENESS | 5-7 | Sets 0–5 |
| 4 | EQ_EMOTION_AWARENESS | 8-10 | Sets 0–5 |
| 5 | EQ_SELF_REGULATION | 5-7 | Sets 0–5 |
| 6 | EQ_SELF_REGULATION | 8-10 | Sets 0–5 |
| 7 | EQ_CONFLICT_RESOLUTION | 5-7 | Sets 0–5 |
| 8 | EQ_CONFLICT_RESOLUTION | 8-10 | Sets 0–5 |

### Phase 2 (High value)
All sub-skills, bands `3-5` and `11-13`

### Phase 3 (Complete the set)
All sub-skills, band `14-17`

---

## 📋 STEP-BY-STEP WORKFLOW

### Step 1 — Find your gaps

Run the coverage gap analyzer:

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente\apps\web
npx tsx src/components/game/think-feel/tools/eqCoverageGapAnalyzer.ts
```

This prints a prioritized generation queue. Copy the first 5 items.

---

### Step 2 — Build your AI prompt

Open `doc/AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md`. Use **Section A (Think-Feel EQ)**.

**Build the prompt for ONE batch of 5 question sets:**

```
[PASTE THE ENTIRE MASTER SYSTEM PROMPT from doc/AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md]

---

[PASTE SECTION A — Think-Feel Generator]

---

Now generate 5 sets using the BATCH template (Section "BATCH GENERATION TEMPLATE"):

Generate 5 complete question sets for the following combinations:

1. subSkillId="EQ_EMPATHY", ageBand="5-7", setIndex=0, theme="In Their Shoes"
2. subSkillId="EQ_EMPATHY", ageBand="5-7", setIndex=1, theme="Different Families"
3. subSkillId="EQ_EMPATHY", ageBand="5-7", setIndex=2, theme="When It Hurts"
4. subSkillId="EQ_EMPATHY", ageBand="5-7", setIndex=3, theme="Kindness Ripples"
5. subSkillId="EQ_EMPATHY", ageBand="5-7", setIndex=4, theme="Standing Up"

EQ_EMPATHY sub-skill reference:
  description: Recognising and sharing others' feelings — step into their shoes, imagine how they feel
  coreCompetencies: [emotion-recognition, perspective-taking, compassionate-response]
  allowedQuestionTypes: [consequence-scenario, emotion-identification]
  ageBand 5-7 difficulty: easy
  teacherNote: Use characters children know (friends, family, pets). Avoid complex social dynamics.
  psychologistNote: Do NOT use fear-based consequences. Focus on relationship repair.
  brainTrainerNote: Max 4 choices. One gentle reminder hint per question OK.

EXAMPLES (match this exact structure):

[PASTE 2 example questions from eqDimensionedQuestions.ts — see Section "Existing Questions" below]
```

---

### Step 3 — Copy existing examples for the AI

From `eqDimensionedQuestions.ts`, find 2 questions for the same age band (use the `getEQQuestions` output). Alternatively, paste these universal examples:

```typescript
// EXAMPLE 1: EQ_EMPATHY, 5-7 band, correct structure
{
  id: 'eq-empathy-5-7-s0-1',
  subSkill: 'EQ_EMPATHY',
  ageBand: '5-7',
  context: 'playground',
  perspective: 'observer',
  emotionalProximity: 'friend',
  regulationRequired: 1,
  track: 'EQ',
  scenario: {
    text: {
      en: "Luna sees Ravi sitting alone at lunch. He looks sad and is staring at his food.",
      hi: "लूना देखती है कि रवि दोपहर के खाने में अकेले बैठा है। वह उदास दिखता है और अपने खाने को देख रहा है।",
      es: "Luna ve a Ravi sentado solo en el almuerzo. Parece triste y mira su comida.",
      fr: "Luna voit Ravi assis seul au déjeuner. Il semble triste et regarde sa nourriture.",
      ar: "ترى لونا رافي جالساً وحيداً أثناء الغداء. يبدو حزيناً وينظر إلى طعامه.",
      de: "Luna sieht Ravi allein beim Mittagessen sitzen. Er sieht traurig aus und starrt auf sein Essen.",
    },
  },
  choices: [
    {
      id: 'c1',
      action: {
        en: "Goes over and asks 'Are you okay? Can I sit with you?'",
        hi: "पास जाती है और पूछती है 'क्या तुम ठीक हो? क्या मैं तुम्हारे पास बैठ सकती हूँ?'",
        es: "Se acerca y pregunta: '¿Estás bien? ¿Puedo sentarme contigo?'",
        fr: "S'approche et demande: «Tu vas bien? Je peux m'asseoir avec toi?»",
        ar: "تذهب إليه وتسأل: 'هل أنت بخير؟ هل أستطيع الجلوس معك؟'",
        de: "Geht hin und fragt: 'Geht es dir gut? Darf ich mich zu dir setzen?'",
      },
      qualityRank: 3,
      outcome: {
        text: {
          en: "Ravi's face softens. He says 'Yes please.' Luna's small step made the whole lunch better.",
          hi: "रवि का चेहरा नरम हो जाता है। वह कहता है 'हाँ, कृपया।' लूना के छोटे कदम ने पूरा दोपहर का खाना बेहतर बना दिया।",
          es: "La cara de Ravi se suaviza. Dice: 'Sí, por favor.' El pequeño paso de Luna mejoró todo el almuerzo.",
          fr: "Le visage de Ravi s'adoucit. Il dit: 'Oui, s'il te plaît.' Le petit geste de Luna a rendu tout le déjeuner meilleur.",
          ar: "يلين وجه رافي. يقول: 'نعم، من فضلك.' خطوة لونا الصغيرة جعلت الغداء أكمله أفضل.",
          de: "Ravis Gesicht entspannt sich. Er sagt: 'Ja, bitte.' Lunas kleiner Schritt hat das ganze Mittagessen besser gemacht.",
        },
      },
    },
    {
      id: 'c2',
      action: {
        en: "Waves hello from across the room and keeps eating",
        hi: "दूर से हाय कहती है और खाना खाती रहती है",
        es: "Saluda desde el otro lado de la habitación y sigue comiendo",
        fr: "Fait un signe de la main de loin et continue à manger",
        ar: "تلوح له من بعيد وتستمر في الأكل",
        de: "Winkt von der anderen Seite und isst weiter",
      },
      qualityRank: 1,
      outcome: {
        text: {
          text: {}, // will be filled
        },
        // ... AI fills this
      },
    },
  ],
}
```

---

### Step 4 — Paste to AI and collect output

1. Open ChatGPT (GPT-4 or later) / Claude 3 / Gemini 1.5 Pro
2. Start a **new conversation** with fresh context
3. Paste your assembled prompt
4. Wait for the TypeScript output
5. If output is cut off — say "continue from where you stopped"

**Important AI settings:**
- Temperature: Medium (balanced creativity)
- Request format: TypeScript code blocks only, no markdown narrative

---

### Step 5 — Drop the generated content into the codebase

The AI will generate `ContentRow[]` objects. Find the right place in `eqDimensionedQuestions.ts`:

```typescript
// In CONTENT_BANK initialization, add your authored content:
// Replace the key that was previously empty (relying on generateFallbackContent)

CONTENT_BANK['EQ_EMPATHY:5-7:0'] = [
  // PASTE THE 5 ContentRow objects the AI generated for set 0
  {
    scenarioEn: "...",
    scenarioHi: "...",
    scenarioEs: "...",
    scenarioFr: "...",
    scenarioAr: "...",
    scenarioDe: "...",
    choices: [ ... ],
  },
  // ... 4 more
];
```

**Where to add it:** Look for the `CONTENT_BANK` constant declaration (line ~174). Add entries immediately after it:

```typescript
const CONTENT_BANK: Record<string, ContentRow[]> = {
  // ── EQ_EMPATHY 5-7 (authored April 2026) ──────────────────────────────────
  'EQ_EMPATHY:5-7:0': [ /* Set 0: "In Their Shoes" */ ... ],
  'EQ_EMPATHY:5-7:1': [ /* Set 1: "Different Families" */ ... ],
  // ... etc
};
```

---

### Step 6 — Validate

Run the quality validator:

```powershell
cd C:\Users\Manoj.Singh\IdeaProjects\pequeMente\apps\web
npx vitest run src/components/game/think-feel/__tests__/eqContentQuality.validator.test.ts
```

**All 27 P0/P1 tests must pass.** If any fail, the error message tells you exactly which question ID and which rule was violated.

**Common AI mistakes and fixes:**

| AI mistake | Validator error | Fix |
|-----------|----------------|-----|
| `qualityRank: true` | "invalid qualityRank" | Change to `0|1|2|3` |
| All choices rank 3 | "missing qualityRank=0" | Add a rank-0 impulsive choice |
| All choices same rank | "binary grading" | Spread ranks: 3, 2, 1, 0 |
| Empty hi/es translation | "too short" | Ask AI to re-generate that translation |
| "That's wrong" in outcome | "banned word" | Ask AI to rephrase as consequence |
| 5 choices for age 5-7 | "choice count" | Remove one choice |
| Same scenario across questions | "identical scenario" | Ask AI to vary scenarios |

---

### Step 7 — Once first batch is authored

In `eqContentQuality.validator.test.ts`, change:

```typescript
const AUTHORED_CONTENT_ONLY = false;
```

to:

```typescript
const AUTHORED_CONTENT_ONLY = true;
```

This ACTIVATES the 8 additional quality checks (cultural diversity, scenario uniqueness, full gradient, etc.).

---

## 📊 PROGRESS TRACKING

| Sub-skill | 3-5 | 5-7 | 8-10 | 11-13 | 14-17 | Total |
|-----------|-----|-----|------|-------|-------|-------|
| EQ_EMOTION_AWARENESS | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| EQ_SELF_AWARENESS | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| EQ_EMOTION_UNDERSTANDING | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| EQ_SELF_REGULATION | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| EQ_EMPATHY | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| EQ_SOCIAL_SKILLS | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| EQ_CONFLICT_RESOLUTION | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| EQ_RELATIONSHIPS | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| EQ_ETHICS | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| EQ_RESILIENCE | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | 0/30 |
| **Total** | | | | | | **0/300** |

Legend: ⬜ = fallback stub | 🟡 = partial | ✅ = all 6 sets authored

Mark each cell with ✅ when all 6 sets for that sub-skill × band are authored and the validator passes.

---

## ⚠️ PROMPT GAPS FOUND (vs existing template)

The existing `doc/AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md` is good but missing these for EQ specifically:

### Gap 1: Wrong TypeScript interface

The template says `ScenarioQuestion` but the codebase uses `ContentRow` (internal) → `EQQuestionDimensions` (exported). **Fix:** Tell the AI to generate `ContentRow[]` format:

```
Output format: TypeScript ContentRow[] objects (5 items per set):
interface ContentRow {
  scenarioEn: string;
  scenarioHi: string;
  scenarioEs: string;
  scenarioFr: string;
  scenarioAr: string;
  scenarioDe: string;
  choices: Array<{
    id: string;
    actionEn: string; actionHi: string; actionEs: string;
    actionFr: string; actionAr: string; actionDe: string;
    qualityRank: 0 | 1 | 2 | 3;
    outcomeEn: string; outcomeHi: string; outcomeEs: string;
    outcomeFr: string; outcomeAr: string; outcomeDe: string;
  }>;
}
```

### Gap 2: No Bloom level declaration in EQ template

Section A doesn't instruct the AI to add `bloomLevel` to each question. Add this to your prompt:

```
BLOOM REQUIREMENT:
Each question must also include:
  bloomLevel: 'REMEMBER' | 'UNDERSTAND' | 'APPLY' | 'ANALYZE' | 'EVALUATE' | 'CREATE'

For ageBand 5-7: only REMEMBER, UNDERSTAND, APPLY allowed
For ageBand 8-10: also ANALYZE allowed
Spread bloom levels across the 5 questions in a set (don't all use APPLY).
```

### Gap 3: Set 5 (index 5) is "Bloom Climax Set" — needs special instruction

```
SPECIAL RULE for setIndex=5:
This is the "Bloom Climax Set" — readiness probe for age band promotion.
ALL 5 questions must use the MAXIMUM eligible Bloom level for this band:
  3-5 → all UNDERSTAND
  5-7 → all APPLY
  8-10 → all ANALYZE
  11-13 → all EVALUATE
  14-17 → all CREATE
The scenarios should feel like a "final challenge" of this age band.
```

### Gap 4: Template doesn't specify character names per band

Add this to your prompt for character diversity:

```
CHARACTER RULES:
3-5 band: Use animal characters only — rotate: Benny Bear, Sofia Squirrel, Milo Mouse, Priya Parrot, Omar Otter, Luna Lion, Kofi Caterpillar (spread ≥3 species across 5 questions)
5-7 band: Named human children — use names from: [Indian: Ravi, Ananya, Dev | Hispanic: Sofia, Mateo, Camila | Western: Liam, Emma, Jack | EastAsian: Mei, Yuki | African: Amara, Kofi | MENA: Noor, Layla]
8-10+ bands: Same diversity pools, but older character contexts (tweens, not young children)
MANDATE: Every 5-question set must have character names from ≥3 different cultural pools.
```

---

## 🔄 THE REGENERATION LOOP

If a question fails validation after pasting, use this prompt to fix it:

```
The following question from your previous output failed validation:

Question ID: [ID]
Error: [PASTE THE TEST ERROR MESSAGE]

Please rewrite ONLY this question, keeping the same subSkill, ageBand, setIndex, and theme.
Fix the specific error. Keep all other questions unchanged.
Return ONLY the fixed ContentRow object, nothing else.
```

---

## 📈 REALISTIC TIMELINE

| Phase | Sets to author | Questions | Est. AI batches (5 sets each) | Time |
|-------|---------------|-----------|-------------------------------|------|
| Phase 1 | 8 sub-skills × 2 bands × 6 sets = 96 | 480 | 20 batches | 2-3 days |
| Phase 2 | 10 × 2 bands × 6 = 120 | 600 | 24 batches | 2-3 days |
| Phase 3 | 10 × 1 band × 6 = 60 | 300 | 12 batches | 1-2 days |
| **Total** | **300 sets** | **1,500 questions** | **56 batches** | **~7 days** |

Each AI batch takes ~5-10 minutes (generation + validation + merge).

---

*Document auto-generated from gap analysis on 2026-04-30. Update progress table manually.*

