# EQ Question Upload — Manual QA Test Plan

> **Feature:** End-to-End Question Upload UI for Think-Feel (EQ)  
> **Companion docs:** `doc/EQ_UPLOAD_FUNCTIONAL_SPEC.md` · `doc/EQ_UPLOAD_TECHNICAL_SPEC.md` · `doc/EQ_QUESTION_UPLOAD_ARCHITECTURE.md`  
> **Status:** ✅ Ready for QA  
> **Date:** May 4, 2026

---

## 0. 🔑 NAVIGATION QUICK REFERENCE — URLs, Credentials & Click Paths

> **Read this section first.** All exact URLs assume local dev server at `http://localhost:5173`.  
> For staging/production, replace the base URL accordingly.

### 0.1 Base URLs

| Environment | Base URL |
|-------------|----------|
| Local dev (Vite) | `http://localhost:5173` |
| Staging | `https://staging.pequemente.app` *(if configured)* |
| Production | `https://app.pequemente.com` *(if configured)* |

---

### 0.2 Admin Persona — Full Navigation Path

**URL:** `http://localhost:5173/admin`

**Step-by-step:**

1. Open `http://localhost:5173/admin` in browser.
2. The `AdminLogin` screen appears — a simple username/password form.
3. Enter credentials and click **"Login"** (button label matches translation key `login`):

| Username | Password | Role granted | Notes |
|----------|----------|-------------|-------|
| `admin` | `admin123` | `admin` | **Use this for QA.** Full access including Publish. |
| `manoj` | `manoj` | `admin` | Developer alias — same permissions as `admin`. |
| `teacher` | `teacher` | `teacherAdmin` | Cannot use "Publish Now"; sees Education tab. |
| `college` | `college` | `collegeAdmin` | Same as teacherAdmin. |
| `parent` | `parent` | `parentAdmin` | Admin panel parent view. |

4. After login, the **AdminPanel** renders with a tab bar containing six tabs. Verify the screen title is **AdminPanel** and the brain tab is present:  
   `❓ Questions · 📚 Education · 🏆 Competitions · 🛠️ Settings · 🌐 Translations · 🧠 EQ Questions`

5. Click **`🧠 EQ Questions`** tab (value `eq-upload`, `data-testid="tab-eq-upload"`).
6. The **TeacherEQQuestionPanel** renders. Verify the screen title changes to **🧠 EQ Question Library** and it shows:
   - A **"➕ Create EQ Question"** button (or equivalent CTA)
   - A **"My Questions"** list (⏳ Pending / ✅ Approved toggle tabs)
   - *(Admin only)* A **"Pending Approval Queue"** section to review teacher/parent submissions

7. Click **"Create EQ Question"** to open the **EQQuestionUploadWizard**.
8. Complete the wizard through step 5 and confirm the preview screen shows **EQQuestionPreview** with **en / hi / es** tabs.

**Logout:** Click the **"Logout"** button in the top-right of the AdminPanel header.  
*This calls `localStorage.removeItem('userProfile')` and reloads the page.*

---

### 0.3 Teacher Persona — Full Navigation Path

**Primary URL:** `http://localhost:5173/admin`  
**Direct dashboard URL:** `http://localhost:5173/teacher`  
*(Use `/admin` for login, or `/teacher` if the teacher session is already authenticated.)*

**Step-by-step:**

1. Open `http://localhost:5173/admin`.
2. Enter credentials on the login form:
   - **Username:** `teacher` **Password:** `teacher`  
   - or **Username:** `college` **Password:** `college`
3. After login, the **AdminPanel** renders. Verify the header shows a **"Teacher"** blue badge and the active screen title is **AdminPanel**.
4. Available tabs for teacher role: `❓ Questions · 📚 Education · 🏆 Competitions (locked) · 🛠️ Settings · 🌐 Translations · 🧠 EQ Questions`
5. Click **`🧠 EQ Questions`** tab → verify **TeacherEQQuestionPanel** opens → click **Create EQ Question** → verify **EQQuestionUploadWizard** loads.
6. Complete the wizard and confirm the final button reads **"Submit for Review"** (not "Publish Now").
7. Alternatively, click **`📚 Education`** tab → verify the **TeacherDashboard** screen and classroom tools (students, assignments, analytics).

