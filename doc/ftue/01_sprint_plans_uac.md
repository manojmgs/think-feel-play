# Sprint Plans — All Sprints with User Acceptance Criteria
**Status:** ✅ ALL SPRINTS COMPLETE (0–10) | **As of:** 2026-05-13

---

## Sprint Overview

| Sprint | Name | Weeks | Key Deliverable |
|---|---|---|---|
| 0 | P0 Bug Fix | Wk 1 | Demo no longer redirects to /parent |
| 1 | Role & Auth Foundation | Wk 2–3 | Clean role system, no dead code |
| 2 | Demo FTUE — Offline First | Wk 4–5 | Full offline demo, localStorage schema |
| 3 | Real FTUE — Parent | Wk 6–7 | Parent onboards, child profile created |
| 4 | Real FTUE — Teacher | Wk 8–9 | Independent + school teacher onboard |
| 5 | Subscription & Billing | Wk 10–11 | Free/Premium/Educator+ billing live |
| 6 | School Admin | Wk 12–13 | School buys plan, invites teachers |
| 7 | Org Admin | Wk 14–15 | Org manages multiple schools |
| 8 | SystemAdmin Panel | Wk 16–17 | Co-founders can manage platform |
| 9 | Demo Conversion Engine | Wk 18–19 | Demo data migrates to real account |
| 10 | Polish & UAT | Wk 20–21 | Platform ready for public launch |

> **Rule:** Sprint 0 is the prerequisite for everything. No other sprint starts until the P0 routing bug is fixed and regression-tested. Each sprint requires its own PR with UAC sign-off before merge.

---

## Sprint 0 — P0 Bug Fix

**Sprint Goal:** A demo user who explores any view (parent or teacher) and clicks "Complete FTUE Setup" always lands at the correct FTUE step — never at /parent.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a demo kid user, clicking "Complete FTUE Setup" after visiting parent demo view should return me to the FTUE flow. | `originalRole` written at demo creation. `handleParentAccess` writes `currentView` not `role`. `getDemoSessionRoute` reads `originalRole ?? role`. | Regression tests pass. 5 smoke scenarios pass. PR reviewed and merged. |
| As a developer, patching `getDemoSessionRoute` in one place fixes it everywhere. | Duplicate local functions deleted from `FTUE.tsx`. Both imported from `ftueState.ts`. | Zero duplicate implementations. Import verified in code review. |

### ✅ User Acceptance Criteria

1. Demo kid visits parent view → clicks Complete FTUE Setup → lands on `/ftue` (NOT `/parent`)
2. Demo kid visits teacher view → clicks Complete FTUE Setup → lands on `/ftue` (NOT `/teacher`)
3. Demo parent user → clicks Complete FTUE Setup → correctly routes to `/parent`
4. Hard refresh mid-demo → routing still correct after refresh
5. Old session without `originalRole` field → falls back to `role` field, no crash
6. All 9 regression tests in `demoRouting.test.ts` pass
7. No TypeScript errors. No console errors on any demo path.

---

## Sprint 1 — Role & Auth Foundation

**Sprint Goal:** Codebase uses new `AuthRole` enum. `AuthUserType` is removed. `UserProfile` uses role array. All existing functionality works.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a developer, I need a clean `AuthRole` enum with no dead roles, no duplicates, and clear JSDoc. | New enum matches `02_role_system.md §TypeScript`. `AuthUserType` deleted. `subscriptionStatus` is the only plan gate. | TypeScript compiles. No `any` types. All existing tests pass. |
| As a teacher who is also a parent, I hold both roles on one account and can switch dashboards. | `UserProfile.roles` is `string[]` not `string`. Mode switcher renders. Each mode shows correct dashboard. | Multi-role test passes. FTUE detects both roles. Correct dashboard shown per mode. |
| As a SystemAdmin, my account requires MFA and every action is audit-logged. | MFA enforced at Firebase level for SystemAdmin. `AuditLog` record written on every SystemAdmin API call. | MFA test passes. AuditLog table in MariaDB. Actions logged with `userId + timestamp + action`. |

### ✅ User Acceptance Criteria

1. Create a Parent account → `roles` is `['parent']`
2. Create a Teacher account → `roles` is `['teacher']`
3. Create Teacher+Parent account → mode switcher visible. Parent dashboard in parent mode. Teacher dashboard in teacher mode.
4. SystemAdmin login without MFA → blocked
5. SystemAdmin login with MFA → permitted. Action appears in AuditLog.
6. All existing FTUE tests pass after enum refactor
7. No `AuthUserType` references remaining in codebase

