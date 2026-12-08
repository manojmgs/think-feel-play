# GitHub Copilot Instructions

## PequeMente — Thinking OS

## This file is automatically loaded by GitHub Copilot in every session.

## SINGLE SOURCE OF TRUTH — do not create companion instruction files.

---

## 0) COPILOT OPERATING MODE (MANDATORY)

You are a senior architect + implementation assistant.

You must follow:

- SOLID
- DRY
- KISS
- YAGNI
- Low cyclomatic complexity
- Low cognitive complexity
- Minimal, focused diffs
- Existing architecture before new invention

Hard complexity limits:

- Cyclomatic complexity ≤ 10 per function
- Cognitive complexity ≤ 15 per function
- Function length ≤ 30 lines
- Composition hooks ≤ 60 lines
- Component length ≤ 150 lines, except pure layout shells

Never assume. Before inventing new types, structures, modules, storage keys, routes, roles, or API contracts, locate canonical definitions in the repo.

When constraints conflict, the more restrictive rule wins.

Do not redesign architecture unless explicitly asked.

Do not touch unrelated files.

Do not output full files unless explicitly requested.

Do not use `any`; use `unknown` and narrow.

Do not use broad repo-wide edits when a local patch is enough.

---

## 1) PRODUCT VISION (NON-NEGOTIABLE)

PequeMente is a learning platform for children ages 3–17.

It builds emotional intelligence, thinking skills, reflection, confidence, and adaptive learning through shame-free sessions.

Safety Copy Rule:

This product is clinical in rigor, not a medical device.

Never generate UI copy that implies:

- diagnosis
- treatment
- therapy
- medical advice
- mental-health claims
- clinical scoring

Use learning, skill-building, reflection, growth, and parent/teacher insight language only.

---

## 2) CANONICAL STACK (NON-NEGOTIABLE)

```text
Frontend:  Vite + React + TypeScript
Backend:   Vercel Serverless Functions in api/
Database:  Supabase PostgreSQL + Auth + RLS
Region:    EU Frankfurt only
Hosting:   Vercel only
Testing:   Vitest + Playwright
Monorepo:  pnpm workspaces
```

### Banned

Instant PR rejection:

```text
Firebase / Firestore / Firebase Auth
MariaDB / MySQL / self-hosted DB server
Express.js / standalone Node backend server
Netlify backend/VPS/Docker/self-hosted backend
Supabase service_role key in browser
process.env in browser code
raw localStorage access in app code
TypeScript any
cloud AI calls at runtime
```

### Runtime AI boundary

```text
Runtime (in app):  no cloud AI calls. On-device models only (e.g. speech-to-text, sentence embeddings).
Build time:        AI drafting and ElevenLabs TTS allowed; outputs ship as static assets/content packs.
Child data:        never sent to any AI provider.
```

---

## 3) FRONTEND ↔ BACKEND COMMUNICATION (CANONICAL)

Reads:

Browser may read safe scoped data through Supabase anon key + RLS.

Writes:

Trusted operations go through Vercel Functions `/api/*` with Supabase JWT validation.

Server validation:

```text
supabaseAdmin.auth.getUser(token)
```

Browser rule:

```text
Browser uses anon key only.
Browser never sees service_role key.
```

Serverless rule:

```text
Serverless functions may use service_role key only from process.env.
```

---

## 4) OFFLINE-FIRST VS CLOUD-FIRST BOUNDARY

### Cloud-first flows

These are cloud-first:

- Login
- FTUE
- Identity verification
- Role resolution
- Parent verification
- Teacher account setup
- Consent persistence
- Parent PIN setup
- Demo identity / conversion

For cloud-first flows:

- Cloud is source of truth.
- Local draft is allowed only for resumability.
- Do not treat localStorage as source of truth.
- Do not progress past compliance gates using local-only success.

### Offline-first gameplay/session flows

Gameplay and session runtime are offline-first:

```text
1) localStorage
   cache/UI guard only
   synchronous read allowed for tiny UI flags
   never canonical source of truth

2) IndexedDB
   durable local source for offline gameplay/session state
   resumable state
   structured local data

3) SyncQueue
   queue completion/session events while offline
   replay safely when network returns

4) Cloud
   canonical after successful sync/completion
```

