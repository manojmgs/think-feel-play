# 🔄 Firebase + MariaDB → Supabase Migration Work Tracker
**Thinking OS — PequeMente**
**Started:** May 2026 | **Target completion:** Post-Sprint M5
**Goal:** Firebase fully removed. MariaDB fully removed. Supabase EU Frankfurt is the single persistence layer. Then run cleanup.

---

## 📊 Current State Audit (as of May 16, 2026 — prod build ✅)

### ✅ Done — Sprints M0, M1, M2 DELIVERED
- `@supabase/supabase-js` v2 + `@supabase/ssr` in root `package.json`
- **M0-I4** `.env.production` fixed — `NEXT_PUBLIC_` → `VITE_` prefix ✅
- **M0-C1** `apps/web/src/lib/supabase.ts` — browser client (anon key + RLS) ✅
- **M0-C2** `apps/api/src/lib/supabaseAdmin.ts` — server admin client (service_role) ✅
- **M0-A1** `SupabaseAuthService.ts` — signIn/signUp/Google/Phone/OTP, JWT helper ✅
- **M0-A2** `authSessionLifecycleService.ts` — Firebase removed, Supabase session listener ✅
- **M0-A3/A4/A5/A6** `authActionService.ts`, `AuthCore.ts`, `useAuthSessionLifecycle`, `useAuthActions` — Firebase types removed ✅
  - `useAuthSessionLifecycle.ts` — **fully rewritten** May 16 2026; uses `supabase.auth.onAuthStateChange`, returns `supabaseUser + session` instead of `firebaseUser` ✅
  - `useAuthActions.ts` / `useAuthIdentityActions.ts` / `useAuthMembershipActions.ts` — `setFirebaseUser` fully removed; `setSupabaseUser` wired through ✅
  - `AuthContextImplementation.tsx` — `firebaseUser` removed from provider value; `supabaseUser + session` exposed ✅
  - `CloudSyncContext.tsx` — all `firebaseUser?.uid` replaced with `user.id` (from `UserProfile`) ✅
  - `UserMenu.tsx`, `WelcomeScreen.tsx`, `useCloudSync.ts`, `useParentPinSync.ts` — `firebaseUser` removed ✅
  - `cloudSyncService.ts` — dead Firestore duplicate body removed ✅
  - `subscriptionPaymentService.ts` — `loadSubscriptionStatus` alias exported (Supabase TODO) ✅
- **M0-A** `SupabaseProfileService.ts` — resolveSupabaseProfile, saveUserProfileRow, trackLoginCount ✅
- **M0-B1** `supabaseAuthMiddleware.ts` — Supabase JWT verify replaces Firebase token verify ✅
- **M0-B2/B3** `firebase-admin.ts` replaced with migration shim; `authMiddleware.ts` re-exports Supabase version ✅
- **M0-P1** `config/database.ts` — Supabase replaces MariaDB/Sequelize connection pool ✅
- **M0-P2** `models/User.ts` — Supabase `user_profiles` query helper ✅
- **M0-P3** `models/Organisation.ts` — Supabase query helper ✅
- **M0-P4** `models/School.ts` — Supabase query helper ✅
- **M0-P6** `models/AuditLog.ts` — Supabase append-only helper ✅
- **M0-P7** `models/index.ts` — Sequelize registry removed, Supabase re-exports ✅
- **M0-S1** `cloudSyncService.ts` — Firestore removed, Supabase user_profiles ✅ (dead code purged May 16)
- **M0-S2** `AnalyticsService.ts` — Firestore removed, Supabase audit_logs ✅
- **M0-S4** `syncQueue.ts` — offline write queue with GDPR consent gate ✅
- **M0-S5** `TeacherService.ts` — Firestore removed, Supabase class_memberships ✅ (`removeStudent` classId made optional May 16)
- **M0-T1/T2/T3/T4** test files created ✅
- **M0** `app.ts` + `server.ts` — Supabase health check replaces MariaDB ✅
- **M0** `bootstrap.ts` — null stubs for DI container during migration ✅
- **M0** `apps/api/package.json` — firebase-admin/mariadb/sequelize removed, @supabase/supabase-js added ✅
- **M1-P1** `models/Profile.ts` (child_profiles) ✅
- **M1-P2/P3** `models/GameSession.ts` (session_answers, merged QuestionHistory) ✅
- **M1-P4** `models/BandProgress.ts` (age_band_history + mastery_records) ✅
- **M1-S1** `sessionAnswerService.ts` — offline-first answer writer with GDPR gate ✅
- **M1-S2** `masteryUpdateService.ts` — server-side mastery updates ✅
- **M1-S3** `ageBandService.ts` — server-side age band promotion/demotion ✅
- **M1-T** `TeacherService.ts` rewritten against Supabase ✅
- **M1-T1** `sessionAnswerContext.test.ts` — 6 tests, all passing ✅
- **M1-T3** `ageBandPromotion.test.ts` — 11 tests, all passing ✅
- **M2-P1** `models/TeacherStudent.ts` (class_memberships) ✅
- **M2-P2** `models/Assignment.ts` (classes + class_assignments + teacher_questions) ✅
- **M2-S1** `classService.ts` — createClass, joinClass, getClassRoster, consent ✅
- **M2-T1/T2/T3** `classSystem.test.ts` — 9 tests, all passing ✅
- **SQL** `db/migrations/supabase/001_m0_m1_m2_schema.sql` — 13 tables + RLS policies ✅
- **API TypeScript** — 0 errors in `src/` after migration ✅
- **Web TypeScript** — 0 errors after migration ✅
- **Production build (tsc -b + vite build + api tsc)** — **0 errors, SUCCESS May 16 2026** ✅

