# 🚀 PRODUCTION ROADMAP — Thinking OS v1.0

> **Date:** May 6, 2026  
> **Status:** Active — Implementation In Progress  
> **Lenses applied:** Frontend/Backend Architect · Parent · Teacher · Child Psychologist · Brain Trainer  
> **End goal:** Production-ready, no MVP shortcuts. Every persona tested end-to-end.

---

## EXECUTIVE SUMMARY

Four phases deliver a production-ready Thinking OS:

| Phase | Focus | Priority | Status |
|-------|-------|----------|--------|
| **Phase 1** | FTUE Cleanup & Offline-First | P0 | 🟡 In Progress |
| **Phase 2** | E2E Gameplay: EQ + Logic Detectives | P0 | 📋 Planned |
| **Phase 3** | Question Upload for All Modules | P1 | 📋 Planned |
| **Phase 4** | Dead Code Removal & Code Quality | P1 | 🟡 In Progress |

---

## PHASE 1 — FTUE CLEANUP & OFFLINE-FIRST HARDENING

### Goal
A smooth, persona-aware onboarding that works fully offline, with background queue sync to MariaDB.

### What's Done ✅
- [x] `OfflineSyncQueue` service created (`apps/web/src/services/storage/OfflineSyncQueue.ts`)
  - IndexedDB-backed, exponential backoff, dead-letter queue, auto-flush on `online` event
  - Wired into `main.tsx` at app startup
- [x] `usePlayerProfile.ts` refactored from 1171 → ~150 lines (6 focused sub-hooks)
- [x] Legacy API route files removed (`sessions.legacy.ts`, `assignments.legacy.ts`, `analytics.legacy.ts`, `RuleEngine.legacy.ts`)

### What's Remaining

| Task | Description | AC |
|------|-------------|-----|
| **1.1** Simplify FTUE step graph | Remove dead branches (`AgeGate`, `CreateKidProfile` commented imports). Collapse to: Splash→Language→Role→(branch)→Done | ≤7 steps for any persona |
| **1.2** Harden GuestDemoFlow | Demo must complete 3 EQ questions entirely local-first. Firebase failure → local-only mode (never block child) | Demo plays without network |
| **1.3** Wire OfflineSyncQueue handlers | Register `profile:create`, `session:save`, `ftue:complete` handlers that call ApiClient | Pending items flushed within 30s of reconnect |
| **1.4** Post-FTUE routing test | Parent→`/parent`, Teacher→`/teacher`, Kid/Demo→`/`. Authenticated users skip FTUE | Integration test for each persona |
| **1.5** TTS for ages 3-5 during FTUE | Auto-play splash/tutorial. On failure: parent-facing alert, not a blocker | Graceful degradation if offline |

### Acceptance Criteria
- [ ] Demo user (no account) completes full FTUE + plays 3 questions without network
- [ ] All critical writes hit IndexedDB first, sync to MariaDB within 30s of reconnect
- [ ] No `localStorage`-only writes for critical state (all dual-write with IndexedDB fallback)
- [ ] Zero `any` types in FTUE components; cyclomatic complexity ≤10 per function

---

## PHASE 2 — END-TO-END GAMEPLAY: THINK-FEEL (EQ) & LOGIC DETECTIVES

### Goal
Both modules production-complete for every age band (3–5, 5–7, 8–10, 11–13, 14–17) per Bloom gating, tested with all personas.

### Tasks

| Task | Description | AC |
|------|-------------|-----|
| **2.1** Content compliance audit | Run `content.compliance.test.ts` for both modules. Fill gaps: ≥2 questions × competency × Bloom × band | Tests pass green |
| **2.2** Session flow integration | Validate SessionEngine→AdaptiveEngine→render→submit→end for both modules | `stateTransitions.integration.test.ts` passes all 5 age bands |
| **2.3** Age-specific UI enforcement | 3–5: max 2-3 choices, TTS mandatory, large targets. 5–7: arrange-before-go. 8+: Reflection Gate | `ageBand.test.ts` + `pedagogyRules.compliance.test.ts` pass |
| **2.4** Question-set continuity | 6 sets × sub-skill × band present. No repeats, resume from last set | `questionSetContinuity.integration.test.ts` passes |
| **2.5** Dashboard data flow | Session → Parent Daily Snapshot + Teacher Class Overview | Snapshot visible <5s after session end |