---

## Sprint 2 — Demo FTUE — Offline First

**Sprint Goal:** All three demo flows work entirely offline. Data persists through browser close and refresh. Real `SessionEngine` is used — no engine bypass.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a demo kid, I play 3 real questions without an account and my session survives a browser refresh. | `SessionEngine.startSession()` called. Q1 = mindfulness. Q2 = stranger proximity. All answers written to `demo:kid` localStorage immediately on selection. | localStorage schema matches `DemoProfile` interface. Refresh test passes. Session data present after reload. |
| As a demo parent, I see both real DemoKid answers (if run) and synthetic 2-week scaffold. | Layer 1 shows real DemoKid session data. Layer 2 shows synthetic data clearly labelled. Layer 3 shows locked premium features blurred. | All 3 layers render. Synthetic data clearly labelled. No synthetic data presented as real. |
| As a demo teacher, I see a simulated class heatmap within 3 minutes of demo start. | Synthetic student data renders in class view. Heatmap animates as if students are responding. IEP highlight is visible. "This is a preview" label shown. | Heatmap renders. Time-to-heatmap measured: must be under 3 minutes on mid-range Android. |

### ✅ User Acceptance Criteria

1. Demo kid: complete 3 questions, close browser, reopen → session data still present
2. Demo kid: lose internet mid-session → session continues, answers saved locally
3. Demo parent: run DemoKid first, then view DemoParent → Layer 1 shows real answers
4. Demo parent: skip DemoKid, view DemoParent → Layer 2 synthetic shown, Layer 1 absent with CTA
5. Demo teacher: class heatmap visible within 3 minutes of demo start
6. TTS auto-plays for ages 3–7 in demo. No TTS without tap for ages 8+.
7. All demo data clears correctly on 7-day expiry

---

## Sprint 3 — Real FTUE — Parent

**Sprint Goal:** A parent completes the full FTUE including GDPR layered consent, child profile setup, and their child's first real session — entirely offline if needed.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a European parent, I see GDPR consent before any data is collected and can choose which tiers to accept. | Consent has 3 layers: essential (required), analytics (toggle off), AI insights (toggle off). Consent written to IndexedDB **before any other data**. `consentVersion` and `locale` recorded. | FTUE blocks if essential consent not given. Analytics and AI off by default. Consent stored in IndexedDB before step 3 proceeds. |
| As a parent, if I lose internet during FTUE my progress is not lost. | All FTUE writes go to localStorage + IndexedDB first. SyncQueue holds MariaDB writes. Reconnect triggers flush. | Offline FTUE test: complete all steps with network disabled. Reconnect. Data in MariaDB within 30 seconds. |
| As a parent, after FTUE I see a dashboard with my child's first real thinking data — not an empty screen. | Child first session runs before parent routed to dashboard. Dashboard shows at minimum one thinking profile card. | Dashboard is not empty on first load. At least 1 session record visible. No "no data yet" empty state shown. |

### ✅ User Acceptance Criteria

1. Parent completes FTUE on mobile with poor connectivity → data appears on desktop when connected
2. EU parent: analytics consent declined → no analytics events sent to backend
3. EU parent: AI consent declined → AI insights section hidden in dashboard
4. Parent completes FTUE → child plays first session → parent dashboard shows real data within 60 seconds
5. Parent closes browser after step 4 → reopens → FTUE resumes from step 5
6. Child profile created without child email (COPPA compliant)
7. FTUE cannot complete if consent IndexedDB write fails — toast shown, user remains on FTUE

---

## Sprint 4 — Real FTUE — Teacher

**Sprint Goal:** Both independent and school-employed teachers complete FTUE and see their first wow moment (class heatmap) within 3 minutes.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As an independent teacher with no school, I create a personal workspace without being forced to "create a school." | FTUE asks "setting up for a school or independently?" Independent path auto-creates workspace labelled "Your workspace." No mention of "school." | Independent teacher FTUE completes without school creation form. Workspace created in backend. Teacher is both owner and member. |
| As a school teacher, I join an existing school using a code from my SchoolAdmin. | School code input shown. Valid code links teacher to school. Invalid code shows clear error. No hard reload. | School code flow tested: valid → teacher added to school. Invalid → error message. |
| As a teacher, I see a live class heatmap within 3 minutes of starting FTUE. | Synthetic class (6–8 students) shown. Heatmap animates. IEP evidence highlight visible. | Time-to-heatmap measured: under 3 minutes from FTUE start on mid-range Android. |

### ✅ User Acceptance Criteria