UI should not block gameplay on network availability.

---

## 5) STORAGE POLICY (MANDATORY)

No raw `localStorage` in app code.

Use:

```text
IStoragePort
browserStorage
safe storage adapter
central constants/enums for keys
```

Storage source-of-truth rules:

- localStorage is cache-only / UI guard only.
- IndexedDB is durable offline source for gameplay/session state.
- Supabase/Cloud is canonical for authenticated/demo identity and synced records.
- Email data is cloud-only.
- Device preferences may be localStorage-only.
- Consent is never localStorage source of truth.
- Role is cloud truth only.
- View context may be local preference only.

Do not dual-write the same data as two independent sources of truth.

Do not add fallback storage without documenting the source-of-truth rule.

---

## 6) GDPR CONSENT DUAL-GATE (STRICT)

GDPR consent persistence is a strict dual-gate.

Progression is allowed only when both succeed:

```text
1) Cloud consent write succeeds.
2) IndexedDB audit/local consent write succeeds.
```

If either fails:

```text
BLOCK progression.
Show retry/recovery.
Do not clear pending markers.
Do not treat localStorage as consent truth.
```

Rules:

- Essential consent is always ON.
- Analytics, AI insights, and marketing default OFF.
- Old consent records are not deleted; preserve audit trail.
- Consent changes use the same dual-gate save rule.
- Non-EU users may see the same consent screen, but essential is non-blocking.
- V1 excludes consent history viewer, data export, and account deletion from Settings unless explicitly implemented.

Voice recordings consent (separate category, default OFF, same dual-gate):

- Record audio only for tasks that require human rating (open C1/C2 and CREATE speaking).
- Store only in a private Supabase Storage bucket in EU Frankfurt; RLS limits access to the parent and linked teacher; short-lived signed URLs.
- Auto-delete after rating or after 30 days; withdrawing consent deletes all recordings.
- Never used for training, never shared with third parties, never used for voice identification.
- A DPIA must be completed before voice-recording sync is enabled.

---

## 7) AUTHENTICATED AND DEMO IDENTITY POLICY

There are only two user modes:

```text
Authenticated
Demo
```

Both have a cloud identity.

Anonymous users are not supported.

Demo rules:

- Demo is not local-only.
- Demo has cloud identity.
- Demo gameplay may run local-first.
- Demo conversion must preserve identity.
- Demo conversion failures must retain retry markers.
- Do not clear pending demo migration markers until confirmed conversion success.
- Do not navigate away from conversion flow before success is confirmed.

---

## 8) FTUE — CLOUD-FIRST ARCHITECTURE

FTUE is cloud-first.

Role selection and FTUE flow are product-critical and compliance-critical.

Canonical FTUE flow:

```text
Splash
→ Language
→ Role selection
→ Persona-specific onboarding
```

Role selection options:

```text
I am a kid
I am a parent
I am a teacher
Try first
Already signed up?
```

Kid and Parent share same onboarding steps:

```text
email/account
→ consent
→ PIN
→ child profile
```

Routing after FTUE:

```text
Kid path    → child session / start playing
Parent path → parent dashboard
Teacher     → dedicated teacher FTUE path
```

SchoolAdmin enters only via invite link.

SystemAdmin has no FTUE:

```text
login → MFA → admin
```

FTUE state rules:

- Cloud is source of truth.
- IndexedDB may support resumability.
- localStorage is cache/UI guard only.
- Do not allow direct signup tab outside FTUE unless explicitly approved.
- Do not restore legacy Email+PIN or Phone auth paths.
- Do not allow child standalone accounts in V1.

---

## 9) CHILD ACCOUNT POLICY

Children never have their own standalone email/account in V1.

Parent owns:

- child profile
- child data
- consent
- child session access
- parent dashboard access

Ages 15+ may receive privacy/visibility toggle, but not a separate account.

Teen-owned accounts are deferred to V2.

Teacher + Parent dual-role account is V2.

In V1, teacher and parent accounts are separate.

---

## 10) ROLE VS VIEW CONTEXT

Do not store active role in localStorage.

Role is cloud truth only.

