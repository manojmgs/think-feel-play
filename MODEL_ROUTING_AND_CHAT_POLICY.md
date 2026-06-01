# Model Routing And Chat Policy

## Purpose
This document defines when to change:
- model
- prompt template
- agent rules
- chat window/session

It is designed for cost control, quality control, and predictable AI-assisted implementation.

---

## 1. Core Principles

### 1.1 Start cheap
Default to the smallest model that can solve the task.

### 1.2 One focused task per prompt
Each prompt should contain:
- one task
- one scope
- one validation command

### 1.3 Validation is the source of truth
A change is accepted only after validation passes.

For content-platform work, the default validation command is:

```powershell
.\validate-content-all.ps1
```

### 1.4 Stable context lives in files
Do not repeat large rule blocks in every prompt if the rules already exist in:
- `.github/agents/content.agent.md`
- model-specific prompt files
- context packs

### 1.5 New chat is for clarity, not primarily for token cache
Stable prompt files help cache-friendliness.
New chat windows help task isolation and reduce drift.

---

## 2. When To Change `content.agent.md`

Keep `content.agent.md` stable by default.

Change it only when one of these happens:

### 2.1 Permanent workflow rule changes
Examples:
- validation command changes
- allowed scope changes
- banned patterns change
- architecture policy changes

### 2.2 Repeated model drift appears
Examples:
- model keeps touching `apps/*`
- model keeps redesigning architecture
- model keeps printing long analysis
- model keeps ignoring "one task only"

### 2.3 Team-wide engineering policy changes
Examples:
- repository contract changes become allowed by default
- adapter/API layer becomes part of standard allowed scope
- new mandatory validation rules are introduced

Do **not** change `content.agent.md` for:
- one-off feature instructions
- temporary project quirks
- tiny output preferences for one task

### Rule
If the rule should apply to many future tasks, update `content.agent.md`.
If it is only for one task, keep it in the prompt.

---

## 3. When To Change Prompt Template Files

Examples:
- `.github/agents/content-mini.prompt.md`
- `.github/agents/content-mini-single-task.prompt.md`

Change them only when:
- the reusable prompt structure improves
- model behavior changes in a repeatable way
- the default output format should change permanently
- token reduction policy changes in a reusable way

Do **not** change them:
- after every task
- for every small feature
- because of one bad model output

### Rule
Prompt files are reusable operating templates, not per-task instructions.

---

## 4. Model Routing Policy

### Default Model
## GPT-5 mini

Use for:
- one helper method
- one validation fix
- one service method
- one smoke update
- one adapter/wrapper method
- filtering/grouping/sorting/pagination
- DTO builders
- small deterministic tasks

### Rule
Start with GPT-5 mini unless there is a clear reason not to.

---

### Escalate to GPT-5.4 mini when

#### 4.1 Validation fails twice
If GPT-5 mini attempts do not stabilize after two passes, escalate.

#### 4.2 Multi-file coordination becomes harder
Examples:
- 3+ tightly-coupled files
- service + repository + mapper coordination
- smoke + facade + service mismatch
- stronger reasoning needed but still implementation-focused

#### 4.3 Controlled behavior-preserving refactor is needed
Examples:
- splitting 600-line files
- extracting helper modules
- preserving public API while reorganizing internals

### Rule
Use GPT-5.4 mini for controlled restructuring and harder multi-file edits.

---

### Escalate to GPT-5.4 when
Use for:
- architecture decisions
- difficult design tradeoffs
- deep type debugging
- deciding boundaries between modules/services
- reviewing GPT-5 mini / GPT-5.4 mini output

### Rule
Use GPT-5.4 when the main work is thinking, not just implementing.

---

### Use Claude Sonnet when
Use for:
- heavier frontend implementation
- React/Next.js cleanup
- readability improvements
- moderate debugging outside cheap deterministic content tasks

---

### Use Claude Opus when
Use rarely, only for:
- education quality review
- age appropriateness review
- psychology-sensitive content review
- high-stakes learning design review
- high-stakes architecture tradeoff analysis

---

## 5. When To Change Chat Window / Session

### Stay in the same chat when
Use the same chat if all are true:
- same model
- same type of task
- direct continuation
- same file or closely-related files
- short context is still helping

Examples:
- add one helper
- fix the smoke for the helper just added
- fix one validation error from the last change

---

### Start a new chat when

#### 5.1 Task type changes
Examples:
- helper addition -> refactor
- implementation -> architecture review
- backend service -> API adapter
- validation fix -> roadmap discussion

#### 5.2 Model changes
Examples:
- GPT-5 mini -> GPT-5.4 mini
- GPT-5.4 mini -> GPT-5 mini
- coding model -> architecture model

#### 5.3 Chat becomes long and sticky
Signs:
- model keeps inheriting old assumptions
- model still behaves as if it is doing the previous task type
- prompt intent is being diluted by old context
- output starts drifting

#### 5.4 You want a hard scope reset
Examples:
- one clean task
- one clean model
- one clean validation loop

### Rule
New chat is for task-boundary clarity, not primarily for token cache.

---

## 6. Team Standard Rules

### Team Rule A — Start cheap
Start with GPT-5 mini.
Use the smallest context that can solve the task.

### Team Rule B — One task only
Every prompt should contain:
- one focused task
- one allowed scope
- one validation command

### Team Rule C — Stable context lives in files
Do not paste large repeated rule blocks if they already exist in:
- `content.agent.md`
- model files
- context packs

### Team Rule D — Validation is the source of truth
A change is accepted only if validation passes.

### Team Rule E — New chat when context type changes
Use a new chat when:
- task type changes
- model changes
- refactor mode begins
- drift risk increases

### Team Rule F — Change agent file rarely
Edit `content.agent.md` only for:
- permanent rules
- repeated drift
- architecture policy updates

### Team Rule G — Keep repo hygiene separate from product work
Large path migrations or doc cleanups should be handled as separate cleanup tasks/branches.

---

## 7. Practical Decision Matrix

### Small helper / validation fix
- Model: GPT-5 mini
- Chat: same chat
- Agent file: no change

### Multiple validation failures / multi-file coordination
- Model: GPT-5.4 mini
- Chat: new chat recommended
- Agent file: no change unless repeated drift exposed a missing rule

### Controlled large refactor
- Model: GPT-5.4 mini
- Chat: new chat
- Agent file: no change unless a new permanent rule is discovered

### Architecture decision / deep type design
- Model: GPT-5.4
- Chat: new chat
- Agent file: maybe update later if the decision becomes a permanent rule

### Education / psychology / age-appropriateness review
- Model: Claude Opus
- Chat: new chat
- Agent file: no change unless team policy changes

---

## 8. Final Rule

Use the smallest context and cheapest model that can solve the task.
Use a new chat when task clarity matters more than conversational continuity.
Use validation, not AI confidence, as the acceptance gate.
