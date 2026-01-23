# ScenarioQuestions — Technical Spec (Blueprint v3.1)

**Status:** Canonical for implementation (Logic Detectives first)  
**Scope:** ScenarioQuestions only (does not replace legacy `AgeGroup` pipelines)

---

## 1) Why ScenarioQuestions?
ScenarioQuestions are consequence-first, anti-guessing decision puzzles.

- No right/wrong labels during play
- Each choice reveals a **3-step consequence chain**
- Attempts are tracked **per scenario instance**
- Supports age-banded UX using **`ageBand`** without breaking existing `AgeGroup`

---

## 2) Data contract (v1)

### 2.1 Types
- `ageBand`: `"8-12" | "12-15"` (required)
- `difficulty`: `"easy" | "medium" | "hard" | "expert"`
- `domain.primary`: `"critical-thinking" | "math" | "science" | "language" | "creativity"`

### 2.2 Core shapes
Each choice contains an `attemptResult` with a 3-step narrative:

- `step1` immediate result
- `step2` secondary consequence
- `step3` final outcome

Optional for non-optimal choices:
- `tryAgainPrompt`

Required on every ScenarioQuestion:
- `domain`
- `tokenConfig`
- `reflectionGate` (for 8+ content; canonical triggersAfter=3)

---

## 3) Canonical behavior rules

### 3.1 Attempts and reflection gate
- Attempts 1–3: free retries
- Attempt 4+: gated by reflection prompt
- Canonical setting: `reflectionGate.triggersAfter = 3`

### 3.2 One-sentence rationale (soft)
After each choice, show an optional rationale prompt:
- “One sentence (optional): Why do you think this helps most?”
- Never blocks progress

### 3.3 Post-solution analysis (12–15)
For `ageBand === "12-15"`:
- Show a short positive `summary`
- Offer optional “Tap for full breakdown” deep-dive metrics

### 3.4 Planning tokens (12–15 only)
- Scope: **session** (resets each play session)
- Starting tokens: 5
- Max tokens: 10
- Spend rules (canonical): retries after reflection gate cost 1 token

### 3.5 Multiplier rounding policy
- Canonical constant: `MULTIPLIER_ROUNDING = 'floor'`
- All multiplier math uses `Math.floor`

---

## 4) Module map (where to change things)

### 4.1 Content
- Logic Detectives pack: `src/data/scenarioQuestions/logicDetectives.ts`

### 4.2 Pack registry (runtime-extensible)
- Registry: `src/data/scenarioQuestions/packs.ts`

Key properties:
- `ScenarioQuestionsPackId` is a **string** (runtime-extensible)
- Unknown `packId` must **fallback** to `DEFAULT_SCENARIO_QUESTIONS_PACK_ID`
- Packs can be added at runtime using `registerScenarioQuestionsPack(pack)`

Add a new pack (example: math):
1) Create a file: `src/data/scenarioQuestions/math.ts` exporting `mathScenarioQuestions: ScenarioQuestion[]`
2) Register it (at boot or where appropriate):
   - `registerScenarioQuestionsPack({ id: 'math', questions: mathScenarioQuestions })`
3) Request using API:
   - `ScenarioQuestionsAPI.list({ packId: 'math', ageBand: '8-12', count: 5 })`

### 4.3 API
- ScenarioQuestions API: `src/api/scenarioQuestions.ts`

### 4.4 UI
- Scenario renderer: `src/components/game/ScenarioCard.tsx`
- Game controller/wiring: `src/components/game/ThinkFeelGame.tsx`

### 4.5 Tokens
- Planning tokens engine: `src/services/TokenService.ts`
- Canonical multipliers: `src/constants/domains.ts`

### 4.6 Backwards compatibility
- Legacy import bridge (temporary): `src/data/domains.ts` re-exports `src/constants/domains.ts`

---

## 5) Extensibility notes (math/science/language)
To add a new domain scenario set:
1. Add scenarios under `src/data/scenarioQuestions/<gameOrDomain>.ts`
2. Keep domain multipliers in `src/constants/domains.ts` only
3. Register the pack with `registerScenarioQuestionsPack()`

---

## 6) QA checklist
- ✅ ageBand is present and correct on all ScenarioQuestions
- ✅ reflection gate appears only on attempt 4+
- ✅ no correctness labels are shown during play
- ✅ tokens appear only for 12–15 and only spent after gate
- ✅ post-solution analysis summary+deep dive only for 12–15
- ✅ multiplier rounding is floor