> **Key difference from Admin:** The submit button says **"Submit for Review"** and the API will always return `is_approved: false` for teacher submissions, unless the Smart Approval Engine auto-approves (valid payload, all locales filled, correct Bloom for age).

---

### 0.4 Parent Persona — Full Navigation Path

**URL:** `http://localhost:5173/parent`  
*(Parent auth uses Firebase — NOT the AdminLogin form)*

**Step-by-step:**

1. Open `http://localhost:5173/parent` in browser.
2. If not authenticated, an **AuthModal** (Firebase) appears. Authentication options:
   - **Google Sign-In** — click "Continue with Google" (recommended for QA)
   - **Email/Password** — enter email + password, click "Sign In"
   - **Phone/OTP** — enter phone number, receive SMS, enter OTP

   > **Dev tip for local QA:** Use Firebase emulator or a Google test account. There is no hardcoded parent credential because parent auth is real Firebase-based.

3. After login, the **ParentDashboard** loads at `/parent`. Verify the screen title is **ParentDashboard**.
4. In the top toolbar, locate the **"🧠 Create EQ Scenario"** button:
   - Button has class `border-purple-300 text-purple-700`
   - Only visible when a **child is selected** (`selectedChildId` is set)
   - Located next to "Create Story" (purple wand) and "Sync Now" buttons

5. If no child is selected, first select a child from the child selector carousel at the top of the dashboard.

6. Click **"🧠 Create EQ Scenario"** → navigates to:
   ```
   http://localhost:5173/parent/eq-upload?childId=<selectedChildId>
   ```

7. The **ParentEQUploadPage** loads with the exact URL `http://localhost:5173/parent/eq-upload?childId=<selectedChildId>` and shows:
   - A sticky header showing: **"← Dashboard | Create Learning Scenario | For [ChildName] · Ages [band]"**
   - Three explainer cards: "No right or wrong", "Age-matched to [ChildName]", "Progress is safe"
   - A yellow notice: **"Submitted for educator review"**
   - The **5-step EQQuestionUploadWizard** with age band locked (non-editable)

8. The final submit button reads **"Submit for Review"**. After success, a success screen appears with:
   - "✨ Scenario Submitted!" message
   - **"Create Another"** button → resets wizard
   - **"← Back to Dashboard"** button → navigates to `/parent`

**Direct URL format for QA (skip dashboard navigation):**
```
http://localhost:5173/parent/eq-upload?childId=1
```
Replace `1` with a valid child ID from `localStorage('childProfiles')`.

**To seed child profiles for local QA:** Open browser DevTools → Console → paste:
```js
localStorage.setItem('childProfiles', JSON.stringify([
  { id: "1", name: "Aarav", age: 9, avatar: "👦" },
  { id: "2", name: "Priya", age: 5, avatar: "👧" }
]));
location.reload();
```

---

### 0.5 Age Band Lookup Reference

| Child age (years) | Locked age band | Max choices | Reflection required | Bloom levels allowed |
|-------------------|----------------|-------------|--------------------|--------------------|
| 3–5 | `3-5` | 3 | ❌ optional | REMEMBER, UNDERSTAND |
| 6–7 | `5-7` | 4 | ❌ optional | + APPLY |
| 8–10 | `8-10` | 4 | ✅ **required** | + ANALYZE |
| 11–13 | `11-13` | 5 | ✅ **required** | + EVALUATE |
| 14–17 | `14-17` | 5 | ✅ **required** | + CREATE |

---

### 0.6 API Endpoints Reference

