# Demo Tasks & Runbook

Purpose
- Capture the work required to complete and validate the in-app demo flows (guest/demo, teacher demo, parent demo, kid play flows).
- Provide a single reference for devs, QA, and PO to run the demo, verify features, and accept changes for a safe demo-ready release.

Quick checklist (high-level)
- [ ] Demo verification gate implemented and wired (`/demo/verify`).
- [ ] Demo banner visible on demo pages.
- [ ] Playtime (demo daily cap) enforced for guest/demo users and recorded reliably during play.
- [ ] Core game containers instrumented to record session seconds (Hanoi, ClockQuest, Think & Feel).
- [ ] Guest flow: "Login as Guest" → verification → `/app-demo` using demo data.
- [ ] Demo routes cover: AppDemo, FTUEDemo, SkillTreeDemo, PrivacyDemo, and core home flows.
- [ ] Manual and e2e test cases created and passing for demo flows.

Scope for this document
- Actionable demo tasks, acceptance criteria, file/area mapping, manual test scripts, and developer run commands.
- Does not include server-side persistence for production users (this is a later step).

Priority tasks (concrete)
1. Demo verification & gating (priority: high)
   - Implement a small verification UI that collects email/phone and policy acceptance and stores a verified flag in localStorage.
   - File(s): `src/components/demo/DemoVerification.tsx`, route in `src/App.tsx`, keys in `src/config/appConfig.ts`.
   - Acceptance: Unverified visitors navigating to `/app-demo` are redirected to `/demo/verify` and cannot access demo pages until they complete verification.

2. Demo banner (priority: high)
   - Visually indicate demo mode across demo pages so the user knows they are in demo.
   - File(s): `src/components/demo/DemoBanner.tsx`, included in `src/pages/AppDemo.tsx`, `src/pages/FTUEDemo.tsx`, `src/pages/SkillTreeDemo.tsx`, `src/pages/PrivacyDemo.tsx`.
   - Acceptance: Banner appears on all demo pages and includes a short demo policy link.

3. Playtime limit and tracking (priority: high)
   - Local-playtime helpers to record seconds and to check remaining seconds.
   - File(s): `src/services/playtimeLimit.ts` (helpers), `src/services/gameStarter.ts` (startGameSafe), `src/config/appConfig.ts` (demo limits/config).
   - Acceptance: Guest/demo users cannot exceed the configured daily limit. Seconds are recorded when games run; accumulated seconds persist in localStorage.

4. Instrument core game containers (priority: high)
   - Add batching timer that records seconds every 5s; flush on unmount/quit/win.
   - Files updated: `src/components/game/tower-hanoi/HanoiGame.tsx`, `src/components/game/clock-quest/ClockQuestV2.tsx`, `src/components/game/ThinkFeelGame.tsx`.
   - Acceptance: When a guest starts a game, seconds are recorded to localStorage and the demo limit blocks further play when limit exhausted.

5. Home and library entry protection (priority: medium)
   - Protect starts triggered from `ThinkingIslandHome` and `GameLibrary` via `startGameSafe` to check remaining time before launching.
   - Files: `src/components/home/ThinkingIslandHome.tsx`, `src/components/home/GameLibrary.tsx`.
   - Acceptance: Starting a game from the home UI checks demo playtime and prevents start if limit reached.

6. Demo data and app demo flow (priority: medium)
   - Ensure `/app-demo` uses demo sample data and flows mirror the real app's profile flow. Keep demo sample JSON under `src/data/demo/`.
   - Files: `src/pages/AppDemo.tsx`, `src/data/demo/*.json`, `src/services/demoLoader.ts`.
   - Acceptance: Demo reflects the full demo flow, with sample parent/teacher/kid data.

7. Tests (priority: medium)
   - Unit tests for `playtimeLimit`, small test for `startGameSafe` and demo verification validator.
   - E2E Playwright test for profile -> verify -> demo -> open game -> record time -> block after limit.
   - Location: `tests/e2e/demo.spec.ts` (Playwright); `src/components/game/hooks/__tests__/*` for unit tests.
   - Acceptance: CI passes tests for demo flow.

File mapping (what changed / where to look)
- Demo config & keys
  - `src/config/appConfig.ts` — demo flags, demo keys in localStorage, guest profile key, daily limits

- Playtime & starter helpers
  - `src/services/playtimeLimit.ts` — recordSeconds, remainingSeconds, canStartSession, resetDaily
  - `src/services/gameStarter.ts` — startGameSafe(gameId)