| Location | What it does | Sprint |
|---|---|---|
| `apps/web/src/config/firebase.ts` | Initializes Firebase app, auth, firestore, analytics | M0 |
| `apps/web/src/contexts/auth/FirebaseAuthService.ts` | All auth ops (signIn, signUp, Google, phone, OTP) | M0 |
| `apps/web/src/contexts/auth/firebaseProfileService.ts` | Reads/writes user profiles to Firestore | M0 |
| `apps/web/src/contexts/auth/authActionService.ts` | Firestore `setDoc` on login | M0 |
| `apps/web/src/contexts/auth/authSessionLifecycleService.ts` | Firestore session writes + onAuthStateChanged | M0 |
| `apps/web/src/contexts/auth/FirestoreSyncService.ts` | Firestore real-time sync service | M0 |
| `apps/web/src/contexts/useAuthSessionLifecycle.ts` | `onAuthStateChanged` Firebase listener | M0 |
| `apps/web/src/contexts/useAuthActions.ts` | Firebase User type | M0 |
| `apps/web/src/contexts/AuthCore.ts` | `User as FirebaseUser` import | M0 |
| `apps/web/src/services/FirebaseLogger.ts` | Logs events to Firestore collection | M0 |
| `apps/web/src/services/AnalyticsService.ts` | `addDoc` to Firestore analytics collection | M0 |
| `apps/web/src/services/TeacherService.ts` | Full CRUD on Firestore teacher collections | M0 |
| `apps/web/src/services/storage/cloudSyncService.ts` | `getDoc`/`setDoc` to Firestore for cloud sync | M0 |
| `apps/web/src/server/middleware/firebaseAuth.ts` | Firebase Admin token verify (orphaned server file) | M0 |
| `apps/api/src/config/firebase-admin.ts` | Firebase Admin SDK init (token verify, FCM push) | M0 |
| `apps/api/src/middleware/authMiddleware.ts` | Calls `verifyIdToken` from Firebase Admin | M0 |
| `apps/api/src/routes/users.ts` | `ActionCodeSettings` from `firebase-admin/auth` | M0 |
| `scripts/seed_pricing.ts` | Seeds Firestore via Firebase SDK | M0 |
| `package.json` root | `firebase: ^12.7.0`, `firebase-admin: ^11.0.0` in deps | Cleanup |
| `apps/api/package.json` | `firebase-admin: ^12.0.0` in deps | Cleanup |