All API calls go to `http://localhost:4000` (API server) via Vite proxy at `/api/v1/…`.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/v1/eq-questions` | Bearer token (Firebase) or session | Create question (all roles) |
| `GET` | `/api/v1/eq-questions?status=draft` | Admin/Teacher | List draft questions |
| `GET` | `/api/v1/eq-questions?status=active` | Admin/Teacher | List approved questions |
| `GET` | `/api/v1/eq-questions/pending-approval` | Admin only | Pending review queue |
| `POST` | `/api/v1/eq-questions/:id/approve` | Admin only | Approve a question (403 for teacher/parent) |
| `DELETE` | `/api/v1/eq-questions/:id` | Owner or Admin | Archive a question |

---

### 0.7 Exact Screen Map for Manual QA

| Persona / Step | Exact URL | Screen / Component to verify | What must be visible |
|---|---|---|---|
| Admin login | `http://localhost:5173/admin` | `AdminLogin` | Username/password form with login button |
| Admin shell | `http://localhost:5173/admin` after login | `AdminPanel` | Tab bar with `🧠 EQ Questions` |
| Admin EQ authoring | `http://localhost:5173/admin` → `🧠 EQ Questions` | `TeacherEQQuestionPanel` | `Create EQ Question`, `My Questions`, approval queue |
| Wizard steps 1–5 | inside `EQQuestionUploadWizard` | `EQQuestionUploadWizard` | Metadata, Scenario, Choices, Reflection, Preview & Submit |
| Admin preview | final wizard step | `EQQuestionPreview` | en / hi / es tabs and child-facing preview only |
| Approval queue preview | admin EQ queue | `EQAdminApprovalQueue` | Preview dialog, approve/reject controls, `_autoReview` panel |
| Teacher login path | `http://localhost:5173/admin` or `http://localhost:5173/teacher` | `AdminPanel` / `TeacherDashboard` | Teacher badge and EQ tab access |
| Parent dashboard | `http://localhost:5173/parent` | `ParentDashboard` | child selector and `Create EQ Scenario` CTA |
| Parent upload entry | `http://localhost:5173/parent/eq-upload?childId=<id>` | `ParentEQUploadPage` | locked age band, explainer cards, review notice |

### 0.8 Manual QA Pass Gate

Manual QA is only considered passed when all of the following are confirmed in the browser:

1. The exact screens above load with no runtime error.
2. Admin can create, preview, save draft, and publish.
3. Teacher can create and submit for review, but cannot self-approve.
4. Parent can create only from the locked-age page.
5. The preview step shows en / hi / es and hides internal-only fields.
6. A 390px mobile check on `ParentEQUploadPage` still keeps the wizard usable.

## 1. Objective

This manual QA plan verifies that the EQ Question Upload system is:
- usable for Admin, Teacher, and Parent personas
- compliant with pedagogy and safety rules
- technically correct across validation and approval flow
- isolated from child progress data until approved content is actually played

---

## 2. Test Environments

Validate in at least these environments where possible:

| Environment | Base URL | Purpose |
|------------|---------|---------|
| Local dev | `http://localhost:5173` | Fast iteration and DOM/network inspection |
| Shared QA/staging | `https://staging.pequemente.app` | Realistic auth + backend persistence |
| Production-like preview | `https://app.pequemente.com` | Regression and approval flow confidence |

### Browsers
- Chrome / Edge latest
- Firefox latest
- Safari if available for parent flow checks

### Screen sizes
- Desktop: 1440px+
- Laptop: 1280px
- Tablet: 768px
- Mobile (parent entry flow): 390px–430px

---

## 3. Personas Under Test

| Persona | Login URL | Credentials | Role |
|--------|-----------|-------------|------|
| Admin | `http://localhost:5173/admin` | `admin` / `admin123` | `admin` — can Publish Now |
| Teacher | `http://localhost:5173/admin` | `teacher` / `teacher` | `teacherAdmin` — Submit for Review only |
| College | `http://localhost:5173/admin` | `college` / `college` | `collegeAdmin` — same as teacher |
| Parent | `http://localhost:5173/parent` | Firebase Google/Email/Phone | `parentAdmin` — age-locked, Submit for Review only |

---

## 4. Core Acceptance Criteria

A build passes manual QA only if all are true:

1. Admin can create and publish an EQ question.
2. Teacher can create and submit, but cannot self-approve.
3. Parent can create only with child age band locked.
4. `isCorrect` is never exposed anywhere in the UI.
5. `qualityRank` and `helpfulness` are both captured in authoring.
6. All translatable fields require `en`, `hi`, and `es`.
7. Age band correctly gates Bloom levels.
8. Reflection is required only for ages 8+.
9. Draft/approval actions do **not** create child progress records.
10. Preview never shows internal-only pedagogical fields to the child.

---

## 5. Pre-QA Setup Checklist

Before testing, confirm:

- [ ] Admin account available
- [ ] Teacher account available
- [ ] Parent account available
- [ ] Parent account has at least one child profile with known age band
- [ ] API routes are reachable
- [ ] Network tab is open for progress-isolation checks
- [ ] Database access or API inspection available if backend verification is required

