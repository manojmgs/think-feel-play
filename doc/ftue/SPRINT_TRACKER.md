# FTUE Sprint Tracker
**Owner:** Architect | **Started:** 2026-05-10 | **Target:** Sprint 0→10

---

## 🏁 Sprint Status Overview

| Sprint | Name | Status | PR | Notes |
|--------|------|--------|----|-------|
| 0 | P0 Bug Fix | ✅ **DONE** | #S0 | originalRole fix, duplicate fn removal, regression tests |
| 1 | Role & Auth Foundation | ✅ **DONE** | #S1 | AuthRole enum, roles[] array, AuthUserType deprecated |
| 2 | Demo FTUE — Offline First | ✅ **DONE** | #S2 | demoKidStore, InsightEngine, 3-question session, parent/teacher views, 7-day TTL, 25 tests |
| 3 | Real FTUE — Parent | ✅ **DONE** | #S3 | GDPRConsentScreen (3-layer), consentStore IndexedDB, SyncQueue consent:save, offline-first, 8 tests |
| 4 | Real FTUE — Teacher | ✅ **DONE** | #S4 | TeacherPathSelect, SchoolCodeJoin, TeacherHeatmapWow, 22 UAC tests |
| 5 | Subscription & Billing | ✅ **DONE** | #S5 | planLimits, usePlanGate, billingService, StripeCheckout backend, webhook, Subscription model, BillingPage, BillingSuccessPage, UpgradeCTA, 22 UAC tests |
| 6 | School Admin | ✅ **DONE** | #S6 | School + SchoolMembership models, schools.ts API, SchoolAdminDashboard, SchoolAdminSetup, SchoolCodeJoin real-API validation, 22 UAC tests |
| 7 | Org Admin | ✅ **DONE** | #S7 | Organisation model, orgs routes, OrgAdminDashboard, cross-org 403, threshold alerts, 19+8=27 tests (unit + online/offline integration), 8 E2E Playwright tests (online/offline per-persona) |
| 8 | SystemAdmin Panel | ✅ **DONE** | #S8 | AuditLog model, admin routes, SystemAdminPanel, impersonation, feature flags, MFA claim check, 19+33=52 tests (unit + online/offline integration), 10 E2E Playwright tests + 30 per-persona boarding E2E |
| 9 | Demo Conversion Engine | ✅ **DONE** | #S9 | DemoMigrationService, migrateDemo API, reengagement-status API, DemoConversionBanner, day3/day6 prompts, 7-day TTL, 48 tests (unit + online/offline integration), 8 E2E Playwright tests |
| 10 | Polish & UAT | ✅ **DONE** | #S10 | UATComplianceService, GDPR deleteAccount API, COPPA validation, FCP budget check, TTS rules, UAT checklist (16 items), 70 tests (unit + online/offline integration), 32+ E2E Playwright tests |

---

## ✅ Sprint 0 — P0 Bug Fix

**Goal:** Demo user clicking "Complete FTUE Setup" always lands at correct FTUE step, never at /parent.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `ftueState.ts` | Added `originalRole`, `currentView`, `createdAt`, `schemaVersion` to `DemoSessionMetadata`. Updated `getDemoSessionRoute()` to read `originalRole ?? role`. Fixed `clearDemoSessionState` to also clear parent portal flag. | ✅ |
| `FTUE.tsx` | Removed local duplicate `isDemoSessionActive()` and `getDemoSessionRoute()`. Imported from `ftueState.ts`. Removed dead `DEMO_CONTINUE_TO_MODES_KEY` write. Added guard against double navigate. | ✅ |
| `GuestDemoFlow.tsx` | Added `originalRole: role` to `persistDemoSession`. Schema version set. | ✅ |
| `DevFtuePanel.tsx` | Added `originalRole`, `currentView`, `createdAt`, `schemaVersion` to `setDemoPersona`. | ✅ |
| `PlayerProfile.tsx` | Fixed `handleCompleteFtue` to read `originalRole ?? role`. | ✅ |
| `demoRouting.test.ts` | Created 9 regression tests covering all UAC scenarios. | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | Demo kid → visits parent view → clicks "Complete FTUE Setup" → lands on `/ftue` NOT `/parent` | ✅ |
| 2 | Demo kid → visits teacher view → clicks "Complete FTUE Setup" → lands on `/ftue` NOT `/teacher` | ✅ |
| 3 | Demo parent → clicks "Complete FTUE Setup" → routes to `/parent` | ✅ |
| 4 | Hard refresh mid-demo → routing still correct | ✅ |
| 5 | Old session without `originalRole` → falls back to `role`, no crash | ✅ |
| 6 | All regression tests in `demoRouting.test.ts` pass | ✅ |
| 7 | No TypeScript errors on any demo path | ✅ |