### ❌ Not Started — MariaDB / Sequelize still present
| Location | What it does | Sprint |
|---|---|---|
| `apps/api/src/config/database.ts` | Sequelize + MariaDB connection pool | M0 |
| `apps/api/src/models/User.ts` | Sequelize User model (firebase_uid FK) | M0 |
| `apps/api/src/models/Profile.ts` | Sequelize Profile model | M1 |
| `apps/api/src/models/Organisation.ts` | Sequelize Org model | M0 |
| `apps/api/src/models/School.ts` | Sequelize School model | M0 |
| `apps/api/src/models/SchoolMembership.ts` | Sequelize SchoolMembership | M2 |
| `apps/api/src/models/Assignment.ts` | Sequelize Assignment model | M3 |
| `apps/api/src/models/AssignmentSubmission.ts` | Submission tracking | M3 |
| `apps/api/src/models/GameSession.ts` | Session records (→ session_answers) | M1 |
| `apps/api/src/models/QuestionHistory.ts` | Question history (→ session_answers) | M1 |
| `apps/api/src/models/BandProgress.ts` | Age band history (→ age_band_history) | M1 |
| `apps/api/src/models/AuditLog.ts` | Audit log (→ audit_logs) | M0 |
| `apps/api/src/models/ParentConsent.ts` | Consent storage (→ consent_records) | M5 |
| `apps/api/src/models/Subscription.ts` | Billing/sub status (→ user_profiles) | M0 |
| `apps/api/src/models/Notification.ts` | Push notification records | M4 |
| `apps/api/src/models/CustomQuestion.ts` | Teacher custom Qs (→ teacher_questions) | M3 |
| `apps/api/src/models/CustomQuestionSet.ts` | Custom Q sets | M3 |
| `apps/api/src/models/TeacherStudent.ts` | Teacher↔Student link (→ class_memberships) | M2 |
| `apps/api/src/models/SubSkillCoverage.ts` | Sub-skill coverage records | M1 |
| `apps/api/src/models/TranslationRequest.ts` | Translation requests | M4 |
| `apps/api/src/models/LanguageBee*.ts` (×5) | LanguageBee-specific MariaDB tables | M1 |
| `apps/api/src/models/index.ts` | Sequelize model registry + associations | M0 |
| `apps/api/package.json` | `mariadb`, `mysql2`, `sequelize`, `sequelize-cli` deps | Cleanup |
| `docker-compose.yml` | MariaDB container service | Cleanup |

### ⚠️ Missing — Needs to be Created
| What | Where | Sprint |
|---|---|---|
| Supabase browser client (anon key) | `apps/web/src/lib/supabase.ts` | M0 |
| Supabase server client (service_role) | `apps/api/src/lib/supabaseAdmin.ts` | M0 |
| Supabase auth middleware (for API) | `apps/api/src/middleware/supabaseAuthMiddleware.ts` | M0 |
| SyncQueue implementation | `apps/web/src/services/syncQueue.ts` | M0 |
| Supabase SQL migrations | `db/migrations/supabase/` | M0 |
| `demo_sessions` seeding/migration script | `scripts/migrateDemoToSupabase.ts` | M1 |
| `session_answers` write service | `apps/web/src/services/sessionAnswerService.ts` | M1 |
| Mastery update function (server-side) | `apps/api/src/services/masteryUpdateService.ts` | M1 |
| Age band promotion/demotion service | `apps/api/src/services/ageBandService.ts` | M1 |
| Class join service | `apps/api/src/services/classService.ts` | M2 |
| Consent service (GDPR) | `apps/web/src/services/consentService.ts` | M5 |
| `.env` vars for Supabase (browser safe) | `.env.local` + `.env.production` | M0 |
| RLS test suite | `src/__tests__/supabase/rls.test.ts` | M0 |

---

## 🗺️ Sprint-by-Sprint Work Breakdown

---

### Sprint M0 — Supabase Foundation (Week 1–2)
**Exit criteria:** Zero Firebase calls in network tab. Zero MariaDB connections on boot. All auth flows working with Supabase.

#### Infra / Config
- [ ] **M0-I1** Create Supabase project in **EU Frankfurt** region. Confirm region in dashboard.
- [ ] **M0-I2** Run all SQL from `02_supabase_migration_prd.md` §4 (13 tables + RLS policies) in Supabase SQL editor.
- [ ] **M0-I3** Add to `.env.local`:
  ```
  VITE_SUPABASE_URL=https://ucdhebhcyvemdevgdtvb.supabase.co
  VITE_SUPABASE_ANON_KEY=<anon_key>
  SUPABASE_SERVICE_ROLE_KEY=<service_role_key>   ← server .env only, never VITE_
  ```
- [ ] **M0-I4** Update `.env.production` — rename `NEXT_PUBLIC_*` vars to `VITE_*` for Vite:
  ```
  VITE_SUPABASE_URL=https://ucdhebhcyvemdevgdtvb.supabase.co
  VITE_SUPABASE_ANON_KEY=sb_publishable_nDFl66-9LkbX35NUATYRBQ_tiyfbaJU
  ```
  > ⚠️ Current `.env.production` uses `NEXT_PUBLIC_` prefix (Next.js style). Vite reads `VITE_` only.
- [ ] **M0-I5** Enable Google OAuth provider in Supabase Auth dashboard.
- [ ] **M0-I6** Enable Phone/OTP provider in Supabase Auth dashboard.

