# EQ Question Upload System — Architecture Document

> **Module:** Think-Feel (EQ Pillar)  
> **Feature:** End-to-End Question Upload UI  
> **Status:** ✅ Implemented — Phase 1 (EQ module)  
> **Date:** May 2026  
> **Author:** System (generated with Copilot)

---

## 1. Overview

The EQ Question Upload system allows **Admin**, **Teacher**, and **Parent** personas to author consequence-based `ConsequenceQuestion` records for the Think-Feel game — the EQ pillar of the Thinking OS platform.

The system enforces:
- Pedagogical integrity (no `isCorrect`, only `qualityRank` + `helpfulness`)
- Content quality (LocalizedString with en+hi+es required)
- Age safety (Bloom level gating, max choices per age band, reflection requirement)
- Data isolation (child progress tables are never written)

---

## 2. Component Tree

```
AdminPanel
└── EQ Questions Tab
    └── TeacherEQQuestionPanel          ← role-aware shell (Admin / Teacher / Parent)
        ├── [list view] EQAdminApprovalQueue  ← Admin only: approve/reject drafts
        └── [create view] EQQuestionUploadWizard
            ├── Step 1: Metadata
            │   ├── SubSkillSelector         ← EQ_EMPATHY … EQ_ETHICS (10 sub-skills)
            │   ├── AgeBand <Select>          ← resets bloomLevel on change
            │   ├── BloomLevelSelector        ← BLOOM_GATING_BY_AGE enforced at render
            │   ├── Difficulty <Select>
            │   └── CompetencyId <Input>      ← must start with subSkill prefix
            ├── Step 2: Scenario
            │   ├── LocalizedStringField (setup)  ← en/hi/es tabs
            │   ├── CharacterName <Input>
            │   ├── InitialEmotion <Select>
            │   └── AIPromptHelper             ← copy-paste prompt generator
            ├── Step 3: Choices
            │   ├── LocalizedStringField (challenge)
            │   └── ConsequenceChoiceBuilder
            │       └── ChoiceCard × 2–N
            │           ├── LocalizedStringField (action)
            │           ├── Helpfulness 1-5     ← replaces isCorrect
            │           ├── QualityRank 0-3     ← pedagogy engine annotation
            │           ├── LocalizedStringField (immediate consequence)
            │           ├── CharacterReaction, SituationChange
            │           └── LongTermHint (optional)
            ├── Step 4: Reflection  ← required for ageBand ≥ 8-10
            │   ├── LocalizedStringField (prompt)
            │   └── LocalizedStringField (insightToReveal)
            └── Step 5: Preview + Submit
                ├── EQQuestionPreview         ← renders as game card
                ├── ComplianceChecklist        ← 10-point pre-ship check
                ├── Save as Draft button
                └── Publish / Submit for Review button

ParentEQQuestionForm (simplified)
└── Age band LOCKED to child profile
└── EQQuestionUploadWizard (creatorType='parent', lockedAgeBand)
```

---

## 3. API Contract

### Base URL: `/api/v1/eq-questions`

All routes require Firebase Bearer token authentication.

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| `POST` | `/` | all | Create EQ question. Admin → auto-approves. Teacher/Parent → `status:'draft'`. |
| `GET` | `/` | all | List own questions. Admin: `?all=true` for all. |
| `GET` | `/pending-approval` | admin | List `status:'draft', is_approved:false`. |
| `GET` | `/:id` | owner or admin | Get single question with full `question_data`. |
| `PUT` | `/:id` | owner (draft) or admin | Update. Non-admin edits reset `is_approved:false`. |
| `DELETE` | `/:id` | owner or admin | Soft delete → `status:'archived'`. |
| `POST` | `/:id/approve` | admin | Set `status:'active', is_approved:true`. |
| `POST` | `/:id/reject` | admin | Keep `status:'draft'`, store `_rejection` inside `question_data`. |

### POST Request Body (typed)
```typescript
{
  ageBand: '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
  subSkill: EQSubSkill;   // EQ_EMPATHY … EQ_RESILIENCE
  bloomLevel: BloomLevel; // REMEMBER … CREATE (gated by ageBand)
  competencyId: string;   // must start with subSkill + '.'
  
  saveAsDraft: boolean;
  questionData: ConsequenceQuestion; // full schema — validated server-side
}
```