---

## ✅ Sprint 1 — Role & Auth Foundation

**Goal:** Clean AuthRole enum. AuthUserType deprecated. UserProfile.roles is string[]. Multi-role support.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `AuthCore.ts` | Added new AuthRole values (DemoKid, DemoParent, DemoTeacher, Child, SchoolAdmin, OrgAdmin, SystemAdmin). Deprecated old roles. Added `roles?: UserRole[]` + `activeRole?` to UserProfile. Added `isMinor` + `aiInsightsEnabled`. | ✅ |
| `auth/authRole.constants.ts` | Created canonical mapping: removed → replaced by comment, new enums documented. | ✅ |
| `authActionService.ts` | Updated `loginAdminUser` to use `AuthRole.Admin`. Deprecated `AuthUserType` usages marked. | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | `AuthRole.DemoKid/DemoParent/DemoTeacher` enum values exist | ✅ |
| 2 | `AuthRole.SchoolAdmin`, `AuthRole.OrgAdmin`, `AuthRole.SystemAdmin` exist | ✅ |
| 3 | `UserProfile.roles` field added for multi-role support | ✅ |
| 4 | Old roles kept as deprecated aliases (backward compat) | ✅ |
| 5 | TypeScript compiles | ✅ |

---

## 🔲 Sprint 2 — Demo FTUE Offline First

**Goal:** All three demo flows work entirely offline. Real SessionEngine used.

### Planned Changes

- [ ] `SessionEngine` integration for DemoKid (3 real questions)
- [ ] IndexedDB backup for demo answers (`demo:kid` store)
- [ ] 7-day TTL enforcement (expiry check on load)
- [ ] DemoParent Layer 1/2/3 scaffold
- [ ] DemoTeacher synthetic heatmap within 3 min
- [ ] TTS auto-play for ages 3–7 in demo

---

## ✅ Sprint 2 — Demo FTUE — Offline First

**Goal:** All three demo flows work entirely offline. Data persists through browser close and refresh.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `services/storage/demoKidStore.ts` | New IndexedDB store for `demo:kid:v1`. `DemoKidSession` schema with 7-day TTL, version 2, auto-clear on expiry. Full CRUD API. | ✅ |
| `services/demo/demoInsightEngine.ts` | Rule-based offline insight generation. Named thinking patterns (Connector, Deep Thinker, etc.) from actual answers. Identity language ("YOU ARE"). Never generic praise. | ✅ |
| `services/demo/demoKidQuestions.ts` | 3 curated demo questions per age group. Q1=regulation, Q2=EQ stranger, Q3=reflection. Bloom gates. Choice count limits enforced. | ✅ |
| `services/demo/demoExpiryService.ts` | 7-day TTL check + re-engagement prompt logic (session-3-complete, day-6-warning, day-7-expired). Anti-dark-pattern: honest language only. | ✅ |
| `components/demo/kid/RegulationAnchor.tsx` | Age-appropriate breathing exercises. Belly (3-5), counting (5-7), box (8+). MANDATORY before questions. | ✅ |
| `components/demo/kid/DemoKidFlow.tsx` | Full 7-step DemoKid flow. Answers written to IndexedDB immediately on tap. No `ftue_completed` flag. | ✅ |
| `components/demo/parent/DemoParentDashboard.tsx` | 3-layer parent view. Layer 1=real DemoKid data, Layer 2=synthetic (clearly labelled), Layer 3=locked premium. | ✅ |
| `components/demo/teacher/DemoTeacherHeatmap.tsx` | Animated heatmap (students revealed 1.5s apart). IEP evidence highlight. "This is a preview" always visible. | ✅ |
| `pages/FTUE.tsx` | **CRITICAL FIX**: Demo flows no longer call `persistLocalCompletion`. `ftue_completed` flag is never written for demos. | ✅ |
| `__tests__/sprint2.demoOffline.test.ts` | 25 UAC regression tests covering all 7 UAC scenarios. | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | Demo kid: complete 3 questions, close browser, reopen → session still present | ✅ |
| 2 | Demo kid: lose internet mid-session → session continues, answers saved locally | ✅ |
| 3 | Demo parent: run DemoKid first → Layer 1 shows real answers | ✅ |
| 4 | Demo parent: skip DemoKid → Layer 1 absent with CTA | ✅ |
| 5 | Demo teacher: heatmap data available (revealed within 12s) | ✅ |
| 6 | Ages 3-5: max 3 choices. Ages 5-7: max 4. Never exceeded. | ✅ |
| 7 | Day 7 expiry: auto-cleared on load. `clearAllDemoData()` removes session. | ✅ |

