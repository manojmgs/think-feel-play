# FTUE & Identity — TODO (single FTUE backlog)

> The one place for open FTUE/onboarding/identity action items.
> Source: consolidated from the former `FTUE_FINAL_ARCHITECTURE.md` ("Remaining" per persona)
> and `FTUE_GOVERNING_ARCHITECTURE_AND_PLAN.md` (sliced plan, concurrency, UX, tooling).
> Companion: [`README.md`](README.md).

**Legend:** `[ ]` open · `[~]` partial / in progress · `[x]` done (kept for audit trail).
**Rule:** one slice per PR, never mixed. Order: parent → teacher → kid. No commit unless requested.

---

## 1. Sliced implementation plan (governing-layer extraction)

- [ ] **Slice 1 — Scaffold** `api/_lib/ftuePolicy/{types,index}` + registry. No behaviour change.
- [ ] **Slice 2 — Parent extraction.** Move parent logic → `parentStrategy`; wire `/api/ftue-parent`
  byte-compatibly (existing tests pass untouched).
  - [ ] Concurrency test: consent dual-gate does NOT re-block on a 2nd device (cloud consent fact
    sufficient); add multi-device resume test.
  - [ ] Draft envelope last-write-wins must never regress a completed gate (test).
- [ ] **Slice 3 — Teacher hardening.** `teacherStrategy` (`deriveStep` + `canComplete`) + tests; fix
  `ApiClient` teacher branch (drop `completed = isTeacherRole`); `jsonNoStore` + remove `any` in
  `/api/ftue-teacher`; completion validation (consent, account, path, setup, school-code if school);
  cross-device resume tests.
- [ ] **Slice 4 — Kid alignment.** `kidStrategy` delegates to parent child-setup; view-context landing;
  "Let's get a grown-up" cold-start; retire `age → avatar`; game-chooser landing.
  - [ ] Concurrency tests: same-name child race + completion idempotency.
  - [ ] Assert no `role='kid'` completion fact is ever written.
- [ ] **Slice 5 — Docs.** Move completed items from `README.md` "Remaining" to "Done".

Out of scope across all slices: `ftue_complete_atomic` RPC changes; SchoolAdmin/SystemAdmin flows
(documented separately); reward mechanics.

---

## 2. Per-persona remaining

### Parent
- [ ] Governing-layer extraction (no behaviour change) — Slices 1–2.
- [ ] Stale-consent re-consent surface for already-onboarded users (consent-only, NOT full FTUE).
  (Compliance owns the copy/dual-gate — cross-ref [`../compliance/TODO.md`](../compliance/TODO.md).)
- [ ] Latest-app enforcement before consent, PIN, child create, completion, and sync-replay writes.
- [ ] Improve Parent Dashboard empty-child CTA for the server-backed deferred-child case.
- [ ] Keep `/api/ftue-complete` parent validation aligned with DB facts if `ftue_complete_atomic` changes.

### Kid
- [ ] Collapse `age → avatar` into shared `ChildProfileForm` DOB path.
- [ ] "Let's get a grown-up" cold-start (no account); never show consent/PIN wall to a child alone.
- [ ] Game-chooser landing with "Hi [child]!" greeting; one child → straight in, 2+ → picker.
- [ ] Kid-intent resolves to parent facts in status (registry maps kid → parent).
- [ ] Confirm kid completion has the same DB-fact hardening as parent.

### Teacher
- [ ] Fact-derived `effectiveStep` + `canComplete` parity with parent (not "complete by role presence").
- [ ] `jsonNoStore` responses; remove `any` types in `/api/ftue-teacher`.
- [ ] Cloud-first teacher resume tests for incomplete states across devices.
- [ ] Decide whether teacher consent needs the same dual-gate path as parent; test as a compliance gate.

### Demo
- [ ] Full demo identity conversion guarantees (preserve cloud demo identity, retry markers, migration records).
- [ ] Demo conversion must not clear pending migration markers until cloud conversion succeeds.
- [ ] Keep demo unavailable as an auth bypass for already-authenticated users.

### SchoolAdmin / SystemAdmin
- [ ] Document + test SchoolAdmin invite acceptance as a separate non-FTUE flow.
- [ ] Document SystemAdmin login/MFA/admin bootstrap; keep out of public onboarding.

---

## 3. Concurrency / multi-device verification (fold into Slices 2 & 4)