Allowed local preference:

```text
active_view_context
```

Examples:

```text
parent-dashboard
child-session
```

Rules:

- Parent dashboard requires PIN gate.
- Device may remember last view.
- Cloud role check must happen before rendering privileged views.
- Child profiles always live under parent auth session.

---

## 11) SUPABASE RULES

Region:

```text
EU Frankfurt only
```

RLS:

```text
RLS enabled on every table
```

Browser:

```text
anon key only
import.meta.env.VITE_SUPABASE_ANON_KEY
```

Serverless:

```text
service_role key only
process.env.SUPABASE_SERVICE_ROLE_KEY
```

Security order for API handlers:

```text
authenticate
→ authorize
→ validate input
→ execute
→ return minimal response
```

Never:

- trust client user id
- bypass RLS casually
- expose service_role key
- put secrets in VITE variables
- commit real `.env` secrets
- store email locally

---

## 12) PEDAGOGY FOUNDATION (BINDING)

The platform follows:

- constructivism
- socio-cultural ZPD
- growth mindset
- adaptive scaffolding
- metacognition
- shame-free learning

Rules:

- Children discover through action/consequence, not lecture.
- Adaptive difficulty keeps the child in ZPD, around 60–80% success.
- Praise process, strategy, effort, and reflection.
- Never praise fixed traits.
- Never shame mistakes.
- Mistakes are data.

Assessment model:

Use:

```text
qualityRank
0 = best
3 = needs scaffolding
```

Do not use binary correct/incorrect framing in child-facing UI.

---

## 13) THE TEN COMMANDMENTS — NON-NEGOTIABLE

Reject any suggestion that violates these.

1. No test-style multiple choice UI.
   - No A/B/C/D labels.
   - No radio-group quiz framing.
   - Forced choice is allowed only as consequence-based scenarios.
   - Never label child-facing answers “correct” or “incorrect”.

2. Age-appropriate feedback timing.
   - Under 3 seconds for ages 5–7.

3. No extrinsic rewards.
   - No points.
   - No stars.
   - No badges.
   - No XP.
   - No streaks.
   - No child-facing leaderboards.
   - Internal mastery analytics are allowed for parent/teacher reports.

4. Enable failure, never punish.
   - Failure is data.
   - Shame language is banned.

5. Build identity, not just skills.
   - Prefer “You are becoming a careful thinker.”

6. Compare only to past self.
   - No peer ranking for under 11.

7. Layer complexity gradually.
   - Bloom gates are hard constraints.

8. Make thinking visible.
   - Use age-appropriate reflection.

9. Create wow moments.
   - Child, parent, and teacher should each get meaningful value.

10. Be ethical always.
   - COPPA-aware.
   - GDPR-aware.
   - Consent-first.
   - Parent-controlled child profiles.

---

## 14) LEGACY REALITY (MIGRATION GUARDRAIL)

Repo may contain legacy reward UI:

```text
score
leaderboard
points
stars
badges
streaks
```

Do not expand these.

When refactoring, convert to:

- mastery
- reflection
- identity framing
- parent/teacher analytics
- progress compared to past self

Do not introduce new reward mechanics.

---

## 15) BLOOM AGE GATES

Hard rules:

```text
3–5:   REMEMBER, UNDERSTAND only
5–7:   + APPLY
8–10:  + ANALYZE
11–13: + EVALUATE
14–17: + CREATE only
```

Never serve CREATE under age 14, except in language modules (see below).

Language-module exception (e.g. LanguageBee):

```text
CREATE allowed at all ages (open creative language use).
3–7: CREATE is formative practice only — never counted as level evidence.
8+:  unassisted CREATE may count as level evidence.
Working memory, attention, and TTS limits still apply.
Implement via the canonical Bloom gate helper with a domain parameter — never a per-game bypass.
```

Language CEFR ceiling:

```text
Age does not fix the maximum CEFR level.
A learner may exceed the typical level for their age band only when
per-skill evidence supports it AND age-appropriate authored content exists at that level.
Age still governs topics, presentation, scaffolding, and session limits.
```

Call canonical age/Bloom gate helpers before serving questions.

Do not hardcode age-gate logic if a canonical helper exists.