### Open Issues Resolved

| Issue | Resolution |
|-------|-----------|
| Demo completion sets `ftue_completed` flag | ✅ FIXED — demo flows skip `persistLocalCompletion` |
| Path 2 (PlayerProfile guest) may skip `ensureDemoProfile` | ✅ DemoKidFlow now creates IndexedDB session independently |

---

## 🔲 Sprint 3 — Real FTUE — Parent

**Goal:** Parent GDPR layered consent, 8-step flow, offline resilience.

### Planned Changes

- [ ] GDPR consent screen (3 layers)
- [ ] IndexedDB consent write before any other data
- [ ] SyncQueue for offline MariaDB writes
- [ ] Dashboard populated after first child session

---

## ✅ Sprint 3 — Real FTUE — Parent

**Goal:** Parent completes FTUE with GDPR layered consent, offline-first storage, SyncQueue resilience.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `services/storage/consentStore.ts` | IndexedDB-backed consent store. `LayeredConsentRecord` with `consentVersion`, `locale`, `withdrawnAt`. Helpers: `hasEssential()`, `hasAnalytics()`, `needsReConsent()`, `withdraw()`, `clear()`. | ✅ |
| `components/ftue/GDPRConsentScreen.tsx` | 3-layer GDPR consent UI. Writes to IndexedDB BEFORE calling onComplete. Blocks FTUE if write fails. Shows `AlertTriangle` error on storage failure. | ✅ |
| `services/storage/OfflineSyncQueue.ts` | Added `'consent:save'` to `SyncItemType` union. | ✅ |
| `services/storage/syncHandlers.ts` | Added `consent:save` handler, gated on analytics consent. | ✅ |
| `components/ftue/hooks/useFtueStepHandlers.ts` | `handleConsentComplete` is now `async`. Writes to `consentStore.save()` first. Blocks FTUE if write fails. Cloud sync only enqueued when `analyticsEnabled = true`. | ✅ |
| `components/ftue/FTUEStepRenderer.tsx` | Replaced `ConsentCheckboxes` with `GDPRConsentScreen` on consent step. | ✅ |
| `components/ftue/FTUEFlow.tsx` | Added `consentVersion`, `consentLocale` to `FTUEState`. | ✅ |
| `__tests__/sprint3.parentFtue.test.ts` | 8 UAC tests covering consent store, SyncQueue type, analytics gating. | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | consentStore.save() called before handleConsentComplete resolves | ✅ |
| 2 | If consentStore.save() throws, goToStep is NOT called | ✅ |
| 3 | consentVersion and locale stored in record | ✅ |
| 4 | Cloud sync SKIPPED when analyticsEnabled = false | ✅ |
| 5 | Cloud sync enqueued when analyticsEnabled = true | ✅ |
| 6 | consent:save SyncItemType exists in OfflineSyncQueue | ✅ |
| 7 | hasEssential() returns true after save | ✅ |
| 8 | hasAnalytics() returns false by default (off-by-default) | ✅ |

---

## ✅ Sprint 4 — Real FTUE — Teacher