- [ ] Resume across devices: device B resumes at the correct step from DB facts (not splash).
- [ ] Consent on device A only: device B must NOT re-block for a missing local audit row.
- [ ] Same-name child race → exactly one child; second returns existing (`isDuplicate`).
- [ ] Retry idempotency: same `client_action_id` returns the same child, no second row.
- [ ] Concurrent `/api/ftue-complete` from A and B → both safe no-ops; no duplicate child/error.
- [ ] Child cap across devices returns cap error (409), not a silent extra child.
- [ ] Demo→real across devices reconciles via `MIGRATE_DEMO`; retry markers persist until cloud success.
- [ ] Offline during FTUE: authenticated child create is server-first (blocked/queued), not local-committed.

---

## 4. UX findings (handle when kid/parent step screens are touched, or a dedicated UX slice)

- [ ] **U1** Merge privacy-policy + consent into one scrollable notice + toggles + accept (−1 step).
- [ ] **U2** Add a progress indicator ("Step N of M") to the long flow.
- [ ] **U3** Make consent/PIN look grown-up and play look child to reinforce the handoff.
- [ ] **U4** DOB picker: year-first, labelled, shame-free errors, WCAG + age-appropriate TTS.
- [ ] **P1/C4** Isolated demo "taste" while the parent completes setup (reduce ~8-step-wall abandonment).
- [ ] **P2** Surface a short child-facing taste early (wow-moment parity with teacher heatmap).
- [ ] **P3** Confirm essential/anonymous step-drop funnel metrics (analytics consent OFF by default).
- [ ] **P4** Inline batch "add another kid" (avoid repeating the full DOB form per child).

---

## 5. Tooling / enforcement follow-ups (separate, NOT bundled with strategy slices)

- [ ] Add ESLint coverage for the repo-root `api/` tree with `complexity: ["error", 10]` so the
  governing layer is gated like `apps/web`.
- [ ] Add `eslint-plugin-sonarjs` `cognitive-complexity` at 15 to enforce the doctrine by tooling.
- [ ] Revisit tightening `max-lines-per-function` to 30 (repo-wide blast radius).

---

## 6. Manual QA regression scripts (run on `https://think-feel-play.vercel.app`)

> Verify the Vercel alias targets the newest Ready deployment before testing.

- [ ] **Parent (post-Slice 2, must stay green):** new parent full flow → `/parent` + PIN gate;
  returning incomplete (no PIN) resumes `parent-pin`; (no child) resumes `create-profile`; defer
  first child only after consent + PIN; offline after completion loads from synced mirror, online API
  failure fails closed.
- [ ] **Teacher (Slice 3):** independent path; school path includes school-code; returning incomplete
  resumes at first missing fact; responses no-store.
- [ ] **Kid (Slice 4):** cold-start "get a grown-up"; 0 children → create (DOB) → game chooser; 1 child
  → straight in; 2+ → picker; play never prompts PIN; return-to-parent = switch-player + PIN; "another
  kid" no re-PIN in FTUE window; no `role='kid'` completion record.
- [ ] **Demo:** no real completion flag; conversion preserves identity + retry markers; no auth bypass.
- [ ] **Cross-cutting:** authenticated parent w/ 0 children never ejected to generic picker; no English
  fallback for compliance-critical copy; no `localStorage` as consent/role/completion truth.

---

## 7. Risks & mitigations (reference)

| Risk | Mitigation |
| --- | --- |
| Extraction subtly changes parent payload | Byte-compatible refactor; existing tests pass untouched (Slice 2). |
| `ftue_complete_atomic` RPC drift | Out of scope; validate facts at API boundary; document dependency. |
| Mixing slices increases blast radius | One slice per PR; parent → teacher → kid order. |
| Kid intent leaks a completion role | Registry maps kid → parent; assert no `role='kid'` completion in tests. |
| Stale Vercel alias hides new behaviour | Confirm alias target is Ready before QA. |

---

## 8. Definition of Done (per slice)

- [ ] Focused unit/integration tests added and passing.
- [ ] `npm run build` passes.
- [ ] No `any`, no raw `localStorage`.
- [ ] Complexity budget respected (cyclomatic ≤ 10, cognitive ≤ 15, function ≤ 30 lines) — by review
  until `api/` is lint-gated.
- [ ] `README.md` updated: matching items move to "Done".
- [ ] Live verification on the canonical production URL for behaviour-visible slices.
- [ ] No commit unless explicitly requested.

---

_Last updated: 2026-06-24._
