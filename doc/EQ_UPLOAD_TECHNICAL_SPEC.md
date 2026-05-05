# EQ Question Upload — Technical Implementation Specification

> **Feature:** End-to-End Question Upload UI for the Think-Feel (EQ) Module  
> **Companion docs:** `doc/EQ_UPLOAD_FUNCTIONAL_SPEC.md` · `doc/EQ_QUESTION_UPLOAD_ARCHITECTURE.md` · `doc/EQ_UPLOAD_QA_TEST_PLAN.md`  
> **Status:** ✅ Implemented — Phase 1  
> **Date:** May 4, 2026

---

## 1. Scope

This document defines the **technical implementation contract** for the EQ Question Upload feature.

It focuses on:
- frontend component boundaries
- API contract and lifecycle
- validation layers
- data persistence and approval rules
- child-progress isolation
- test hooks and operational edge cases

It does **not** repeat the product rationale in detail; see `doc/EQ_UPLOAD_FUNCTIONAL_SPEC.md` for persona behaviour and pedagogy-facing explanation.

---

## 2. Architectural Intent

The EQ upload flow must satisfy five non-negotiables:

1. **Pedagogy-safe authoring**
   - no binary correctness
   - consequence-first framing
   - reflection-first for ages 8+
2. **Strict schema compliance**
   - `LocalizedString` content
   - `qualityRank` instead of `isCorrect`
   - age/Bloom gating
3. **Separated concerns**
   - UI authoring separate from gameplay runtime
   - question drafting separate from approval/publishing
4. **No child progress side effects**
   - authoring must never mutate progress tables
5. **Role-appropriate access**
   - Admin can publish
   - Teacher/Parent can only submit for review

---

## 3. Source Files

### 3.1 Frontend

| File | Responsibility |
|------|----------------|
| `apps/web/src/components/admin/eq-question-upload/EQQuestionUploadWizard.tsx` | 5-step orchestration, client validation, submit actions |
| `apps/web/src/components/admin/eq-question-upload/LocalizedStringField.tsx` | en/hi/es editing tabs with completeness state |
| `apps/web/src/components/admin/eq-question-upload/SubSkillSelector.tsx` | EQ sub-skill selection from canonical list |
| `apps/web/src/components/admin/eq-question-upload/BloomLevelSelector.tsx` | UI-level Bloom gating by age band |
| `apps/web/src/components/admin/eq-question-upload/ConsequenceChoiceBuilder.tsx` | add/edit/remove consequence choices |
| `apps/web/src/components/admin/eq-question-upload/ReflectionFieldGroup.tsx` | reflection authoring for prompt + insight |
| `apps/web/src/components/admin/eq-question-upload/AIPromptHelper.tsx` | read-only AI draft prompt helper |
| `apps/web/src/components/admin/eq-question-upload/EQQuestionPreview.tsx` | game-style preview and compliance checklist |
| `apps/web/src/components/admin/eq-question-upload/EQAdminApprovalQueue.tsx` | admin pending review list + approve/reject actions |
| `apps/web/src/components/admin/dashboard/TeacherEQQuestionPanel.tsx` | role-aware teacher/admin shell |
| `apps/web/src/components/parent/ParentEQQuestionForm.tsx` | parent-safe wrapper with locked age band |
| `apps/web/src/components/admin/AdminPanel.tsx` | top-level EQ Questions tab entry |
| `apps/web/src/components/admin/dashboard/TeacherDashboard.tsx` | teacher dashboard EQ Questions tab integration |

### 3.2 Shared Schema and Types

| File | Responsibility |
|------|----------------|
| `packages/shared/src/schemas/eqUploadSchema.ts` | canonical Zod validation for upload payload |
| `packages/shared/src/index.ts` | exports schema/types for cross-package use |
| `packages/shared/src/types/consequence.ts` | gameplay type definitions |
| `packages/shared/src/types/bloom.ts` | Bloom levels and age gating |
| `packages/shared/src/types/localizedString.ts` | canonical multi-language field shape |

### 3.3 Backend

| File | Responsibility |
|------|----------------|
| `apps/api/src/routes/eq-questions.ts` | create/list/update/archive/approve/reject routes |
| `apps/api/src/routes/index.ts` | route registration |
| `apps/api/src/models/CustomQuestion.ts` | persistence model used for EQ question drafts/live items |

### 3.4 Tests