### Storage Model
Questions are stored in the existing `custom_questions` table:
```
custom_questions
  id                 INTEGER PK
  creator_user_id    INTEGER → users.id
  creator_type       ENUM('teacher','parent','admin')
  game_type          VARCHAR = 'think-feel'
  age_group          VARCHAR = ageBand
  
  skill_focus        VARCHAR = subSkill
  question_data      JSON (ConsequenceQuestion + bloomLevel + competencyId)
  content_hash       VARCHAR(64) — SHA-256 dedup
  status             ENUM('draft','active','archived')
  is_approved        BOOLEAN
  approved_by        INTEGER → users.id (nullable)
  approved_at        TIMESTAMP (nullable)
  created_at, updated_at
```

---

## 4. Approval Workflow (FSM)

```
[Teacher/Parent creates]
        │
        ▼
    status: 'draft'
    is_approved: false
        │
        │ Admin reviews in EQAdminApprovalQueue
        │
  ┌─────┴────────┐
  ▼              ▼
Approve        Reject
  │              │
  ▼              │
status: 'active'  ├── status: 'draft' (stays)
is_approved: true │   + _rejection note in question_data
                  │
                  ▼
              Creator can edit → resubmit

[Admin creates] → status: 'active' immediately (if not saveAsDraft)
```

---

## 5. Validation & Safety Layers

### 5.1 Client-side (EQQuestionUploadWizard)
- Step-by-step form validation before advancing
- `BloomLevelSelector` disables illegal levels at render time
- `LocalizedStringField` shows red badge when hi or es is empty
- Pre-ship checklist (10 checks) displayed on Step 5 before submit
- `validateEQUpload()` (Zod schema) run before API call

### 5.2 Server-side (`eq-questions.ts` route)
- `authMiddleware` on all routes (Firebase token)
- Role-based access control (approve = admin only)
- `validateEQPayloadStructure()` — rejects `isCorrect`, checks bloom, checks choices count
- SHA-256 deduplication (`content_hash`)

### 5.3 Zod Schema (`eqUploadSchema.ts`)
- `bloomLevel` vs `ageBand` cross-validation
- `competencyId` prefix match
- All `LocalizedString` fields validated by `isLocalizationComplete()`
- `reflection` required for ageBand ∈ ['8-10','11-13','14-17']
- `choices.length ≤ MAX_CHOICES_BY_AGE[ageBand]`
- No `isCorrect` anywhere in payload
- `qualityRank` must be `0|1|2|3`
- `helpfulness` must be `1|2|3|4|5`

---

## 6. Child Progress Isolation

> **This is a non-negotiable safety rule.** (Psychologist lens)

| Table | Written during question creation? | Written during approval? | Written during play? |
|-------|-----------------------------------|--------------------------|----------------------|
| `custom_questions` | ✅ Yes | ✅ Yes (status update) | No |
| `question_history` | ❌ Never | ❌ Never | ✅ Yes (game engine) |
| `game_sessions` | ❌ Never | ❌ Never | ✅ Yes (game engine) |
| `band_progress` | ❌ Never | ❌ Never | ✅ Yes (adaptive engine) |
| `sub_skill_coverage` | ❌ Never | ❌ Never | ✅ Yes (analytics) |

**Effect on child:** A question draft has zero effect on any child's profile.
A rejected question has zero effect. An approved question enters the question pool
and may be served by the adaptive engine — at that point normal progress tracking applies.

---

## 7. Pedagogy Rules Enforced by UI

| Rule (MODULE_BIBLE) | How enforced? |
|---------------------|---------------|
| NEVER `isCorrect` | Client Zod + Server scan + UI shows no correct/wrong |
| NEVER "Wrong"/"Incorrect" in text | Manual author responsibility; UI hints shown |
| NEVER show points/XP/badges | Preview card has no score display |
| qualityRank 0–3 | RadioGroup with clear description of each level |
| Bloom gating by age | BloomLevelSelector disables invalid levels |
| Reflection required for 8+ | Step 4 shows "Required for ages 8+" badge |
| LocalizedString en+hi+es | Tab field with red/green badge per locale |
| Max choices per age | ConsequenceChoiceBuilder enforces maxChoices |
| Consequence over Correction | Form never uses "correct"/"incorrect" labels |