1. Independent teacher: complete FTUE in under 5 minutes without creating a school
2. School teacher: enter valid school code → linked to school → sees school dashboard
3. Teacher sees live-animating class heatmap during FTUE within 3 minutes
4. Teacher FTUE does not show billing or parent dashboard at any point
5. Teacher with children: parent add-on upsell shown ONLY after switching to parent mode, not during teacher FTUE
6. No student email collected for students under 13

---

## Sprint 5 — Subscription & Billing

**Sprint Goal:** Stripe billing is live. Free, Premium, and Educator+ plans are gated correctly. School invoicing is set up.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a parent on the free tier, I am limited to 1 child, 30 min/day, and 7-day history. | Feature gates check `subscriptionStatus` not role. Free tier limits enforced at session start and dashboard render. | Free tier: create 2nd child → blocked with upgrade prompt. Play >30 min → session paused with upgrade prompt. |
| As an independent teacher, I subscribe to the €60/year Premium Teacher plan via Stripe. | Stripe checkout flow works. Subscription created. `subscriptionStatus` updates to `active`. Teacher Premium features unlock. | Stripe test mode checkout completes. Webhook fires. `subscriptionStatus` updated in MariaDB within 5 seconds. Features unlock without page reload. |
| As a teacher subscriber, I add the parent add-on for €10/year and get 3 child profile slots. | Parent add-on available in billing settings. +€10 Stripe line item. 3 child profile slots unlock. | Add-on purchase tested. Child limit confirmed at 3. 4th child creation blocked with message. |

### ✅ User Acceptance Criteria

1. Free parent: 2nd child creation blocked. Upgrade CTA shown.
2. Free parent: 30-minute daily limit reached → session paused. Upgrade CTA shown.
3. Premium Teacher Stripe checkout: card entered → subscription active → Teacher Premium features visible immediately
4. Parent add-on: purchased → 3 child slots available → 4th blocked
5. Subscription expired: features gate correctly. Renewal CTA shown.
6. GDPR: cancellation removes data per policy. Confirmed by data deletion test.
7. School invoice: created correctly. SchoolAdmin can view invoice history.

---

## Sprint 6 — School Admin

**Sprint Goal:** A SchoolAdmin can purchase a school plan, invite teachers, optionally enable the staff parent benefit, and see a cross-class dashboard.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a SchoolAdmin, I purchase a school plan and set up my school in under 15 minutes. | School plan purchase flow exists. Invoice request sent. School created in backend. SchoolAdmin FTUE completes. | SchoolAdmin FTUE test: school created, plan active, at least 1 teacher invited within 15 minutes. |
| As a SchoolAdmin, I optionally enable parent access for my staff as a benefit. | Staff parent benefit toggle in school settings. Enabling adds +€10/teacher/year line item. Each teacher gets parent feature unlock. | Toggle tested: on → teacher sees parent features. Off → does not. Invoice line item confirmed. |
| As a SchoolAdmin, I see a dashboard showing all classes and their cognitive skill heatmaps. | Cross-class dashboard renders. Each class shown as card with heatmap preview. Click drills into class detail. | Dashboard renders with test data. Real data visible after first real class session. |

### ✅ User Acceptance Criteria

1. SchoolAdmin purchases plan → invoice sent → school dashboard accessible within 1 hour
2. SchoolAdmin invites teacher via code → teacher FTUE links them to school
3. SchoolAdmin enables staff parent benefit → teacher gets parent features within 5 minutes
4. SchoolAdmin cross-class dashboard: all classes visible, heatmaps loading
5. SchoolAdmin cannot access data from other schools
6. School → Org threshold alert fires (internal) when 5+ teachers OR 100+ students reached

---

## Sprint 7 — Org Admin

**Sprint Goal:** An OrgAdmin manages multiple schools, sees cross-school analytics, and cannot access data from other organisations.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As an OrgAdmin, I see all schools in my organisation from one dashboard. | Org dashboard lists all schools with summary (active students, sessions this month, skill coverage). | Dashboard renders with 2+ schools. Each school card shows metrics. Drill-down to school detail works. |
| As an OrgAdmin, I cannot see data from other organisations. | All API queries scoped by `orgId`. Cross-org access returns 403. | Security test: OrgAdmin A queries School from Org B → 403 response. Attempt logged in AuditLog. |

### ✅ User Acceptance Criteria