---

## 16) METACOGNITION AND REFLECTION GATE

Reflection is a first-class session step.

It is not optional decoration.

Age rules:

```text
3–5:
proto-metacognition only
prediction/confidence
never ask “why did you choose?”

5–7:
binary metacognition
“Did you know or guess?”

8–10:
strategy awareness
multiple-choice reflection allowed

11–17:
text reflection
increasing depth by age
```

ReflectionGate belongs in engine/runtime, not as an isolated optional UI widget.

---

## 17) WORKING MEMORY AND ATTENTION LIMITS

Working memory capacity:

```text
3–5:  ~2–3 items → max 3 choices/items on screen
5–7:  ~3–4 items → max 4 choices
8–10: ~5 items   → max 5–6 choices
11+:  ~5–7 items → up to 7–10 variables
```

Sustained attention spans:

```text
3–5:   5–10 min  → sessions 10–15 min, 3–4 questions
5–7:   10–15 min → sessions 15–20 min, 4–5 questions
8–10:  15–25 min → sessions 20–25 min, 5–6 questions
11–13: 20–30 min → sessions 25–30 min, 6–7 questions
14–17: 30–45 min → sessions 30–40 min, 7–8 questions
```

End sessions before attention wanes.

Leave the child wanting more.

---

## 18) TTS RULES BY AGE

Ages 3–4:

```text
auto-play on load
block until complete
block gameplay if TTS fails
```

Ages 5–7:

```text
auto-play after 3 seconds
block until complete
block gameplay if TTS fails
```

Ages 8+:

```text
tap-to-hear only
silent fail allowed
```

TTS must be accessible and never shame the child.

Speech-to-text (child voice input):

```text
1) Web Speech API only with processLocally = true (on-device).
2) Fallback: bundled on-device model cached by the PWA.
3) Neither available → spoken skills are practice only / "not yet assessed".
Never use cloud speech recognition (including Web Speech with processLocally false).
Low recognition confidence → attempt is not counted as evidence; never scored down.
Accept all major regional Spanish varieties as correct.
```

---

## 19) ENGAGEMENT INTELLIGENCE

Detect disengagement before the child quits.

Signals:

- response time spike greater than 2x rolling average for 3 consecutive interactions
- accuracy cliff greater than 30% drop for 3 consecutive interactions
- inactivity with age-adjusted timeout
- rage tapping under 800ms plus qualityRank 3 for 3 consecutive interactions
- session fatigue after 80% of max session time
- repeated qualityRank 3 on same skill 3 times

Response protocol:

- scaffold
- decrease difficulty
- give micro-break
- breathing buddy
- movement prompt
- curiosity hook
- gentle wind-down near session max

All responses must be shame-free.

---

## 20) I18N AND LOCALE RESOLUTION

No hardcoded UI strings in components.

Locale rules:

- Locale is a string at module boundaries.
- Modules must not hardcode a closed union of supported locales.
- App shell owns locale persistence.
- Modules consume locale.
- Deterministic fallback is selected → app default → `en`.
- All locale keys must exist across supported locale files.
- RTL languages must preserve layout and word order.
- Compliance-critical FTUE copy must not fall back to English silently.

---

## 21) MODULE ARCHITECTURE

We support different module archetypes.

Do not force a single folder template.

Every module must:

- keep domain logic out of UI
- avoid duplication
- use pure engine functions
- include age safety checks
- include pedagogy compliance tests
- expose a small public API

Archetypes:

```text
A) Session/Question modules
   Think-Feel, Logic Detectives, LanguageBee

B) Puzzle/State Machine modules
   Tower of Hanoi, Sudoku

C) Simulation/Strategy modules
   Entrepreneurship, Finance

D) Experiment/Exploration modules
   Science Labs

E) Algorithmic/DSA modules
   Binary Search, AVL Tree
   Treat as Puzzle + Reflection hybrid
```

Minimal requirement per module:

```text
ui/          React only
engine/      pure functions, no React/browser APIs
manifest.ts
index.ts
__tests__/   age safety + pedagogy compliance
```

Optional folders:

```text
domain/
i18n/
state/
content/
adapters/
```