#### Create Supabase Client Files
- [ ] **M0-C1** Create `apps/web/src/lib/supabase.ts` — browser client, anon key, never service_role
  ```typescript
  import { createClient } from '@supabase/supabase-js';
  export const supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY
  );
  ```
- [ ] **M0-C2** Create `apps/api/src/lib/supabaseAdmin.ts` — service_role client, server-side only
  ```typescript
  import { createClient } from '@supabase/supabase-js';
  export const supabaseAdmin = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!  // never expose in browser
  );
  ```

#### Migrate Auth (Frontend)
- [ ] **M0-A1** Create `apps/web/src/contexts/auth/SupabaseAuthService.ts` as full replacement for `FirebaseAuthService.ts`
  - `signInWithEmail` → `supabase.auth.signInWithPassword`
  - `signUpWithEmail` → `supabase.auth.signUp`
  - `signInWithGoogle` → `supabase.auth.signInWithOAuth({ provider: 'google' })`
  - `signInWithPhone` → `supabase.auth.signInWithOtp`
  - `signOut` → `supabase.auth.signOut`
  - `onAuthStateChanged` → `supabase.auth.onAuthStateChange`
- [ ] **M0-A2** Rewrite `apps/web/src/contexts/auth/authSessionLifecycleService.ts`
  - Replace `onAuthStateChanged(firebaseAuth, ...)` with `supabase.auth.onAuthStateChange(...)`
  - Replace `FirebaseUser` type with `import type { User } from '@supabase/supabase-js'`
  - Replace Firestore writes with Supabase `user_profiles` upsert
- [ ] **M0-A3** Rewrite `apps/web/src/contexts/auth/authActionService.ts`
  - Remove `doc`/`setDoc` from `firebase/firestore`
  - Write user profile to `user_profiles` via `supabase.from('user_profiles').upsert(...)`
- [ ] **M0-A4** Rewrite `apps/web/src/contexts/AuthCore.ts`
  - Replace `User as FirebaseUser` with `User` from `@supabase/supabase-js`
  - Keep `AuthRole` enum unchanged (values are persisted)
- [ ] **M0-A5** Update `apps/web/src/contexts/useAuthSessionLifecycle.ts`
  - Remove `import type { User as FirebaseUser } from 'firebase/auth'`
  - Remove `import { onAuthStateChanged } from 'firebase/auth'`
  - Use `supabase.auth.onAuthStateChange` session listener
- [ ] **M0-A6** Update `apps/web/src/contexts/useAuthActions.ts`
  - Remove `FirebaseUser` import, use `User` from Supabase

#### Migrate Auth (Backend API)
- [ ] **M0-B1** Create `apps/api/src/middleware/supabaseAuthMiddleware.ts`
  - Verifies Supabase JWT via `supabaseAdmin.auth.getUser(token)`
  - Sets `req.user = { id: user.id, email: user.email, roles: [...] }`
  - Removes all `firebase-admin` imports
- [ ] **M0-B2** Replace `apps/api/src/config/firebase-admin.ts` — delete or stub-out
- [ ] **M0-B3** Update `apps/api/src/middleware/authMiddleware.ts` to delegate to `supabaseAuthMiddleware`
- [ ] **M0-B4** Update `apps/api/src/routes/users.ts` — remove `ActionCodeSettings` import from firebase-admin

#### Migrate Persistence Layer (Backend — Core Models)
- [ ] **M0-P1** Replace `apps/api/src/config/database.ts` Sequelize+MariaDB with Supabase admin client
- [ ] **M0-P2** Replace `apps/api/src/models/User.ts` (Sequelize) → thin wrapper over Supabase `user_profiles`
- [ ] **M0-P3** Replace `apps/api/src/models/Organisation.ts` → Supabase `organisations` table
- [ ] **M0-P4** Replace `apps/api/src/models/School.ts` → Supabase `schools` table
- [ ] **M0-P5** Replace `apps/api/src/models/Subscription.ts` → merged into `user_profiles.subscription_status`
- [ ] **M0-P6** Replace `apps/api/src/models/AuditLog.ts` → Supabase `audit_logs` table
- [ ] **M0-P7** Update `apps/api/src/models/index.ts` — remove Sequelize model registry

#### Migrate Services (Frontend)
- [ ] **M0-S1** Rewrite `apps/web/src/services/storage/cloudSyncService.ts`
  - Replace Firestore `getDoc`/`setDoc` with Supabase `from('user_profiles').upsert`
  - Keep offline-first pattern: localStorage → IndexedDB → SyncQueue → Supabase