---

## 8. AI Prompt Helper

The `AIPromptHelper` component generates a read-only copy-paste prompt parameterised by:
- `ageBand`, `subSkill`, `bloomLevel`

The prompt:
- Instructs the AI to produce all 3 locales
- Enforces qualityRank + helpfulness instead of isCorrect
- Produces strict `ConsequenceQuestion` JSON
- Includes Bloom-level-specific cognitive instruction
- Adds reflection block instruction

**Critical safeguard:** AI output is clearly labelled DRAFT. The author must review and manually enter all fields. Auto-fill of form from AI output is intentionally not implemented — this protects content quality and ensures adult accountability.

---

## 9. Persona Access Matrix

| Feature | Admin | Teacher | Parent |
|---------|-------|---------|--------|
| Create EQ question | ✅ | ✅ | ✅ |
| Auto-approved on create | ✅ | ❌ | ❌ |
| Save as draft | ✅ | ✅ | ✅ |
| Edit own question (draft) | ✅ | ✅ | ✅ |
| Delete own question | ✅ | ✅ | ✅ |
| View pending-approval queue | ✅ | ❌ | ❌ |
| Approve question | ✅ | ❌ | ❌ |
| Reject question | ✅ | ❌ | ❌ |
| Lock age band to child | N/A | N/A | ✅ (locked) |
| See Bloom level selector | ✅ | ✅ | ❌ (auto) |

---

## 10. Test Coverage

| File | Type | P-Level |
|------|------|---------|
| `packages/shared/src/schemas/__tests__/eqUploadSchema.test.ts` | Unit (Vitest) | P0 |
| `apps/web/src/components/admin/eq-question-upload/__tests__/BloomLevelSelector.test.tsx` | Unit (Vitest) | P0 |
| `apps/web/src/components/admin/eq-question-upload/__tests__/LocalizedStringField.test.tsx` | Unit (Vitest) | P0 |
| `e2e/eq-question-upload-admin.spec.ts` | E2E (Playwright) | P1 |
| `e2e/eq-question-upload-teacher.spec.ts` | E2E (Playwright) | P1 |
| `e2e/eq-question-upload-parent.spec.ts` | E2E (Playwright) | P1 |

---

## 11. Manual QA Steps

### Admin Persona
1. Log in as Admin
2. Open Admin Panel → click "EQ Questions" tab
3. Click "Create EQ Question"
4. **Step 1:** Select EQ_EMPATHY, Ages 5-7, APPLY, easy — verify ANALYZE/EVALUATE/CREATE are disabled
5. **Step 1:** Enter a competencyId that doesn't start with EQ_EMPATHY — verify error on Next
6. **Step 2:** Fill scenario in English only → click Next — verify "Hindi required" error
7. **Step 2:** Fill all three locales — badge turns green
8. **Step 3:** Add only 1 choice → verify "min 2 choices" warning
9. **Step 3:** Add a choice with helpfulness=5, qualityRank=3 — verify form accepts
10. **Step 3:** Try to add an `isCorrect: true` field manually (not possible via UI — verify no UI element exists for it)
11. **Step 4:** Skip reflection → click Next — verify no error (ages 5-7 reflection is optional)
12. **Repeat with ageBand=8-10:** Step 4 should show "Required for ages 8+" and block Next if empty
13. **Step 5:** Review all three language previews (en/hi/es)
14. **Step 5:** Compliance checklist — verify all 10 items are green
15. Click "Publish Now" — verify success toast, question appears as approved

### Teacher Persona
1. Log in as Teacher
2. Open Admin Panel → Education → EQ Questions tab
3. Click "Create EQ Question" — verify "Submit for Review" button (not "Publish Now")
4. Complete wizard and submit — verify success message says "Pending admin approval"
5. Try to access `/api/v1/eq-questions/pending-approval` directly — verify 403
6. Log out, log in as Admin — verify question appears in Pending Approval queue
7. Approve the question — verify status changes to "active"