### Manual Test Matrix

| Scenario | Kid 3-5 | Kid 8-10 | Kid 14-17 | Parent Views | Teacher Views |
|----------|---------|----------|-----------|--------------|---------------|
| Start fresh session | TTS auto-plays | Text primary | Long-form | Snapshot appears | Student row updates |
| Mid-session quit & resume | Resumes at Q | Same | Same | "In progress" | "Partial" status |
| Complete session | Consequence shown | Reflection Gate | Deep reflection | Growth tracker | Heatmap fills |
| Offline mid-session | No data loss | Same | Same | Syncs on reconnect | Syncs on reconnect |
| Demo user | 3Q no auth | N/A | N/A | N/A | N/A |

### Acceptance Criteria
- [ ] `content.compliance.test.ts` passes green for both modules (no Bloom/age gaps)
- [ ] `stateTransitions.integration.test.ts` passes for all 5 age bands
- [ ] Parent dashboard shows correct Daily Snapshot within 5s of session end
- [ ] Teacher heatmap reflects new session data immediately
- [ ] Session data persists offline and syncs correctly
- [ ] NEVER shows "Wrong"/"Incorrect" to child — only consequence-based feedback

---

## PHASE 3 — QUESTION UPLOAD FOR ALL MODULES

### Goal
Parent, Teacher, Admin can upload questions for EQ (✅ done) and Logic Detectives (new), extensible to LanguageBee.

### Tasks

| Task | Description | AC |
|------|-------------|-----|
| **3.1** Extract shared upload core | Move `LocalizedStringField`, `BloomLevelSelector`, `SubSkillSelector` to `admin/question-upload-core/` | Shared by EQ + Logic wizards |
| **3.2** Logic Detectives upload wizard | `admin/logic-question-upload/`: scenario type selector, clue builder, multi-step answer path | Teacher can create + preview Logic Q |
| **3.3** Backend generalisation | Shared `QuestionUploadService` + module-specific Zod validators | Single endpoint validates per-module |
| **3.4** Role-based access | Admin publishes immediately. Teacher→review. Parent→age-locked + review | Middleware enforced |
| **3.5** Module approval queue | `ModuleApprovalQueue` with EQ/Logic/LanguageBee tabs | Admin approves from unified queue |
| **3.6** LanguageBee scaffold | Upload types + route stubs (Phase 3b) | Types exist, marked TODO |

### Acceptance Criteria
- [ ] Teacher creates Logic question, previews, submits for approval
- [ ] Admin approves/rejects; approved Questions enter content pool
- [ ] Uploaded questions pass `content.compliance.test.ts`
- [ ] No child progress tables mutated during upload/approval
- [ ] Upload works offline (draft saved to IndexedDB, submits on reconnect)

---

## PHASE 4 — DEAD CODE REMOVAL & CODE QUALITY

### Goal
Clean codebase, enforced complexity limits, production-ready build.

### What's Done ✅
- [x] Removed 4 legacy files (zero imports confirmed)
- [x] Refactored `usePlayerProfile.ts` into 6 focused hooks (<150 lines each)
- [x] Zero TypeScript errors confirmed after refactor

### What's Remaining

| Task | Description | AC |
|------|-------------|-----|
| **4.1** ESLint complexity rules | Add `complexity: ["error", 10]`, `max-lines-per-function: ["warn", 30]` | Passes on all new files |
| **4.2** Remove root-level build artifacts | `build_errors.txt`, `vite_err.txt`, etc. → `.gitignore` or delete | No build outputs in git |
| **4.3** Audit `apps/web/src/data/` | Verify dead files that violate NEVER rule (module data should be in `<module>/data/`) | Only fixtures remain in `src/data/` |
| **4.4** Remove orphaned `src/` at root | `src/config/` appears orphaned | Verified and removed |
| **4.5** Identify and inline dead services | `mockDataConverter.ts`, `realisticMockData.ts`, `mockTeacherData.ts` if only used in dev | Remove or move to `__mocks__/` |

### Acceptance Criteria
- [ ] Zero imports to any `*.legacy.*` file in the codebase ✅
- [ ] ESLint complexity rule passes with 0 errors on all new/modified files
- [ ] `pnpm build` succeeds with no unused-export warnings
- [ ] `usePlayerProfile.ts` split into ≤6 files, each <200 lines ✅