| File | Responsibility |
|------|----------------|
| `packages/shared/src/schemas/__tests__/eqUploadSchema.test.ts` | schema unit tests |
| `apps/web/src/components/admin/eq-question-upload/__tests__/BloomLevelSelector.test.tsx` | UI age gate test |
| `apps/web/src/components/admin/eq-question-upload/__tests__/LocalizedStringField.test.tsx` | localization completeness UI test |
| `e2e/eq-question-upload-admin.spec.ts` | admin path |
| `e2e/eq-question-upload-teacher.spec.ts` | teacher path |
| `e2e/eq-question-upload-parent.spec.ts` | parent path |

---

## 4. End-to-End Technical Flow

## 4.1 Authoring Flow

```text
UI Wizard
  → builds typed draft state
  → transforms draft state into upload payload
  → validates payload with shared Zod schema
  → POST /api/v1/eq-questions
  → server validates again
  → server persists into custom_questions
  → returns status + approval state
```

## 4.2 Approval Flow

```text
Admin Approval Queue
  → GET /api/v1/eq-questions/pending-approval
  → admin previews question
  → POST /api/v1/eq-questions/:id/approve
  → server updates status = active, is_approved = true
  → question becomes eligible for runtime selection by Think-Feel engine
```

## 4.3 Rejection Flow

```text
Admin rejects
  → POST /api/v1/eq-questions/:id/reject
  → status remains draft
  → _rejection metadata added under question_data
  → creator can edit + resubmit later
```

---

## 5. UI State Model

The wizard uses one local state object, shaped as:

```ts
interface WizardState {
  metadata: {
    subSkill: EQSubSkill | '';
    ageBand: AgeBand | '';
    bloomLevel: BloomLevel | '';
    competencyId: string;
  };
  scenario: {
    setup: Partial<LocalizedString>;
    character: string;
    emotion: EmotionType | '';
    otherCharacters: string;
  };
  challenge: Partial<LocalizedString>;
  choices: ChoiceDraft[];
  reflection: ReflectionDraft;
}
```

### State design principles
- one top-level object for simple preview generation
- no backend DTO mutation while editing
- every step can validate against its local subset
- final transformation into API payload happens only on submit

---

## 6. API Contract

### 6.1 Base Route

```text
/api/v1/eq-questions
```

### 6.2 Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/` | Create new EQ question draft/live item |
| `GET` | `/` | List author-owned EQ questions; admin can request all |
| `GET` | `/pending-approval` | Admin-only pending review feed |
| `GET` | `/:id` | Fetch one EQ question |
| `PUT` | `/:id` | Update a draft question |
| `DELETE` | `/:id` | Soft archive question |
| `POST` | `/:id/approve` | Admin approve |
| `POST` | `/:id/reject` | Admin reject and annotate |

### 6.3 Create Request Shape

```ts
{
  ageBand: '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
  subSkill: EQSubSkill;
  bloomLevel: BloomLevel;
  competencyId: string;
  saveAsDraft: boolean;
  questionData: {
    id: string;
    scenario: { ... };
    challenge: LocalizedString;
    choices: ConsequenceChoice[];
    reflection?: ReflectionPrompt;
    skill: string;
    ageGroup: AgeBand;
    mainSkill: 'EQ';
    subSkill: string;
    source: 'teacher' | 'parent' | 'admin';
    creatorId?: string;
  }
}
```

### 6.4 Response Semantics

| Role | saveAsDraft | Result |
|------|-------------|--------|
| Admin | `false` | `status: active`, `is_approved: true` |
| Admin | `true` | `status: draft`, `is_approved: false` |
| Teacher | any | `status: draft`, `is_approved: false` |
| Parent | any | `status: draft`, `is_approved: false` |

---

## 7. Validation Stack

Validation is intentionally duplicated across layers.

### 7.1 Layer 1 — Input Shaping in UI

The UI prevents common invalid states before submit:
- age band change resets Bloom selection
- disabled Bloom options cannot be clicked
- Add Choice button disables at age-band max
- reflection step blocks progression when required fields are missing
- locale badges show incomplete translation state

### 7.2 Layer 2 — Shared Zod Schema

`validateEQUpload()` in `packages/shared/src/schemas/eqUploadSchema.ts` enforces:

| Rule | Enforcement |
|------|-------------|
| `isCorrect` forbidden | raw JSON pre-scan + schema message |
| `qualityRank` must be 0–3 | literal union |
| `helpfulness` must be 1–5 | literal union |
| `LocalizedString` must contain en+hi+es | object schema + non-empty check |
| `bloomLevel` allowed for ageBand | `superRefine()` |
| `competencyId` matches subSkill prefix | `superRefine()` |
| `questionData.ageGroup` = `ageBand` | `superRefine()` |
| reflection required for 8+ | `superRefine()` |
| max choices per age band | `superRefine()` |