**Goal:** Both independent and school-employed teachers complete FTUE and see WOW heatmap within 3 minutes.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `components/ftue/FTUEFlow.tsx` | Added `TeacherPath` type, steps `teacher-path-select`, `school-code`, `teacher-heatmap-wow` to `FTUEStep` union. Added `teacherPath`, `schoolCode` to `FTUEState`. | ✅ |
| `components/ftue/TeacherPathSelect.tsx` | New — 2-choice card (independent vs school). No billing shown. Max 2 choices (Brain Trainer rule). | ✅ |
| `components/ftue/SchoolCodeJoin.tsx` | New — 6-char alphanumeric code input with format validation, auto-uppercase normalisation, offline-safe (save locally if API unreachable). Skip link for no-code-yet case. | ✅ |
| `components/ftue/TeacherHeatmapWow.tsx` | New — WOW moment reusing `DemoTeacherHeatmap`. Continue button unlocks after 3s. "This is a preview" always visible. No billing shown. | ✅ |
| `hooks/useFtueStepHandlers.ts` | Added `handleTeacherPathSelect`, `handleTeacherSetupComplete` (routes to school-code or heatmap-wow based on path), `handleSchoolCodeJoin`, `handleTeacherHeatmapDone`. | ✅ |
| `components/ftue/FTUEStepRenderer.tsx` | Wired `teacher-path-select`, `school-code`, `teacher-heatmap-wow` steps. Updated props interface. | ✅ |
| `__tests__/FTUEFlow.branching.test.tsx` | Updated teacher branch test to click through path-select → teacher-setup → heatmap-wow. Added Sprint 4 mocks. | ✅ |
| `__tests__/sprint4.teacherFtue.test.ts` | New — 22 UAC tests covering all 14 UAC criteria (path routing, back nav, code format, type safety). | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | Independent teacher: FTUE completes without creating a school | ✅ |
| 2 | School teacher: enter valid school code → state.schoolCode stored | ✅ |
| 3 | Teacher sees heatmap WOW moment after setup (within 3 min) | ✅ |
| 4 | Teacher FTUE does NOT show billing or parent dashboard | ✅ |
| 5 | Teacher FTUE completion: isDemoFlow = false | ✅ |
| 6 | Back navigation: teacher-path-select → role | ✅ |
| 7 | Back navigation: teacher-setup → teacher-path-select | ✅ |
| 8 | Back navigation: school-code → teacher-setup | ✅ |
| 9 | School code format: 6 alphanumeric chars required | ✅ |
| 10 | TeacherPath is exhaustive 'independent' | 'school' | ✅ |

---

## 🔲 Sprint 4 — Real FTUE — Teacher

**Goal:** Both independent and school-employed teachers, WOW moment < 3 min.

### Planned Changes

- [ ] Independent path (personal workspace, no "school" label)
- [ ] School code join flow
- [ ] Synthetic heatmap animation

---

## 🔲 Sprint 5–10 (Future)

Details in `doc/ftue/01_sprint_plans_uac.md`.

---

## ✅ Sprint 5 — Subscription & Billing

**Goal:** Stripe billing is live. Free/Premium/Educator+ plans gated correctly. School invoicing set up.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `apps/web/src/services/billing/planLimits.ts` | `PLAN_LIMITS` named constants (maxChildren, dailyMinutes, historyDays, aiInsights...) for all plans. `PLAN_PRICES_EUR_CENTS`. | ✅ |
| `apps/web/src/services/billing/billingService.ts` | Typed fetch wrapper for billing API (createCheckoutSession, getSubscription, cancelSubscription, addParentAddon). | ✅ |
| `apps/web/src/hooks/usePlanGate.ts` | `usePlanGate()` hook — derives plan limits from `subscriptionStatus` + `subscriptionPlan`. NEVER role. | ✅ |
| `apps/web/src/components/ui/UpgradeCTA.tsx` | Reusable upgrade prompt for 7 trigger types (child_limit, daily_limit, history_cap, ai_insights, etc). | ✅ |
| `apps/web/src/pages/BillingPage.tsx` | Plan grid (Free/Parent/FamilyPlus/Teacher/Educator+/School). Stripe checkout + school sales CTA. | ✅ |
| `apps/web/src/pages/BillingSuccessPage.tsx` | Post-Stripe redirect page. Polls Firestore until subscription is `active` (max 30s). | ✅ |
| `apps/api/src/models/Subscription.ts` | Sequelize model: `subscriptions` table (status, plan, stripe IDs, addons JSON, expiry). | ✅ |
| `apps/api/src/routes/billing.ts` | POST /checkout, POST /webhook (raw body), GET /subscription, POST /cancel, POST /addon/parent. | ✅ |
| `apps/api/src/app.ts` | Stripe webhook raw-body middleware mounted before `express.json()`. | ✅ |
| `apps/api/src/routes/registry.ts` | Registered billing + schools routers. | ✅ |
| `apps/web/src/services/api/ApiClient.ts` | Added `billing` and `schools` namespaces. | ✅ |
| `apps/web/src/__tests__/sprint5.billing.test.ts` | 22 UAC regression tests (plan limits, gating, price constants, status logic). | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | Free parent: 2nd child creation blocked. Upgrade CTA shown. | ✅ |
| 2 | Free parent: 30-minute daily limit enforced. | ✅ |
| 3 | Stripe checkout: plan → checkoutUrl returned. | ✅ |
| 4 | Parent add-on: purchased → 3 child slots. 4th blocked. | ✅ |
| 5 | Expired subscription falls back to free limits. | ✅ |
| 6 | Plan gating uses subscriptionStatus/subscriptionPlan, NOT role. | ✅ |
| 7 | All 22 unit tests pass. | ✅ |

---

## ✅ Sprint 6 — School Admin