---

## 6. Admin Persona Test Cases

## 6.1 Admin can access EQ Questions tab

**Steps**
1. Open `http://localhost:5173/admin` and log in as Admin.
2. Verify the `AdminPanel` screen loads.
3. Verify a tab labelled `🧠 EQ Questions` exists.
4. Click the tab and confirm `TeacherEQQuestionPanel` renders.

**Expected**
- EQ question screen loads without error.
- Admin sees create entry point.
- Admin sees pending approval queue or empty-state equivalent.

---

## 6.2 Admin creates and publishes a valid EQ question

**Steps**
1. From `TeacherEQQuestionPanel`, click `Create EQ Question` to open `EQQuestionUploadWizard`.
2. Step 1: choose `EQ_EMPATHY`, age `8-10`, Bloom `ANALYZE`.
3. Enter valid `competencyId`, e.g. `EQ_EMPATHY.EMOTION_RECOGNITION`.
4. Step 2: fill scenario setup in English, Hindi, Spanish.
5. Fill character name and initial emotion.
6. Step 3: fill challenge in all 3 languages.
7. Add 2+ valid choices.
8. Each choice: set action, consequence, characterReaction, situationChange, helpfulness, qualityRank.
9. Step 4: add reflection prompt and insight in all 3 languages.
10. Step 5: verify preview in `EQQuestionPreview` for `en / hi / es`.
11. Click `Publish Now`.

**Expected**
- Success toast shown.
- Question saved with `status = active`.
- Question is marked approved.
- No validation error remains.

---

## 6.3 Admin can save draft instead of publish

**Steps**
1. Open `EQQuestionUploadWizard` from `TeacherEQQuestionPanel`.
2. Complete a valid authoring flow.
3. On the final step, click `Save as Draft` instead of publish.

**Expected**
- Success toast shown.
- Question saved with `status = draft`.
- Question is not auto-approved.

---

## 6.4 Admin pending approval queue functions

**Steps**
1. Open `http://localhost:5173/admin` and go to `🧠 EQ Questions`.
2. Ensure at least one teacher/parent draft exists in `EQAdminApprovalQueue`.
3. Open the preview dialog for a pending question.
4. Approve it.
5. Open another preview and reject it with reason.

**Expected**
- Preview dialog renders correctly.
- Approve changes status to active.
- Reject leaves item as draft and stores rejection annotation.
- Approved item disappears from pending list.

---

## 6.5 Admin bulk approve works

**Steps**
1. Create at least 2 pending drafts from teacher/parent accounts.
2. Select multiple checkboxes.
3. Click `Approve Selected`.

**Expected**
- All selected items are approved.
- Queue count decreases accurately.
- No unrelated draft is changed.

---

## 7. Teacher Persona Test Cases

## 7.1 Teacher can access EQ Questions from Education tab

**Steps**
1. Open `http://localhost:5173/admin` (or `http://localhost:5173/teacher` if already authenticated) and log in as Teacher.
2. Verify the `AdminPanel` screen loads with a Teacher badge.
3. Click `Education`.
4. Verify the `TeacherDashboard` screen loads.
5. Click `EQ Questions`.
6. Verify `TeacherEQQuestionPanel` loads.

**Expected**
- Teacher sees the EQ authoring shell.
- Teacher does not see admin moderation tools.

---

## 7.2 Teacher creates and submits for review

**Steps**
1. From `TeacherEQQuestionPanel`, click `Create EQ Question`.
2. Complete all steps with valid data.
3. Click `Submit for Review`.

**Expected**
- Success toast states the item is pending approval.
- Saved question has `status = draft`.
- `is_approved = false`.

---

## 7.3 Teacher cannot self-approve

**Steps**
1. Log in as Teacher.
2. Attempt to locate approve action in UI.
3. Attempt direct POST to `/api/v1/eq-questions/:id/approve` if API tooling is available.

**Expected**
- No approve button in UI.
- API returns `403` for unauthorized moderation attempt.

---

## 7.4 Teacher draft remains editable

**Steps**
1. Submit a draft as Teacher.
2. Reopen it for edit.
3. Change challenge text.
4. Save/update.