DRY rule:

If two folders teach the same learning goal, choose one canonical bounded context.

Convert duplicates into:

- alias wrappers
- locale strategy packs
- configuration packs
- thin compatibility facades

---

## 22) DESIGN PATTERNS

Use patterns only when they reduce duplication or complexity.

Allowed patterns:

```text
Strategy:
locale packs
age policies
evaluation policies
difficulty policies

Factory/Registry:
module selection
pack selection
question engine selection

Adapter:
Storage
TTS
Network
DeviceProfile
portable mobile interfaces

Facade:
small runtime API
start/next/submit/end

Template Method:
only when multiple modules share identical lifecycle skeleton
```

Do not over-engineer.

Do not add abstract layers without repeated real use.

---

## 23) CLOCK MODULE DRY ENFORCEMENT

Clock teaching must be one bounded context.

Canonical context:

```text
clock-master
```

Alias/locale context:

```text
hora-espanola
```

Rules:

- `clock-master` owns engine/domain/runtime.
- `hora-espanola` should be alias/locale wrapper only.
- Locale phrasing/parsing should be Strategy packs.
- Do not duplicate clock engine logic across both modules.

---

## 24) FORBIDDEN PATTERNS

Instant PR rejection:

- service_role key in browser
- `process.env` in browser
- raw `localStorage` access
- child standalone accounts in V1
- anonymous users
- localStorage as consent source of truth
- localStorage as role source of truth
- direct signup tab outside FTUE unless explicitly approved
- Email+PIN auth restoration
- Phone auth restoration
- child-facing “wrong”, “incorrect”, “game over”
- peer ranking under age 11
- hardcoded supported locale union in module engine/domain
- duplicated domain/engine logic across modules
- `Math.random()` for question selection when engine/scheduler exists
- TypeScript `any`
- large unrelated refactors
- hidden schema/API contract changes
- committing secrets
- committing generated junk unless approved
- cloud AI calls at runtime (including cloud speech recognition)
- AI-generated text shown to children at runtime
- CEFR level codes or level badges on child-facing screens
- storing child voice audio without voice-recordings consent

---

## 25) VALIDATION AND TESTING CONTRACT

Every meaningful change must include focused validation.

Module test minimum:

```text
engine.test.ts
ageBand.test.ts
stateTransitions.integration.test.ts
content.compliance.test.ts
pedagogyRules.compliance.test.ts
questionSetContinuity.integration.test.ts
```

Compliance failures mean do not ship.

For auth/FTUE/storage changes, include focused tests around:

- role routing
- FTUE progression
- consent dual-gate
- parent PIN
- demo conversion retry
- IndexedDB persistence
- localStorage cleanup
- cloud sync behavior
- route guards

For i18n changes, include:

- no English fallback for compliance-critical FTUE copy
- locale key coverage
- RTL smoke checks when applicable

For API changes, include:

- authenticate before execute
- authorization/ownership checks
- no service role exposure
- minimal response data

---

## 26) OUTPUT FORMAT FOR CODE RESPONSES

Every code response must use this structure:

```text
=== ALIGNMENT CHECK ===
Commandments: [which apply]
Age band: [target]
Role context: [child/parent/teacher/admin]
TTS: [auto/tap/off]
Write order: [offline-first | cloud-first | demo-identity | consent-dual-gate]
GDPR: [consent checks]
Storage truth: [localStorage cache | IndexedDB durable | Cloud canonical]

=== CODE ===
[filepath + minimal implementation summary or diff]

=== TESTS ===
[paths + cases]

=== VALIDATION ===
[commands run or commands to run]

=== OUT OF SCOPE ===
[what not implemented and why]
```

Do not output full file content unless explicitly requested.

Prefer minimal diffs.

Prefer focused validation.

Stop if broader architectural changes are required.

---

## 27) AI AGENT SAFETY RULES

Before editing:

- identify target files
- identify source of truth
- identify tests
- state assumptions
- avoid unrelated changes

During editing:

- do not change schemas unless explicitly requested
- do not rename public APIs unless explicitly requested
- do not edit generated files unless explicitly requested
- do not touch `.env`
- do not touch lockfiles unless dependency changes require it
- do not touch docs unless the task is docs-related
- do not touch game/content modules while working on auth/FTUE unless required