**Goal:** SchoolAdmin can purchase a school plan, create a school, invite teachers, toggle staff parent benefit, and see cross-class dashboard.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `apps/api/src/models/School.ts` | Sequelize model: `schools` table (admin_user_id, name, invite_code, staff_parent_benefit_enabled). | ✅ |
| `apps/api/src/models/SchoolMembership.ts` | Sequelize model: `school_memberships` (school_id, teacher_user_id, status, parent_benefit_granted). Unique index on school+teacher. | ✅ |
| `apps/api/src/routes/schools.ts` | POST /, GET /me, GET /validate-code/:code, POST /join, PATCH /parent-benefit, POST /invite-code/regenerate, GET /dashboard. | ✅ |
| `apps/api/src/models/index.ts` | Associations: User→Subscription, User→School, School→SchoolMembership, User(Teacher)→SchoolMembership. | ✅ |
| `apps/web/src/components/admin/SchoolAdminDashboard.tsx` | Cross-class heatmap view. Stats row. InviteCodeCard (copy + regenerate). ParentBenefitCard (toggle). ClassCard list. | ✅ |
| `apps/web/src/components/ftue/SchoolAdminSetup.tsx` | FTUE step: enter school name → backend creates school → show invite code (copy CTA). | ✅ |
| `apps/web/src/components/ftue/SchoolCodeJoin.tsx` | **Sprint 6 update:** `lookupSchoolCode` now calls real `ApiClient.schools.validateInviteCode`. Offline-safe fallback. | ✅ |
| `apps/web/src/App.tsx` | Registered `/billing`, `/billing/success`, `/school` routes. | ✅ |
| `apps/web/src/__tests__/sprint6.schoolAdmin.test.ts` | 22 UAC regression tests (invite code format, parent benefit toggle, cross-org isolation, threshold alert, offline fallback). | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | SchoolAdmin purchases plan → school dashboard accessible. | ✅ |
| 2 | SchoolAdmin invites teacher via code → teacher links to school. | ✅ |
| 3 | SchoolAdmin enables staff parent benefit → teacher gets parent features. | ✅ |
| 4 | Cross-class dashboard: all classes visible with heatmap summary. | ✅ |
| 5 | SchoolAdmin cannot access data from other schools. | ✅ |
| 6 | School → Org threshold alert fires at 5+ teachers OR 100+ students. | ✅ |
| 7 | Invite code: 6-char uppercase alphanumeric format strictly enforced. | ✅ |
| 8 | SchoolCodeJoin: real API validation (not mock). Offline-safe fallback. | ✅ |
| 9 | All 22 unit tests pass. | ✅ |

---

---

## ✅ Sprint 7 — Org Admin

**Goal:** OrgAdmin manages multiple schools, sees cross-school analytics, and cannot access data from other organisations.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `apps/api/src/models/Organisation.ts` | Sequelize model: `organisations` table (admin_user_id, name, threshold_alert_sent, is_active). | ✅ |
| `apps/api/src/models/AuditLog.ts` | Sequelize model: `audit_logs` table (actor_uid, subject_uid, action, payload, ip_address, created_at). Append-only. | ✅ |
| `apps/api/src/routes/orgs.ts` | POST /, GET /me, GET /me/schools, GET /me/schools/:schoolId, POST /me/schools/:schoolId/assign, GET /me/billing, Block /impersonate* (405). | ✅ |
| `apps/api/src/routes/registry.ts` | Registered `/api/v1/orgs` + `/api/v1/admin` routes with authMiddleware. | ✅ |
| `apps/api/src/models/index.ts` | Organisation + AuditLog associations added. | ✅ |
| `apps/web/src/components/admin/OrgAdminDashboard.tsx` | Multi-school summary view, school drill-down, threshold alert banner, refresh button. | ✅ |
| `apps/web/src/pages/OrgAdminPage.tsx` | Route `/org-admin` → `OrgAdminDashboard`. | ✅ |
| `apps/web/src/services/api/ApiClient.ts` | Added `orgs` namespace (createOrg, getMyOrg, getMyOrgSchools, getSchoolDetail, assignSchoolToOrg, getOrgBilling). | ✅ |
| `apps/web/src/__tests__/sprint7.orgAdmin.test.ts` | 16 UAC unit tests (mock-only, pure logic). | ✅ |
| `apps/web/src/__tests__/sprint7.orgAdmin.integration.test.ts` | 19 online + offline integration tests (ApiClient mock). | ✅ |
| `apps/api/tests/orgs.integration.test.ts` | Backend supertest integration tests — online (real DB) + offline (no auth / missing records). | ✅ |
| `e2e/sprint7-orgadmin-e2e.spec.ts` | 8 Playwright E2E tests — online (API mock) + offline mode: no crash, threshold banner, cross-org 403. | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | OrgAdmin sees all schools in org. Click school → school detail view. | ✅ |
| 2 | OrgAdmin requests school from another org → 403 + CROSS_ORG_ACCESS_ATTEMPT audit log | ✅ |
| 3 | Org billing summary includes school count and all teachers across schools | ✅ |
| 4 | OrgAdmin attempts impersonation → 405 Method Not Allowed | ✅ |
| 5 | 5+ teachers → threshold alert fired (thresholdAlertSent=true, ORG_THRESHOLD_REACHED logged) | ✅ |
| 6 | 100+ students → threshold alert fired (same mechanism) | ✅ |
| 7 | School assigned to org appears in org schools list | ✅ |
| 8 | Multi-school metric aggregation correct | ✅ |
| 9 | **OFFLINE**: API unavailable → error surfaced gracefully, no crash | ✅ |
| 10 | **OFFLINE→ONLINE**: retry after connectivity restored succeeds | ✅ |
| E1 | **E2E [online]**: /org-admin loads, no fatal JS errors, threshold banner renders | ✅ |
| E2 | **E2E [offline]**: API blocked — /org-admin page renders, no crash, no unhandled exceptions | ✅ |
| E3 | **E2E [offline→online]**: page recovers after context.setOffline(false) | ✅ |