**Expected**
- Edit succeeds if question is still draft.
- Approval state remains false.
- Updated content persists.

---

## 8. Parent Persona Test Cases

## 8.1 Parent sees age-locked entry screen

**Steps**
1. Open `http://localhost:5173/parent` and log in as Parent.
2. Click `🧠 Create EQ Scenario` or open `http://localhost:5173/parent/eq-upload?childId=1` with a known child ID.

**Expected**
- `ParentDashboard` or `ParentEQUploadPage` loads.
- Screen explains: no right/wrong answers, age matched, progress safe.
- Child name is visible.
- Age band is displayed and locked.

---

## 8.2 Parent cannot change child age band

**Steps**
1. Start authoring flow from `ParentEQUploadPage`.
2. Inspect Step 1 inside `EQQuestionUploadWizard`.

**Expected**
- Age band is pre-filled and non-editable, or there is no age selector.
- Parent cannot bypass age gating.

---

## 8.3 Parent submits for review only

**Steps**
1. Complete a valid question flow as Parent from `ParentEQUploadPage`.
2. Submit.

**Expected**
- Button label is review-oriented, not publish-oriented.
- Saved item is draft, unapproved.
- Parent never sees moderation controls.

---

## 9. Validation Test Matrix

## 9.1 Age/Bloom gating

| Test | Steps | Expected |
|------|-------|----------|
| 3-5 age band | choose `3-5` | only `REMEMBER`, `UNDERSTAND` enabled |
| 5-7 age band | choose `5-7` | `APPLY` enabled; `ANALYZE+` disabled |
| 8-10 age band | choose `8-10` | `ANALYZE` enabled |
| 11-13 age band | choose `11-13` | `EVALUATE` enabled |
| 14-17 age band | choose `14-17` | `CREATE` enabled |

### Negative check
- changing age band after choosing Bloom should clear invalid Bloom selection

---

## 9.2 Localization completeness

For each of these fields, leave one locale blank and try to continue:
- scenario setup
- challenge
- choice action
- immediate consequence
- reflection prompt
- insight to reveal

**Expected**
- locale badge remains incomplete
- user is blocked from continuing or submitting
- error messaging points to missing locale

---

## 9.3 Choice count rules

| Age band | Expected max |
|----------|--------------|
| 3-5 | 3 |
| 5-7 | 4 |
| 8-10 | 4 or module-defined allowed max in implementation |
| 11-13 | 5 |
| 14-17 | 5 |

**Steps**
1. Select age band.
2. Add choices until max reached.
3. Attempt to add one more.

**Expected**
- Add button disabled at limit.
- Submit blocked if count violates schema.

---

## 9.4 Reflection requirement

| Age band | Reflection expected |
|----------|---------------------|
| 3-5 | optional |
| 5-7 | optional |
| 8-10 | required |
| 11-13 | required |
| 14-17 | required |

**Steps**
1. Select `8-10`.
2. Skip reflection fields.
3. Try to continue or submit.

**Expected**
- blocked with clear validation message.

---

## 9.5 `isCorrect` prohibition

**Checks**
- no UI field named `isCorrect`
- no preview text mentions correct/incorrect
- network payload does not contain `"isCorrect"`

**Expected**
- payload contains `qualityRank` and `helpfulness`, never `isCorrect`

---

## 10. Preview and Child-Facing Content Tests

## 10.1 Preview excludes internal-only metadata

**Steps**
1. Fill in `qualityRank` and `thinkingPattern` values in `EQQuestionUploadWizard`.
2. Open the final preview step in `EQQuestionPreview`.

**Expected**
- `qualityRank` not displayed
- `thinkingPattern` not displayed
- child-facing preview shows only scenario, challenge, actions, and consequences

## 10.2 Preview language switching works

**Steps**
1. Fill different text in en / hi / es in `EQQuestionUploadWizard`.
2. Switch preview tabs in `EQQuestionPreview`.

**Expected**
- preview text changes per language
- no locale falls back silently if field is present

---

## 11. Data Safety / Progress Isolation Tests

These are mandatory.

## 11.1 Save as draft does not create progress events

**Steps**
1. Open browser network tab.
2. Save a draft question.
3. Filter POST/PUT/PATCH requests.