- [ ] **M0-S2** Rewrite `apps/web/src/services/AnalyticsService.ts`
  - Replace Firestore `collection`/`addDoc` with Supabase `from('audit_logs').insert`
  - Gate all writes behind analytics consent check
- [ ] **M0-S3** Replace `apps/web/src/services/FirebaseLogger.ts` with `SupabaseLogger.ts`
  - Same interface, writes to Supabase `audit_logs`
- [ ] **M0-S4** Create `apps/web/src/services/syncQueue.ts` (offline write queue)
  - Pattern: `syncQueue.enqueue({ type, payload })` → flushes to Supabase on `online` event
  - Respects GDPR: holds EU analytics writes until `analytics` consent granted
- [ ] **M0-S5** Delete `apps/web/src/server/middleware/firebaseAuth.ts` (dead file post-migration)

#### Tests (M0)
- [ ] **M0-T1** Create `apps/web/src/__tests__/supabase/auth.test.ts` — all sign-in methods
- [ ] **M0-T2** Create `apps/web/src/__tests__/supabase/rls.test.ts` — 4 cross-tenant isolation tests (from PRD §8)
- [ ] **M0-T3** Create `apps/web/src/__tests__/supabase/schema.test.ts` — required fields, constraints
- [ ] **M0-T4** Verify existing `demoRouting.test.ts` still passes (regression guard)

---

### Sprint M1 — Child Profiles + Session Answers (Week 3)
**Exit criteria:** Every answer from every context writes to `session_answers`. Mastery updates after session.

#### Persistence Layer
- [ ] **M1-P1** Replace `apps/api/src/models/Profile.ts` → Supabase `child_profiles` table
- [ ] **M1-P2** Replace `apps/api/src/models/GameSession.ts` → Supabase `session_answers` table
- [ ] **M1-P3** Replace `apps/api/src/models/QuestionHistory.ts` → merged into `session_answers`
- [ ] **M1-P4** Replace `apps/api/src/models/BandProgress.ts` → Supabase `age_band_history` table
- [ ] **M1-P5** Replace `apps/api/src/models/SubSkillCoverage.ts` → Supabase `mastery_records`
- [ ] **M1-P6** Replace LanguageBee models (`LanguageBeeSession`, `LanguageBeeWordMastery`, etc.) → extend `session_answers` with module-specific metadata in `jsonb`

#### Services
- [ ] **M1-S1** Create `apps/web/src/services/sessionAnswerService.ts`
  - `writeAnswer(payload)` — writes to `session_answers` with correct `context`, `source`, `class_id`
  - Enforces: `context: 'free_play' | 'class' | 'assigned_homework'`
  - Never blocks UI — localStorage first, then SyncQueue
- [ ] **M1-S2** Create `apps/api/src/services/masteryUpdateService.ts`
  - Server-side, uses `supabaseAdmin` (service_role)
  - Reads ALL `session_answers` for child_profile_id (no context filter)
  - Updates `mastery_records.accuracy_last_3` and `mastery_state`
  - Triggers age band check after update
- [ ] **M1-S3** Create `apps/api/src/services/ageBandService.ts`
  - Reads ALL `session_answers` for child — no context filter
  - Promotion: 3 consecutive helpfulness 4–5 on same sub_skill → bump age_band
  - Demotion: pattern of low scores → lower age_band
  - Writes to `age_band_history` on every change (direction: 'up' | 'down')
  - Updates `child_profiles.current_bloom_level` accordingly

#### Migrate TeacherService
- [ ] **M1-T** Rewrite `apps/web/src/services/TeacherService.ts`
  - Remove all `collection`/`getDocs`/`addDoc`/`updateDoc`/`deleteDoc` from `firebase/firestore`
  - Replace with Supabase `from('teacher_questions')`, `from('classes')`, `from('class_memberships')`

#### Tests (M1)
- [ ] **M1-T1** `sessionAnswerContext.test.ts` — correct context/source tagging (3 tests from PRD §8)
- [ ] **M1-T2** `masteryUpdate.test.ts` — mastery updates after session using all contexts
- [ ] **M1-T3** `ageBandPromotion.test.ts` — promotion and demotion triggers

---

### Sprint M2 — Class System (Week 4–5)
**Exit criteria:** Teacher creates class. Child joins with code. Teacher sees class-only data by default.

#### Persistence Layer
- [ ] **M2-P1** Replace `apps/api/src/models/TeacherStudent.ts` → Supabase `class_memberships`
- [ ] **M2-P2** Replace `apps/api/src/models/SchoolMembership.ts` → Supabase `class_memberships` + `schools`