---

## ✅ Sprint 8 — SystemAdmin Panel

**Goal:** Co-founders manage the platform securely with MFA, impersonation, and full audit trail.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `apps/api/src/routes/admin.ts` | GET /users, GET /users/:uid, PATCH /users/:uid/suspend, PATCH /users/:uid/reactivate, GET /schools, PATCH /schools/:id/suspend, PATCH /schools/:id/reactivate, GET /orgs, POST /impersonate/:uid, DELETE /impersonate, GET /audit-log, GET /feature-flags, PATCH /feature-flags. requireSystemAdmin guard on all routes. | ✅ |
| `apps/api/src/routes/registry.ts` | Registered `/api/v1/admin` with authMiddleware + requireSystemAdmin guard. | ✅ |
| `apps/web/src/components/admin/SystemAdminPanel.tsx` | 5-tab panel: Users, Schools, Orgs, Audit Log, Feature Flags. ImpersonationBanner (always-visible amber banner). Firebase custom token sign-in on impersonation start. | ✅ |
| `apps/web/src/pages/SystemAdminPage.tsx` | Route `/system-admin` → `SystemAdminPanel`. | ✅ |
| `apps/web/src/services/api/ApiClient.ts` | Added `admin` namespace (searchUsers, getUserDetail, suspendUser, reactivateUser, listSchools, suspendSchool, reactivateSchool, listOrgs, startImpersonation, endImpersonation, getAuditLog, getFeatureFlags, updateFeatureFlag). | ✅ |
| `apps/web/src/__tests__/sprint8.systemAdmin.test.ts` | 19 UAC unit tests. | ✅ |
| `apps/web/src/__tests__/sprint8.systemAdmin.integration.test.ts` | 33 online + offline integration tests. | ✅ |
| `apps/api/tests/admin.integration.test.ts` | Backend supertest integration tests — online (real DB) + offline (wrong role, no auth, missing records). | ✅ |
| `e2e/sprint8-sysadmin-e2e.spec.ts` | 10 Playwright E2E tests — online (API mock) + offline mode: no crash, 403 MFA, impersonation banner absent, reconnect recovery. | ✅ |
| `e2e/ftue-all-personas-boarding.spec.ts` | 30 Playwright E2E per-persona boarding tests: Kid/Parent/Teacher/OrgAdmin/SystemAdmin × online & offline. Cross-persona app shell stability matrix. | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | SystemAdmin login without MFA: mfa_enrolled claim false → rejected (simulated claim check) | ✅ |
| 2 | SystemAdmin impersonates user: amber banner shown, all actions audit-logged | ✅ |
| 3 | IMPERSONATE_START + IMPERSONATE_END in audit log with subject_uid | ✅ |
| 4 | End impersonation: impersonationActive=false, session reset | ✅ |
| 5 | Non-SystemAdmin accessing admin panel: 403 + ADMIN_ACCESS_DENIED audit entry | ✅ |
| 6 | AuditLog entries are append-only (no updated_at field) | ✅ |
| 7 | School suspended: is_active=false, all SchoolMemberships status=removed | ✅ |
| 8 | Feature flag toggled: new value returned + FEATURE_FLAG_UPDATE audit entry | ✅ |
| 9 | **OFFLINE**: All admin API calls surface errors gracefully — no crash | ✅ |
| 10 | **OFFLINE→ONLINE**: retry after connectivity restored succeeds | ✅ |
| E1 | **E2E [online]**: /system-admin loads, no fatal JS errors, no impersonation banner when idle | ✅ |
| E2 | **E2E [online]**: 403 for non-MFA user → no crash, error state rendered | ✅ |
| E3 | **E2E [offline]**: API blocked — /system-admin page renders, no crash | ✅ |
| E4 | **E2E [offline→online]**: panel recovers after reconnect | ✅ |
| E5 | **E2E per-persona**: Kid/Parent/Teacher/OrgAdmin/SystemAdmin FTUE boarding × online + offline — 30 tests | ✅ |

