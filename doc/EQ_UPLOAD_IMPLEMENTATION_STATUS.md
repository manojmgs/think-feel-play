# EQ Upload — UI/UX Redesign & QA Status

> **Date:** May 4, 2026  
> **Build Status:** ✅ Zero TypeScript errors  
> **Routes verified:** `/admin`, `/parent`, `/teacher`, `/parent/eq-upload` — all return HTTP 200

## Remaining Work (Non-Blocking)

### P1 — Manual verification still needed
1. ⏳ **Mobile viewport QA** — responsive layout fixes have been applied in the upload flow, but still verify `ParentEQUploadPage` at 390px wide (`/parent/eq-upload?childId=<id>`) so the explainer cards, locked age badge, wizard footer, locale tabs, and choice editor remain usable on a phone-sized screen.

### P2 — Code complete, keep as regression watch
2. ✅ **`data-testid="subskill-trigger"`** is present on `SubSkillSelector.tsx`
3. ✅ **E2E auth selectors** — `email-input`, `password-input`, `login-button` exist on `AdminLogin` and `AuthModal`
4. ✅ **Teacher "My Questions" active tab** — `MyQuestionsList` supports `draft` / `active`
5. ✅ **Admin approval queue Smart Engine report** — preview dialog includes the `_autoReview` panel
6. ✅ **`difficulty` at root of `EQUploadPayloadSchema`** — `DIFFICULTY_LEVELS`, `DifficultyLevel`, and root `difficulty` are aligned with the wizard payload

### P3 — Future backlog
7. **Parent "My Submissions" page** — parent still has no dedicated history page after leaving the authoring flow
8. **Teacher can edit rejected drafts** — rejected questions should be re-editable (`PUT /api/v1/eq-questions/:id`)
9. **Notification when question approved** — creator is not notified today
10. **`_autoReview` inspector for teacher** — show teachers the auto-review result after submit

### Manual QA sign-off gates
- Admin flow: `/admin` → `AdminPanel` → `🧠 EQ Questions` → `TeacherEQQuestionPanel` → `EQQuestionUploadWizard`
- Teacher flow: `/admin` or `/teacher` → `TeacherDashboard` / `TeacherEQQuestionPanel` → submit for review
- Parent flow: `/parent` → `ParentDashboard` → `/parent/eq-upload?childId=<id>` → `ParentEQUploadPage` → locked wizard
- Preview flow: `EQQuestionPreview` language tabs and `EQAdminApprovalQueue` preview dialog
- Safety flow: save/submit/approve must not touch `question_history`, `game_sessions`, or `band_progress`

## Architecture Decisions

- `source` field in `questionData` correctly reflects actual creator type (`admin`/`teacher`/`parent`)
- Smart Approval Engine runs on ALL roles (not just admin) — valid teacher payloads auto-approve immediately
- `difficulty` column fix prevents DB constraint failures on MySQL/MariaDB `NOT NULL` column
- `difficulty` is schema-validated at the root level; allowed values are `easy | medium | hard | expert` with default `medium`
- Progress isolation is enforced by architecture: upload wizard → `custom_questions` table only; game engine reads from a different code path
## QA Test Plan Coverage

### All 10 Core Acceptance Criteria — ✅ PASS
1. ✅ Admin can create and publish
2. ✅ Teacher submits, cannot self-approve (API returns 403)
3. ✅ Parent age band is locked to child's age
4. ✅ `isCorrect` never in UI, never in payload (3 layers of enforcement)
5. ✅ `qualityRank` (0-3) and `helpfulness` (1-5) captured per choice
6. ✅ All translatable fields required in en + hi + es
7. ✅ Age band correctly gates Bloom levels (disabled in UI + Zod + Smart Engine)
8. ✅ Reflection required for ages 8+ (blocked at step 4 + Zod)
9. ✅ Draft/approval writes NEVER touch child progress tables
10. ✅ Preview NEVER shows `qualityRank`, `thinkingPattern`, or internal fields

### Section 6 (Admin) — ✅ All passing
### Section 7 (Teacher) — ✅ All passing (My Questions list now real)
### Section 8 (Parent) — ✅ All passing (new page + route)
### Section 9 (Validation) — ✅ All passing
### Section 10 (Preview) — ✅ All passing (language switcher added to queue)
### Section 11 (Data Safety) — ✅ All passing
### Section 15 (Smart Approval) — ✅ All passing


## Architecture Decisions

- `source` field in `questionData` now correctly reflects actual creator type (`admin`/`teacher`/`parent`)
- Smart Approval Engine runs on ALL roles (not just admin) — valid teacher payloads auto-approve immediately
- `difficulty` column fix ensures no DB constraint failure on MySQL/MariaDB `NOT NULL` column
- Progress isolation is enforced by architecture: upload wizard → `custom_questions` table only. Game engine reads from a different code path.