#### Services + API Routes
- [ ] **M2-S1** Create `apps/api/src/services/classService.ts`
  - `createClass(teacherProfileId, name, ageBand)` → generates 6-char uppercase join code
  - `joinClass(joinCode, childProfileId, shareFullHistory)` → writes `class_memberships`
  - `getClassRoster(classId, teacherProfileId)` → returns students with last-session metadata
  - `removeStudent(classId, childProfileId)` → sets `status='removed'`, never deletes child_profile
- [ ] **M2-S2** Update class-related API routes in `apps/api/src/routes/` to use Supabase
- [ ] **M2-S3** Parent consent prompt at class join — `share_full_history` defaults to `false`

#### Tests (M2)
- [ ] **M2-T1** `joinCode.test.ts` — valid/invalid codes, unique constraint
- [ ] **M2-T2** `teacherVisibility.test.ts` — teacher only sees class answers by default
- [ ] **M2-T3** `consentToggle.test.ts` — toggling `share_full_history` changes RLS-visible data

---

### Sprint M3 — Teacher Content + Assignments (Week 6)
**Exit criteria:** Teacher can assign platform Qs. Teacher can write custom Qs (validated). Completion tracked.

#### Persistence Layer
- [ ] **M3-P1** Replace `apps/api/src/models/CustomQuestion.ts` → Supabase `teacher_questions`
- [ ] **M3-P2** Replace `apps/api/src/models/CustomQuestionSet.ts` → Supabase `class_assignments`
- [ ] **M3-P3** Replace `apps/api/src/models/Assignment.ts` → Supabase `class_assignments`
- [ ] **M3-P4** Replace `apps/api/src/models/AssignmentSubmission.ts` → derived from `session_answers` with `context='assigned_homework'`

#### Services + API
- [ ] **M3-S1** Assignment service — creates `class_assignments`, validates Bloom gating vs class age_band
- [ ] **M3-S2** Custom question validation — scenario text required, ≥2 choices, each choice has helpfulness_score
- [ ] **M3-S3** Completion tracking — query `session_answers` grouped by `child_profile_id` for `class_id`

#### Tests (M3)
- [ ] **M3-T1** Assignment flow test — platform Qs assigned → student sees them → `context='assigned_homework'`
- [ ] **M3-T2** Custom question validation — missing scenario text → validation error
- [ ] **M3-T3** Bloom gating on assignments — teacher cannot assign CREATE to ages 3–5

---

### Sprint M4 — Dashboard Reporting + PDF Export (Week 7)
**Exit criteria:** Parent sees full history timeline. Teacher exports PDF. Conversation starters appear.

#### Services
- [ ] **M4-S1** Migrate `apps/web/src/services/parent/parentService.ts` and related service files
  - Replace Firestore queries with Supabase `from('session_answers')` + RLS
- [ ] **M4-S2** Conversation starter generator — server-side, uses last session's high-helpfulness answers
- [ ] **M4-S3** PDF export service — class thinking summary (class context only unless consent)
- [ ] **M4-S4** Migrate `apps/web/src/services/dashboard/` folder — replace Firestore with Supabase
- [ ] **M4-S5** Replace `apps/api/src/models/TranslationRequest.ts` → Supabase table or remove

#### Tests (M4)
- [ ] **M4-T1** `parentSeeAll.test.ts` — parent query returns all contexts
- [ ] **M4-T2** `teacherFilteredView.test.ts` — teacher filtered by class (with/without consent)
- [ ] **M4-T3** PDF generation test — contents verified

---

### Sprint M5 — Consent Management + GDPR (Week 8)
**Exit criteria:** Every consent event is recorded. Withdrawal takes effect immediately. EU data residency confirmable.

#### Services
- [ ] **M5-S1** Create `apps/web/src/services/consentService.ts`
  - `grantConsent(type, version, locale)` → writes to `consent_records`
  - `withdrawConsent(type)` → sets `withdrawn_at` on existing record
  - `hasConsent(type)` → checks `consent_records` — used by SyncQueue before cloud writes
- [ ] **M5-S2** Replace `apps/api/src/models/ParentConsent.ts` + `PendingConsent.ts` → Supabase `consent_records`
- [ ] **M5-S3** Wire GDPR consent check into `syncQueue.ts` — hold pending writes if `analytics` consent not granted
- [ ] **M5-S4** Consent version constant: create `packages/config/src/consent.ts` with `CURRENT_CONSENT_VERSION`