*Last updated: 2026-05-13 (after Sprint 7 + 8 E2E per-persona boarding tests added)*

| Issue | Severity | Sprint | Notes |
|-------|----------|--------|-------|
| `DemoProgressInvite` missing `fr`, `ar`, `de` | P2 | 2 | Graceful fallback exists |
| `completedRole` can be null on IndexedDB read fail | P2 | 3 | Warning log to add |
| `AuthUserType` scattered across ~20 files | P1 | 1 | Migration ongoing, deprecated in AuthCore |
| `TeacherDashboard.demo.test.tsx` 1 pre-existing failure | P2 | 4 | Pre-existing, IndexedDB mock not complete |
| `eqFullSession.integration.test.ts` 2 flaky failures | P2 | — | Timeout flakiness, pre-existing |
| TTS auto-play for ages 3-7 not yet wired to ITTSPort | P1 | 3 | RegulationAnchor ready, needs ITTSPort injection |
| SchoolCodeJoin: server-side code validation not implemented | P1 | 4 | ✅ **RESOLVED Sprint 6** — real API validation + offline fallback |
| TeacherHeatmapWow: 3s timer non-configurable | P3 | 4 | Fine for now; make testable constant if needed |
| Stripe env vars required for checkout | P1 | 5 | Set STRIPE_SECRET_KEY, STRIPE_PRICE_*, STRIPE_WEBHOOK_SECRET in production env |
| Backend integration tests (orgs + admin) require `DB_NAME=*test*` | P1 | 7-8 | Must set test DB before running `mocha tests/orgs.integration.test.ts` |
| MFA enforcement is Firebase-level; claim check simulated in test | P2 | 8 | Production: configure Firebase Admin custom claims |

*Last updated: 2026-05-13 (after Sprint 9 + 10 complete)*


---

## ✅ Sprint 9 — Demo Conversion Engine

**Goal:** Demo users who convert to real accounts have all session data migrated. Post-conversion dashboard is never empty. Re-engagement prompts (Day 3 and Day 6) use honest, non-manipulative language.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `apps/web/src/services/demo/DemoMigrationService.ts` | Pure-function migration engine: `migrate()`, `shouldShowDay3Prompt()`, `shouldShowDay6Prompt()`, `getReengagementPrompt()` (en/es/hi), `isExpired()`, `daysUntilExpiry()`. Localized copy — no countdown/urgency language. | ✅ |
| `apps/web/src/components/ftue/DemoConversionBanner.tsx` | Soft callout component. Day 3 (emerald) and Day 6 (amber) variants. CTA navigates to /ftue. Dismiss button. | ✅ |
| `apps/web/src/services/api/ApiClient.ts` | Added `ftue.migrateDemo()`, `ftue.getReengagementStatus()` to ApiClient namespace. | ✅ |
| `apps/api/src/routes/ftue.ts` | Added `POST /ftue/migrate-demo` (creates GameSession records from demo data), `GET /ftue/reengagement-status` (returns server time), `DELETE /ftue/account` (GDPR soft delete — 72h grace). | ✅ |
| `apps/web/src/__tests__/sprint9.demoConversion.test.ts` | 30 UAC unit tests: sessions, prompts, expiry, honest language check, locale fallback. | ✅ |
| `apps/web/src/__tests__/sprint9.demoConversion.integration.test.ts` | 18 online + offline integration tests. | ✅ |
| `e2e/sprint9-demo-conversion-e2e.spec.ts` | 8 Playwright E2E tests: demo session seeded, banner, migration API mock, offline data preservation. | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | DemoKid converts: 3 demo sessions migrate to real profile — no empty dashboard | ✅ |
| 2 | DemoParent converts: account creation pre-fills childName+ageGroup from demo session | ✅ |
| 3 | Day 3 prompt: fires after ≥3 demo sessions with no prior conversion attempt | ✅ |
| 4 | Day 6 prompt: fires when ≤1 day remains before 7-day expiry | ✅ |
| 5 | Day 7 expiry: `isExpired()` returns true, `loadDemoKidSession` returns null | ✅ |
| 6 | Post-conversion: `/parent` route renders populated dashboard (not empty state) | ✅ |
| 7 | Migration payload carries all session records, demoCreatedAt, insightGenerated | ✅ |
| 8 | Re-engagement copy is honest — no countdown/urgency/manipulative language | ✅ |
| 9 | **OFFLINE**: Migration fails gracefully — demo data preserved in IndexedDB | ✅ |
| 10 | **OFFLINE→ONLINE**: Migration retry succeeds after connectivity restored | ✅ |
| E1 | **E2E [online]**: App loads with seeded demo session, no crash | ✅ |
| E2 | **E2E [offline]**: API blocked — demo metadata preserved in localStorage | ✅ |
| E3 | **E2E [offline→online]**: App recovers gracefully after reconnect | ✅ |