- Demo UI & wiring
  - `src/components/demo/DemoVerification.tsx` — verification UI and localStorage writes
  - `src/components/demo/DemoBanner.tsx` — visual banner
  - `src/pages/AppDemo.tsx` — gate to `/demo/verify`, DemoBanner placement
  - `src/pages/FTUEDemo.tsx`, `src/pages/SkillTreeDemo.tsx`, `src/pages/PrivacyDemo.tsx` — added DemoBanner

- Home / Game Library
  - `src/components/home/ThinkingIslandHome.tsx` — calls to `startGameSafe` to guard play
  - `src/components/home/GameLibrary.tsx` — ensure callers call safe starter where possible

- Game containers (playtime interval integration)
  - `src/components/game/tower-hanoi/HanoiGame.tsx` — record seconds while game active; flush on win/unmount
  - `src/components/game/clock-quest/ClockQuestV2.tsx` — record seconds while in active quiz/expert screens
  - `src/components/game/ThinkFeelGame.tsx` — monitor `gamePhase` and record seconds when in playing phases

Manual QA scenarios (step-by-step)
1. Guest verification gate
   - Clear localStorage for demo keys (open devtools → Application → localStorage → remove demo keys).
   - Navigate to `/app-demo`. Expect redirect to `/demo/verify`.
   - Fill email/phone and accept policy. Expect a redirect to `/app-demo`.

2. Demo banner presence
   - Open `/app-demo`, FTUE demo, SkillTree demo, Privacy demo — confirm the DemoBanner is visible.

3. Demo playtime enforcement (happy path)
   - From Thinking Island Home start a Tower of Hanoi game as Guest.
   - Wait ~10 seconds, then quit; check `playtime` entry in localStorage increases accordingly.
   - Start another game and play until the configured limit; expect an alert and block when limit exceeded.

4. Consistency across pages
   - Start a game from the GameLibrary (Time Challenge / ClockQuest). Confirm playtime is recorded when quiz/expert screens active.

5. Edge cases
   - Unmount while interval active: navigate away mid-game -> confirm accumulated seconds persisted.
   - Re-open after limit exhausted: opening a game immediately shows demo limit message.

Test cases matrix (essential)
- Unit tests
  - recordSeconds accumulates and persists; remainingSeconds computes correctly.
  - canStartSession returns false when daily cap reached.
- E2E tests
  - Demo verification flow (profile → verify → app-demo)
  - Demo playtime flow (start game, record seconds, block after cap)

Commands (developer) — run locally
- Start dev server
```powershell
npm run dev
```
- Build & preview
```powershell
npm run build
npm run preview
```
- Run unit tests (if configured with jest)
```powershell
npm test
```
- Run Playwright e2e (if configured)
```powershell
npx playwright test tests/e2e/demo.spec.ts
```

Acceptance criteria (per feature)
- Demo verification: new users must verify for demo before using `/app-demo`.
- Demo banner: visible in all demo pages.
- Playtime tracking/enforcement: seconds are persisted reliably, block occurs when limit reached.
- Game-level tracking: at least Tower Hanoi, ClockQuest, and Think & Feel record seconds properly while active.
- No TypeScript build errors.

Rollout & rollback notes
- This work is local-first (localStorage). For production, migrate playtime persistence to server-backed store to prevent easy tampering and to support cross-device continuity.
- Rollback is safe: revert the demo gating, demo banner, and playtime recording files if any critical issue appears.

Risks & mitigations
- Risk: localStorage tampering allows demo users to reset demo time. Mitigation: server-side enforcement and signed cookies in later phase.
- Risk: missing instrumentation in other games means playtime may be circumvented. Mitigation: plan a follow-up pass to instrument all games.

Next recommended steps
- Replace alert-block UX with an in-app modal with actions (Request more time, Contact, Buy) and a visible countdown on HUD.
- Add Playwright e2e tests and run them in CI as a gate for demo deployments.
- Migrate playtime storage to Firestore (or backend) when ready for production.

Contact / ownership
- Implementation: assigned to dev (you / team).
- QA & Acceptance: Product Owner + QA

---
Revision history
- 2026-01-26: Created by dev; integrated demo gating, banner, playtime helpers and per-game instrumentation for Hanoi, ClockQuest, and Think & Feel. Build verified locally.