**Expected**
No requests should target:
- `question_history`
- `game_sessions`
- `band_progress`
- `sub_skill_coverage`

## 11.2 Approve does not create child progress events

**Steps**
1. Approve a pending question as Admin.
2. Inspect network and/or backend writes.

**Expected**
- only moderation / `custom_questions` updates occur
- no child progress write happens during approval

## 11.3 Only gameplay should create progress

**Steps**
1. Approve a question.
2. Do not play it.
3. Inspect progress-related APIs/tables.

**Expected**
- no child progress entry exists until the question is actually played

---

## 12. API / Backend Manual Checks

If API testing tools are available, verify the following:

| Endpoint | Role | Expected |
|----------|------|----------|
| `POST /api/v1/eq-questions` | Admin | 201, active if publish |
| `POST /api/v1/eq-questions` | Teacher | 201, draft |
| `POST /api/v1/eq-questions` | Parent | 201, draft |
| `GET /api/v1/eq-questions/pending-approval` | Admin | 200 |
| `GET /api/v1/eq-questions/pending-approval` | Teacher | 403 |
| `POST /api/v1/eq-questions/:id/approve` | Admin | 200 |
| `POST /api/v1/eq-questions/:id/approve` | Teacher | 403 |
| `DELETE /api/v1/eq-questions/:id` | Owner/Admin | archives item |

---

## 13. Regression Checklist

Run this checklist whenever changing the feature:

- [ ] Admin tab still visible in `AdminPanel`
- [ ] Teacher tab still visible under `Education`
- [ ] Parent age lock still works
- [ ] Locale badges still block incomplete content
- [ ] Bloom gating still matches `BLOOM_GATING_BY_AGE`
- [ ] Reflection rule still enforced for ages 8+
- [ ] `isCorrect` still impossible to submit
- [ ] approval still restricted to admin
- [ ] no progress-table writes during authoring/moderation
- [ ] preview still hides internal fields

---

## 14. Suggested Test Data

Use realistic EQ cases such as:
- sharing materials
- being left out at recess
- interrupting during class discussion
- losing a turn in a game
- sibling conflict at home
- rumor spreading or misunderstanding for older age bands

Avoid:
- violence-heavy scenarios
- shame-based framing
- moral oversimplification for older children
- adult-only workplace/social situations

---

## 15. Smart Approval Engine Test Cases

### 15.1 Valid payload auto-approves

**Steps**
1. Submit a question as Teacher with all fields valid (en+hi+es, correct Bloom for age, qualityRank 0-3, helpfulness 1-5, reflection for 8+).
2. Check the API response body.

**Expected**
- `is_approved: true`, `status: 'active'`
- `autoReview.approved: true`
- `autoReview.failures: []`
- Question enters the game pool immediately without admin intervention.

### 15.2 Invalid payload goes to pending

**Steps**
1. Submit a question as Teacher with missing Hindi translation on the scenario.
2. Check the API response body.

**Expected**
- `is_approved: false`, `status: 'draft'`
- `autoReview.approved: false`
- `autoReview.failures` lists the locale issue

### 15.3 Banned word rejects

**Steps**
1. Submit a question where the English challenge text contains "wrong choice".
2. Check the API response.

**Expected**
- `autoReview.approved: false`
- failure message mentions banned pattern

### 15.4 saveAsDraft bypasses auto-approve

**Steps**
1. Submit a perfectly valid payload but with `saveAsDraft: true`.
2. Check the API response.

**Expected**
- `status: 'draft'` regardless of check results
- `_autoReview` is still present for reference

### 15.5 Review results stored in question_data

**Steps**
1. Submit a question (any result).
2. GET the question and inspect `question_data._autoReview`, or open the admin preview dialog to confirm the same review data is surfaced there.

**Expected**
- `_autoReview.checks` is an array of check results
- Each check has `check`, `passed`, `severity`
- `_autoReview.reviewedAt` is a timestamp

---

## 16. Exit Criteria

Manual QA is complete when:
- all persona flows pass
- all validation rules pass
- all moderation rules pass
- all progress-isolation checks pass
- smart approval engine auto-approves valid submissions
- smart approval engine rejects invalid submissions to pending queue
- no regression is found in child-facing preview
- tester signs off that the feature remains consequence-based, psychologically safe, and age-appropriate