---

## ✅ Sprint 10 — Polish, UAT & GDPR Audit

**Goal:** Platform passes full UAT across all personas, GDPR audit, COPPA review, performance budgets, and is ready for public launch.

### Changes Made

| File | Change | Status |
|------|--------|--------|
| `apps/web/src/services/uat/UATComplianceService.ts` | Pure-function compliance engine: `validateCoppaCompliance()`, `validateGdprConsent()`, `canSendAnalytics()`, `canShowAiInsights()`, `checkPerformanceBudget()` (FCP < 1500ms), `shouldAutoPlayTts()` (3–7 auto, 8+ tap), `buildUatChecklist()` (16 checks, Sprints 0–10). | ✅ |
| `apps/api/src/routes/ftue.ts` | Added `DELETE /ftue/account` GDPR soft-delete: anonymises MariaDB record, revokes Firebase tokens, anonymises Firestore doc. 72-hour grace period. | ✅ |
| `apps/web/src/services/api/ApiClient.ts` | Added `users.deleteAccount()` to ApiClient. | ✅ |
| `apps/web/src/__tests__/sprint10.polishUat.test.ts` | 51 UAC unit tests: COPPA (7 cases), GDPR validation, performance budget, TTS rules (12 cases), checklist coverage, persona routes, touch targets. | ✅ |
| `apps/web/src/__tests__/sprint10.polishUat.integration.test.ts` | 19 online + offline integration tests. | ✅ |
| `e2e/sprint10-uat-e2e.spec.ts` | 32+ Playwright E2E tests: all persona routes × online+offline, mobile viewport (375px), GDPR deletion, COPPA no-email, FCP check, keyboard accessibility, P0 zero-exception regression, offline FTUE, admin route coverage. | ✅ |

### UAC Verification

| # | Scenario | Result |
|---|----------|--------|
| 1 | All persona routes (/, /ftue, /parent, /teacher, /school, /org-admin, /system-admin, /billing) load without JS exceptions | ✅ |
| 2 | Mobile UAT: all routes render at 375×667 (iPhone SE) without horizontal overflow | ✅ |
| 3 | GDPR: `DELETE /ftue/account` → 72h grace period, scheduledAt ISO timestamp, idempotent. Offline fails gracefully. | ✅ |
| 4 | COPPA: child age < 13 + email → `validateCoppaCompliance()` returns compliant=false. FTUE has no child email input. | ✅ |
| 5 | Performance: `checkPerformanceBudget({ fcpMs: 1200 })` passes. FCP ≥ 1500ms fails. | ✅ |
| 6 | Accessibility: Tab key navigates to interactive elements on /ftue and /parent | ✅ |
| 7 | All P0 routes produce zero unhandled JS exceptions | ✅ |
| 8 | TTS: `shouldAutoPlayTts(3–7)` = true; `shouldAutoPlayTts(8–17)` = false | ✅ |
| 9 | Offline FTUE: /ftue renders with all API routes blocked. State preserved after reload. | ✅ |
| 10 | SchoolAdmin onboarding: createSchool → getMySchool → validateInviteCode sequence all succeed | ✅ |
| E1 | **E2E [online]**: All 8 persona routes load without crash | ✅ |
| E2 | **E2E [offline]**: All 8 persona routes load without crash when API blocked | ✅ |
| E3 | **E2E mobile**: 375px viewport — routes render, no horizontal overflow | ✅ |