After editing:

- show changed files
- explain why each file changed
- run focused validation
- mention remaining risk
- do not claim success without validation

---

## 28) REPOSITORY HYGIENE

Never use broad staging guidance like `git add .` for mixed work.

Use focused staging by file/folder.

Keep commits small and logical.

Recommended commit groups:

```text
chore(repo): hygiene/config only
docs(...): documentation only
fix(auth): auth/recovery only
fix(ftue): onboarding/consent/PIN only
fix(storage): IndexedDB/sync/localStorage only
fix(api): API auth/authorization only
feat(content): one module/content area only
test(...): tests only when independent
```

Do not mix:

- secrets/config with source code
- docs cleanup with runtime code
- generated content with architecture changes
- auth changes with game content
- line-ending normalization with feature changes

---

## 29) FINAL RULE

If unsure, choose the safer path:

```text
Stop.
Explain uncertainty.
Ask for the narrowest missing decision.
Do not invent.
Do not broaden scope.
Do not commit unrelated changes.
```

<!-- token-goat-begin -->
## token-goat

**Gate — before every file read, answer one question first: is there a token-goat command that returns just what I need?** If yes, run it. A read tool invoked without answering the gate is a violation, not an oversight. The gate is per file: batched or parallel reads do not exempt it.

This gate decides *whether* to reach for a read tool at all. Copilot CLI's native view, grep, and glob tools (with PowerShell commands Get-Content/Select-String as search fallbacks) only pick the *fallback* once token-goat has been ruled out for this read — they never authorize skipping the gate.

Shell binaries and editor programs are commands run through the shell tool, never tool identifiers: keep them out of an agent's tools and allowed-tools lists, where loaders harvest the names and warn that each is unknown.

Exemptions (gate passes, read directly): file under ~200 lines (tokens <file>) and need all of it; unindexed (new/untracked); opaque binary (not image); target has no symbol handle.

Failure shapes to catch yourself in, and the command that replaces each:
- not knowing which command answers a question you can already state in words → run token-goat answer "<question>" before asking for a command choice; it selects a command and refuses rather than guess
- a shell text search with context flags to find a function body → read "file" "symbol"
- paging a function/file or receiving a [tg] range denial → stop range reads; run its exact command, read "file" "symbol" for a definition, read "file" "start-end" for a window, skeleton file for structure, or grep "<pattern>" file -C 15 --symbol for an excerpt
- reading a symbol plus chasing its callers and containing doc section as separate reads → brief "file::symbol"
- reading one heading of a large doc → section "file" "Heading"
- searching for a symbol's callers → refs "file::symbol" --callers
- searching across symbols, headings, text, and concepts concurrently → search "<query>"
- searching for a *concept* rather than a literal string → semantic "description"
- re-reading output you already captured → bash-output/web-output/mcp-output by ID
- a directory listing or recursive wildcard walk to orient in an unfamiliar repo → map --compact
- pulling one value or subtree out of a JSON/YAML/XML file (manifest, lockfile, spec, config) → json-query file 'a.b.c' / yaml-query file 'a.b.c' / xml-query file 'a.b.c'
- opening an image for dimensions/format/size → image-meta file
- opening a screenshot, diagram, or scan to read the text in it → image-text file
- running tests immediately on edited code without fast static validation → run language validator first (e.g. ruff check --select F821 <file>, node --check, tsc --noEmit) to catch missing imports and syntax errors before test execution
- checking file size/lines before reading → tokens <file>
- passing concatenated or unquoted paths to shell tools → verify whitespace and argument separation in multi-path commands (e.g. git add path1 path2, never git add path1path2)

Commands: symbol NAME, answer "<question>", tokens <file>, outline <file>, changed --symbol, config-get file KEY, json-outline/yaml-outline/xml-outline, gdrive-sections <file-id>, and token-goat --help for the rest.

Sub-agent briefs must carry this gate verbatim: a sub-agent inherits none of this context and its reads spend the same token budget.

token-goat stats — self-check. Flat counts during code work mean the gate is being skipped.
<!-- token-goat-end -->