#### Tests (M5)
- [ ] **M5-T1** `consentPersistence.test.ts` — 3 consent records written on FTUE completion
- [ ] **M5-T2** Withdrawal test — analytics writes stop after withdrawal
- [ ] **M5-T3** Data residency assertion — Supabase URL contains EU Frankfurt endpoint

---

### 🧹 Cleanup Sprint (After M5)
**Prerequisite:** All M0–M5 tasks complete AND green. Zero Firebase calls in network tab verified.

#### Remove Firebase (Frontend)
- [ ] **CL-F1** Delete `apps/web/src/config/firebase.ts`
- [ ] **CL-F2** Delete `apps/web/src/contexts/auth/FirebaseAuthService.ts`
- [ ] **CL-F3** Delete `apps/web/src/contexts/auth/firebaseProfileService.ts`
- [ ] **CL-F4** Delete `apps/web/src/contexts/auth/FirestoreSyncService.ts`
- [ ] **CL-F5** Delete `apps/web/src/services/FirebaseLogger.ts`
- [ ] **CL-F6** Delete `apps/web/src/server/middleware/firebaseAuth.ts`

#### Remove Firebase (Backend)
- [ ] **CL-F7** Delete `apps/api/src/config/firebase-admin.ts`
- [ ] **CL-F8** Remove `firebase-admin` from `apps/api/package.json`
- [ ] **CL-F9** Remove `firebase` + `firebase-admin` from root `package.json`

#### Remove MariaDB / Sequelize (Backend)
- [ ] **CL-M1** Delete all files in `apps/api/src/models/`
- [ ] **CL-M2** Delete `apps/api/src/config/database.ts`
- [ ] **CL-M3** Remove from `apps/api/package.json`: `mariadb`, `mysql2`, `sequelize`, `sequelize-cli`
- [ ] **CL-M4** Delete DB migration scripts in `db/migrations/` (keep for audit, but move to `doc/archive/`)
- [ ] **CL-M5** Remove MariaDB service from `docker-compose.yml`
- [ ] **CL-M6** Delete or archive `scripts/seed_pricing.ts`