### 7.3 Layer 3 — Server Route Validation

`apps/api/src/routes/eq-questions.ts` adds route-level safety:
- auth required on every route
- role restrictions on approve/reject endpoints
- payload presence checks (`ageBand`, `subSkill`, `bloomLevel`, `questionData`)
- duplicate detection via SHA-256 content hash
- regex guard for `"isCorrect"`
- minimum choice count check

---

## 8. Persistence Model

The feature uses the existing `custom_questions` table through `CustomQuestion`.

### 8.1 Storage mapping

| API field | DB field |
|----------|----------|
| `creator_user_id` | owner |
| `creator_type` | `teacher` / `parent` / `admin` |
| `game_type` | always `think-feel` |
| `ageBand` | `age_group` |
| `subSkill` | `skill_focus` |
| `questionData` | `question_data` |
| SHA-256 hash | `content_hash` |
| workflow state | `status`, `is_approved`, `approved_by`, `approved_at` |

### 8.2 Why JSON storage is used for `question_data`

Because Think-Feel questions are nested, multilingual, and still evolving, JSON storage gives:
- lower migration churn
- easier backward compatibility
- ability to attach `_rejection` annotations without schema expansion

---

## 9. Approval Logic

### 9.1 Creator type resolution

```ts
admin        -> creator_type = 'admin'
teacherAdmin -> creator_type = 'teacher'
collegeAdmin -> creator_type = 'teacher'
other parent -> creator_type = 'parent'
```

### 9.2 Publish rules

```ts
if creator_type === 'admin' && saveAsDraft === false:
  status = 'active'
  is_approved = true
else:
  status = 'draft'
  is_approved = false
```

### 9.3 Update rules

Non-admin users may edit only their own draft questions. Editing resets approval.

```ts
if non-admin edits questionData:
  is_approved = false
```

This ensures content drift cannot sneak into the live pool without review.

---

## 10. Child Progress Isolation Contract

This is a **technical hard rule**, not just a UX promise.

### 10.1 Tables authoring flow must not write
- `question_history`
- `game_sessions`
- `band_progress`
- `sub_skill_coverage`

### 10.2 Allowed write targets during authoring
- `custom_questions`

### 10.3 Isolation boundary

```text
Authoring system
  ≠ gameplay runtime
  ≠ progress tracking pipeline
  ≠ analytics progression pipeline
```

A question only affects child progress when:
1. it is approved,
2. it enters the runtime pool,
3. a child actually receives and plays it.

---

## 11. Frontend Component Contracts

## 11.1 `LocalizedStringField`
**Input:** partial localized object  
**Output:** full object with `en`, `hi`, `es` keys maintained during edit  
**Guarantee:** locale completeness is visible at authoring time

## 11.2 `BloomLevelSelector`
**Input:** `ageBand`, current `bloomLevel`  
**Output:** allowed `BloomLevel` only  
**Guarantee:** invalid levels are visibly disabled, not hidden silently

## 11.3 `ConsequenceChoiceBuilder`
**Input:** `ageBand`, choice draft array  
**Output:** normalized `ChoiceDraft[]`  
**Guarantee:** min 2 choices, max N by age band, `qualityRank` always author-facing

## 11.4 `EQQuestionPreview`
**Input:** `WizardState`, preview language  
**Output:** gameplay-style preview card  
**Guarantee:** child-visible rendering excludes `qualityRank` and `thinkingPattern`

## 11.5 `EQAdminApprovalQueue`
**Input:** server results from pending queue  
**Output:** preview/approve/reject admin actions  
**Guarantee:** moderation is separated from authoring wizard

---

## 12. AI Prompt Helper Contract

The AI prompt helper is intentionally **advisory only**.

### It may:
- generate a structured prompt using subSkill + ageBand + Bloom
- remind the author of schema rules
- request strict JSON output from an LLM

### It must not:
- auto-insert AI output directly into production fields
- bypass translation completeness checks
- bypass role or approval workflow
- create any child progress event

This is important both for safety and for human editorial accountability.

---

## 13. Error Handling

### 13.1 Frontend error handling
- step validation errors displayed inline as blocking list
- API submission failures shown via toast
- form state retained after failure
- preview remains available for correction

### 13.2 Backend error handling