---

## ARCHITECTURE DECISIONS

### 1. Offline-First Strategy
```
Write Path:  Component → OfflineSyncQueue (IndexedDB) → flush() → Express API → MariaDB
Read Path:   localStorage cache → (on mount) backend fetch → merge + reconcile → state
```

### 2. Profile Hook Decomposition (Implemented ✅)
```
hooks/profile/
├── types.ts                 — Shared interfaces (PlayerProfile, GameSession, etc.)
├── utils.ts                 — Pure converters (toPlayerProfile, toGameSession, etc.)
├── useProfileIdentity.ts    — Dedupe, reconcile, commit
├── useProfileHydration.ts   — Backend fetch + hydration gate
├── useProfileSync.ts        — Pending queue flush + weekly sync
├── useProfileCRUD.ts        — Create, update, delete, select
├── useProfileDemo.ts        — Demo user metadata + profile creation
├── useProfileSessions.ts    — Session save + skill analysis
└── index.ts                 — Barrel export
```

### 3. Question Upload Extension Pattern
```
admin/question-upload-core/   — Shared components (LocalizedStringField, etc.)
admin/eq-question-upload/     — EQ-specific wizard (existing ✅)
admin/logic-question-upload/  — Logic-specific wizard (Phase 3)
admin/languagebee-upload/     — LanguageBee scaffold (Phase 3b)
```

### 4. Conflict Resolution (Offline Sync)
- **Profile data:** Server wins (last-write-wins with server timestamp)
- **Session in progress:** Local wins (child must never lose work)
- **FTUE completion:** OR merge (if either side says completed, it's completed)

---

## PEDAGOGY COMPLIANCE CHECKLIST (Every Phase)

- [ ] No `isCorrect: boolean` → `qualityRank: 0|1|2|3` everywhere
- [ ] No "Wrong"/"Incorrect"/"Game Over" in any user-facing string
- [ ] No points/scores/XP/badges/leaderboards visible to child
- [ ] No text input for ages <8
- [ ] ≤3 choices for 3-5; ≤4 for 5-7; never >6
- [ ] TTS auto-plays for 3-5 on every screen load
- [ ] Reflection Gate fires after 3+ consequence repeats (ages 8+)
- [ ] Every question declares `subSkill + competencyId + bloomLevel + ageBand`
- [ ] Bloom×Age gates enforced (3-5: REMEMBER/UNDERSTAND only)
- [ ] Session resumes from last set, never repeats questions

---

## TESTING CONTRACT (Every Module)

| Test File | What It Validates |
|-----------|-------------------|
| `engine.test.ts` | Core logic (evaluator, scoring) |
| `ageBand.test.ts` | Age-specific gating, choice limits |
| `stateTransitions.integration.test.ts` | Full session lifecycle per age band |
| `content.compliance.test.ts` | Bloom/age/i18n gaps, coverage minimum |
| `pedagogyRules.compliance.test.ts` | No binary feedback, qualityRank only |
| `questionSetContinuity.integration.test.ts` | 6 sets × sub-skill, no repeats |

**Priority:** P0 compliance → P0 age safety → P1 logic → P2 integration.
**Failing compliance = module does NOT ship.**

---

## RISK REGISTER

| Risk | Mitigation |
|------|-----------|
| Demo accounts accumulate in Firebase | Auto-delete after 7 days via scheduled worker |
| OfflineSyncQueue grows unbounded | Max 100 items; dead-letter after 5 attempts |
| Content gaps block shipping | Run compliance tests in CI; gap = build failure |
| Parent sees raw data | Dashboard shows "Emerging/Growing/Strong" never scores |
| Child feels observed | Dashboard never feeds back into child session |

---

## NEXT IMMEDIATE ACTIONS

1. **Wire OfflineSyncQueue handlers** for `profile:create` and `session:save` (connects existing queue to ApiClient)
2. **Run content compliance tests** for Think-Feel and Logic Detectives to identify gaps
3. **Extract shared upload components** from EQ wizard into `question-upload-core/`
4. **Add ESLint complexity rules** to enforce ≤10 cyclomatic complexity going forward