#### Remove Firebase Env Vars
- [ ] **CL-E1** Remove from `.env.production`:
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_STORAGE_BUCKET`
  - `VITE_FIREBASE_MESSAGING_SENDER_ID`
  - `VITE_FIREBASE_APP_ID`
  - `VITE_FIREBASE_MEASUREMENT_ID`
  - `FIREBASE_PROJECT_ID`
- [ ] **CL-E2** Remove Firebase emulator script from root `package.json`: `"firebase:emulators": "firebase emulators:start"`
- [ ] **CL-E3** Delete `firebase.json` (emulator config, no longer needed)
- [ ] **CL-E4** Delete `firestore.rules` (RLS now in Supabase)

#### Final Verification
- [ ] **CL-V1** `grep -r "firebase" apps/ packages/ scripts/` → zero results (excluding comments + archive)
- [ ] **CL-V2** `grep -r "firestore\|firebase" package.json apps/api/package.json` → zero results
- [ ] **CL-V3** `grep -r "sequelize\|mariadb\|mysql" apps/api/src/` → zero results
- [ ] **CL-V4** Open app in browser, open Network tab → zero requests to `firebase.google.com` or `firestore.googleapis.com`
- [ ] **CL-V5** Supabase dashboard → confirm project region is EU Frankfurt
- [ ] **CL-V6** All P0/P1 test suites green: RLS, auth, session context, mastery, consent

---

## 🚫 Migration Forbidden Patterns (Quick Reference)

These are violations that block any PR merging this work:

| Violation | Why blocked |
|---|---|
| `service_role` key in any browser/Vite file | Catastrophic security breach |
| `supabase.from('session_answers').select('*')` without `.eq('child_profile_id', id)` in server code | RLS does it but server-side always scope manually |
| Supabase write before localStorage write | Violates offline-first contract |
| Cloud write before analytics consent for EU users | GDPR violation |
| `NEXT_PUBLIC_SUPABASE_*` in Vite env files | Vite reads `VITE_*` only — key would be undefined |
| Firebase `User` type anywhere after M0 | Dead type post-migration |
| `from 'firebase/*'` imports after M0 | Migration incomplete |

---

## 📋 Quick Lookup: MariaDB Model → Supabase Table

| Old Sequelize Model | New Supabase Table | Notes |
|---|---|---|
| `User` | `user_profiles` + `auth.users` | `firebase_uid` → `auth_user_id` (Supabase UUID) |
| `Organisation` | `organisations` | Direct map |
| `School` | `schools` | Direct map |
| `SchoolMembership` | `class_memberships` (+ `schools`) | Flattened |
| `Profile` (child) | `child_profiles` | `owner_profile_id` replaces `parent_id` |
| `GameSession` | `session_answers` | One row per answer, not per session |
| `QuestionHistory` | `session_answers` | Merged — `question_id` + `helpfulness_score` |
| `BandProgress` | `age_band_history` | Direct map |
| `SubSkillCoverage` | `mastery_records` | Extended with Bloom level |
| `Assignment` | `class_assignments` | Direct map |
| `AssignmentSubmission` | `session_answers` (`context='assigned_homework'`) | Not a separate table |
| `CustomQuestion` | `teacher_questions` | Direct map |
| `CustomQuestionSet` | `class_assignments` | Merged |
| `ParentConsent` + `PendingConsent` | `consent_records` | One table, GDPR-auditable |
| `AuditLog` | `audit_logs` | Direct map, append-only |
| `Notification` | External push service (Supabase Edge + FCM removed) | TBD sprint M4 |
| `Subscription` | `user_profiles.subscription_status` + `subscription_plan` | Denormalized for query speed |
| `TeacherStudent` | `class_memberships` | `share_full_history` replaces separate consent table |
| `TranslationRequest` | New `translation_requests` Supabase table or archive | TBD |
| `LanguageBeeSession` | `session_answers` with `skill='LANGUAGEBEE'` + `jsonb` metadata | |
| `LanguageBeeWordMastery` | `mastery_records` with LanguageBee sub_skills | |
| `LanguageBeeTeacherAssignment` | `class_assignments` | |
| `LanguageBeeWordSchedule` | `mastery_records.next_review_at` (spaced repetition) | |
| `LanguageBeeParentCustomWord` | New `parent_custom_words` table or extend `teacher_questions` | TBD |

---

## 🔑 Environment Variables Reference

### After Migration (clean state)

**`.env.local` (development — never commit)**
```
VITE_SUPABASE_URL=https://ucdhebhcyvemdevgdtvb.supabase.co
VITE_SUPABASE_ANON_KEY=<anon_key_from_supabase_dashboard>
# Server-side only — for apps/api, never in VITE_ prefix
SUPABASE_URL=https://ucdhebhcyvemdevgdtvb.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>
```

**`.env.production` (Vercel/Netlify — set as env vars in dashboard)**
```
VITE_SUPABASE_URL=https://ucdhebhcyvemdevgdtvb.supabase.co
VITE_SUPABASE_ANON_KEY=<anon_key>
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>   ← NEVER set as VITE_ !
ALLOW_DEV_BYPASS=false
```

**Remove entirely:**
- All `VITE_FIREBASE_*` variables
- `FIREBASE_PROJECT_ID`
- `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`

---

## 📈 Progress Dashboard

| Sprint | Tasks | Done | % |
|---|---|---|---|
| M0 — Foundation | 30 | 28 | 93% |
| M1 — Child + Sessions | 12 | 10 | 83% |
| M2 — Class System | 9 | 8 | 89% |
| M3 — Assignments | 9 | 0 | 0% |
| M4 — Dashboards | 7 | 0 | 0% |
| M5 — Consent/GDPR | 6 | 0 | 0% |
| Cleanup | 22 | 0 | 0% |
| **TOTAL** | **95** | **46** | **48%** |

> Update this table as tasks are completed. A sprint is "done" when all its test files pass.

---

## ⚠️ Critical Risks

| Risk | Mitigation |
|---|---|
| `.env.production` uses `NEXT_PUBLIC_` prefix for Supabase vars — Vite ignores them | **Fix in M0-I4 before any code runs** |
| `SUPABASE_SERVICE_ROLE_KEY` accidentally added as `VITE_SUPABASE_SERVICE_ROLE_KEY` | ESLint rule: ban `VITE_` prefix on any `SERVICE_ROLE` var. Add to `.eslintrc`. |
| RLS misconfiguration allows cross-tenant data leak | All RLS tests must pass before M0 is marked done |
| Demo sessions (localStorage) not migrated when user creates account | `migrateDemoToSupabase.ts` script must run on account creation — M1 item |
| Teacher assigned Bloom level above child age band | `ageBandService.ts` validates before writing `class_assignments` |
| EU data residency: Supabase URL in `.env.production` points to US project | Verify project region is EU Frankfurt in Supabase dashboard **before M0-I2** |

---

*Last updated: 2026-05-16 by Copilot | Next review: after M0 complete*