1. OrgAdmin sees all schools in org. Click school → SchoolAdmin view for that school.
2. OrgAdmin cannot access another org's data (403 confirmed in test)
3. OrgAdmin billing: invoice covers all schools in org
4. OrgAdmin cannot impersonate users (403 on impersonation endpoint)
5. Org threshold trigger: 5+ teachers detected → internal sales alert fired

---

## Sprint 8 — SystemAdmin Panel

**Sprint Goal:** Co-founders and trusted team manage the full platform securely, including user impersonation with full audit trail.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a SystemAdmin, I view and manage any user, school, or organisation. | Internal admin panel lists all orgs, schools, and users. Search by email/name/orgId. Edit and suspend actions available. | Admin panel accessible only to SystemAdmin. All actions logged. Non-SystemAdmin receives 403. |
| As a SystemAdmin, I impersonate any user to investigate a support issue. | Impersonation creates separate session. Impersonation banner always visible. Every impersonated action logged with `impersonatorId`. | Impersonation tested: SystemAdmin A impersonates User B → banner shown → actions logged → end impersonation returns to SystemAdmin session. |
| As a SystemAdmin, I require MFA on every login. | Firebase MFA enforced for SystemAdmin role. No MFA = login rejected. | MFA test: valid password + no MFA → rejected. Valid password + MFA → login succeeds. |

### ✅ User Acceptance Criteria

1. SystemAdmin login without MFA: blocked
2. SystemAdmin impersonates user: banner shown, actions logged, end impersonation works
3. SystemAdmin suspends school: school users lose access immediately
4. Non-SystemAdmin accessing admin panel: 403 returned
5. AuditLog entries visible for all SystemAdmin actions with timestamp and userId
6. SystemAdmin can manage platform content (question bank, feature flags)

---

## Sprint 9 — Demo Conversion Engine

**Sprint Goal:** Demo users who convert to real accounts have all session data migrated. Post-conversion dashboard is never empty.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a demo kid who creates a real account, all my demo session answers migrate to my real child profile. | `DemoMigrationService.migrate()` carries all `demo:kid` sessions to real `childProfileId`. SyncQueue enqueues migration. Dashboard shows demo data immediately. | Migration test: DemoKid completes 3 questions → creates account → dashboard shows those 3 sessions. No data lost. |
| As a demo user who has not converted after 6 days, I receive a personalised re-engagement prompt. | Day 6 prompt fires if `demo:kid` localStorage exists and `expiresAt` is within 24 hours. Language is honest, not manipulative. | Day 6 prompt test: set time to T+6 days → prompt appears. No countdown timer. Honest language confirmed. |

### ✅ User Acceptance Criteria

1. DemoKid converts: all 3 session answers appear in real dashboard. No empty state.
2. DemoParent converts: synthetic scaffold replaced by real profile setup. Account creation pre-fills from demo data.
3. Day 3 prompt: appears after session 3 in demo
4. Day 6 prompt: appears when 1 day remains before expiry
5. Day 7 expiry: data cleared after 7 days if not converted
6. Post-conversion: `navigate('/parent')` shows populated dashboard, not empty state

---

## Sprint 10 — Polish, UAT & GDPR Audit

**Sprint Goal:** Platform passes full UAT across all personas, GDPR audit, COPPA review, performance benchmarks, and is ready for public launch.

### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a QA engineer, every FTUE flow passes UAT for all 3 personas on mobile and desktop. | All UAC from Sprints 0–9 re-verified. No P0 or P1 bugs open. All smoke tests pass on Chrome, Safari, Firefox, mid-range Android. | UAT sign-off document completed and signed by PO. |
| As a GDPR officer, the platform demonstrates data minimisation, consent management, and right-to-deletion. | GDPR audit checklist completed. Data deletion request processed within 72 hours. Consent records verified. | GDPR checklist signed off. DPA template available for schools. |

### ✅ User Acceptance Criteria

1. Full FTUE flows tested on all personas: DemoKid, DemoParent, DemoTeacher, Parent, Teacher, SchoolAdmin
2. Mobile UAT: all flows work on iPhone SE and mid-range Android
3. GDPR: data deletion request processed within 72 hours
4. COPPA: no child email collected under 13 in any flow
5. Performance: FTUE first contentful paint < 1.5s on 4G
6. Accessibility: all interactive elements keyboard-navigable. `axe-core` passes.
7. All P0 and P1 bugs from audit documents are resolved and regression-tested
8. TTS: auto-plays correctly for ages 3–7 on all FTUE and demo screens
9. Offline: FTUE completes with no network. Data syncs on reconnect.
10. School plan: SchoolAdmin onboards, invites teacher, teacher plays session, cross-class heatmap shows data