| Condition | Status |
|----------|--------|
| Missing auth | `401` |
| Unauthorized moderation action | `403` |
| Missing required payload fields | `400` |
| Duplicate question hash | `409` |
| Question not found | `404` |

### 13.3 Recoverability
- failed save should not clear wizard state
- rejected draft remains editable
- archived question preserves historical traceability

---

## 14. Security and Abuse Prevention

| Risk | Mitigation |
|------|------------|
| Parent attempts older age band | age lock in parent wrapper |
| Teacher self-publishing | approve route restricted to admin |
| Hidden `isCorrect` injection | raw JSON scan before parse + server regex scan |
| Duplicate spam | content hash deduplication |
| Partial translations | locale completeness enforced at schema level |
| Live content drift from edited draft | approval reset on edit |

---

## 15. Testing Strategy

### Unit
- schema validation
- age/Bloom gates
- locale completeness
- qualityRank range
- reflection requirement

### UI component
- disabled Bloom options
- locale badge transitions
- max-choice limit

### Integration / API
- teacher cannot approve
- admin can approve
- duplicate create rejected
- rejected item remains draft

### E2E
- admin end-to-end create and publish
- teacher create and submit for review
- parent age-locked flow
- network interception confirms no progress-table writes

---

## 16. Technical Edge Cases

| Edge case | Expected system behaviour |
|----------|---------------------------|
| User changes age band after choosing Bloom | Bloom level reset to empty |
| User removes choices below 2 | removal blocked |
| User exceeds max choices for 3–5 | Add button disabled + schema rejects |
| Question includes hidden `isCorrect` | rejected before persistence |
| Admin rejects without reason | server still rejects, stores default reason |
| Translation field has whitespace only | treated as empty |
| Parent closes page mid-draft | unsaved state lost unless draft saved |
| Duplicate question from another author | blocked by content hash conflict |

---

## 17. Smart Approval Engine

Since May 2026, every `POST /api/v1/eq-questions` payload runs through the **Smart Approval Engine** (`packages/shared/src/schemas/smartApprovalEngine.ts`).

### Behaviour

| If all blocking checks pass | `status: 'active'`, `is_approved: true` |
|-----------------------------|-----------------------------------------|
| If any blocking check fails | `status: 'draft'`, `is_approved: false`, pending admin review |
| If `saveAsDraft: true` | always `status: 'draft'` regardless of check result |

Review results are stored in `question_data._autoReview` for admin inspection.

### Blocking checks (11 categories)
1. Required fields present
2. `isCorrect` not in payload
3. subSkill in module taxonomy
4. bloomLevel gated by ageBand
5. competencyId prefix match (warn-only)
6. LocalizedString completeness (en+hi+es)
7. Choice count within age-band limits
8. qualityRank 0–3 on every choice
9. helpfulness 1–5 on every choice
10. Reflection required when ageBand ≥ 8-10
11. No banned words in child-facing text

### Module reusability

The engine accepts a `ModuleValidationConfig` parameter:

```ts
export interface ModuleValidationConfig {
  moduleName: string;
  maxChoicesByAge: Record<string, number>;
  reflectionRequiredBands: readonly string[];
  allowedSubSkills: readonly string[];
  bannedPatterns: readonly RegExp[];
}
```

To add a new module (e.g. Logic Detectives), create a config object with that module's taxonomy and pass it to `runSmartApproval()`.

---

## 18. Operational Notes

- Current implementation uses `CustomQuestion` rather than creating a separate `EqQuestion` table.
- `_rejection` metadata is currently embedded in `question_data` to avoid migration cost.
- `_autoReview` metadata is stored alongside the question data for admin inspection.
- If future moderation analytics need searching/reporting on rejection reasons, `_rejection` should be normalized into first-class columns or a separate moderation table.
- The wizard shell (`EQQuestionUploadWizard`) can be generalized into a `ModuleQuestionUploadWizard` by replacing the EQ-specific selectors with module-specific step content injected via render props or configuration.

---

## 19. Recommended Follow-up Enhancements

1. Draft autosave for longer authoring sessions
2. Admin moderation comments visible to teacher/parent in UI
3. Translation-draft assistance per locale, not only full-prompt mode
4. Explicit audit log for approve/reject/archive events
5. Richer duplicate similarity detection beyond exact hash match
6. Central question authoring analytics dashboard
7. Publish `ModuleQuestionUploadWizard` as a reusable shell for LOGIC, CREATIVITY, EXEC pillars