### Parent Persona
1. Access `ParentEQQuestionForm` with a child profile (Ages 8-10)
2. Verify age band is shown as locked — no dropdown to change it
3. Verify "Submit for Review" (not "Publish Now") appears
4. Verify no scores/points/badges appear in preview
5. Verify "No right or wrong answers" explainer is shown before starting

### Data Isolation Check
1. Open browser DevTools → Network tab
2. Complete any question upload workflow
3. Filter POST requests — verify NO requests to:
   - `/api/v1/sessions`
   - `/api/v1/question_history`
   - `/api/band-progress`
4. Verify child game session is NOT started by any upload action

---

## 12. Edge Case Handling

| Edge Case | Handling |
|-----------|---------|
| Teacher submits duplicate question | SHA-256 hash check → 409 Conflict error |
| Parent tries to set ageBand older than child | lockedAgeBand prop prevents this |
| ANALYZE submitted for ages 3-5 | BloomLevelSelector disables; server validates |
| Reflection missing for 8+ | Step validation blocks Next; Zod blocks API |
| isCorrect anywhere in payload | Client scan + Server regex + Zod guard |
| More than 3 choices for ages 3-5 | ConsequenceChoiceBuilder disables Add button; Zod blocks API |
| Missing Hindi/Spanish translation | LocalizedStringField shows red badge; Step validation blocks Next; Zod validates |
| Admin publishes without reviewing reflection | ComplianceChecklist warns on Step 5 |
| Browser back during wizard | State is preserved in React useState |
| API timeout during submit | Toast error shown; form data is not cleared |
| Concurrent duplicate submission | Content hash deduplication (server-side) |

---

## 13. Smart Approval Engine

Since May 2026, every POST to `/api/v1/eq-questions` passes through a **Smart Approval Engine** (`packages/shared/src/schemas/smartApprovalEngine.ts`).

### How it works

```
Incoming payload
  → runSmartApproval(payload, EQ_VALIDATION_CONFIG)
     ├── 11 check categories (see table)
     ├── blocking checks (severity: 'block') → must all pass
     └── warning checks (severity: 'warn') → noted but non-blocking
  → if ALL blocking checks pass → auto-approved: status = active
  → if ANY blocking check fails → status = draft, pending admin review
  → review results stored in question_data._autoReview
```

### Checks performed

| # | Check | Severity |
|---|-------|----------|
| 1 | Required fields present (ageBand, subSkill, bloomLevel, questionData) | block |
| 2 | `isCorrect` not present anywhere in payload | block |
| 3 | subSkill belongs to EQ taxonomy | block |
| 4 | bloomLevel allowed for ageBand | block |
| 5 | competencyId starts with subSkill prefix | warn |
| 6 | All LocalizedString fields have en + hi + es | block |
| 7 | Choice count ≥ 2 and ≤ max for age band | block |
| 8 | Every choice has qualityRank 0-3 and helpfulness 1-5 | block |
| 9 | Reflection present when ageBand ≥ 8-10 | block |
| 10 | No banned words in child-facing text (wrong, incorrect, game over) | block |


### Module reuse

The engine takes a `ModuleValidationConfig` parameter, making it reusable across any pillar:

```ts
import { runSmartApproval, ModuleValidationConfig } from '@pequemente/shared/schemas/smartApprovalEngine';

const LOGIC_CONFIG: ModuleValidationConfig = {
  moduleName: 'Logic Detectives',
  maxChoicesByAge: { '3-5': 3, '5-7': 4, ... },
  reflectionRequiredBands: ['8-10', '11-13', '14-17'],
  allowedSubSkills: ['LOGIC_SORTING', 'LOGIC_PATTERN', ...],
  bannedPatterns: [/\bwrong\b/i, /\bincorrect\b/i, /\bgame\s*over\b/i],
};

const result = runSmartApproval(payload, LOGIC_CONFIG);
```
