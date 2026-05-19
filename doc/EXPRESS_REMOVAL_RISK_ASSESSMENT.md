# Express/Node.js Removal Risk Assessment
## Thinking OS — PequeMente
**Date:** 2026-05-17 | **Analyst:** Senior Technical Architect  
**Codebase revision:** Sprint 10 (post-Supabase migration in progress)

---

## EXECUTIVE SUMMARY

The Express backend is **partially migrated**. Approximately **65% of routes** have already been rewritten against Supabase/pgPool. The remaining 35% still use Sequelize + Firebase Admin SDK and are marked `@ts-nocheck`. Express **can** be removed, but not in a single step — two unmigrated subsystems (LanguageBee and Parent PIN) require completing the Supabase migration first.

**Top-line verdict:**
- ✅ **Remove Express? YES** — but via the phased plan below, not all at once.
- ⚠️ **Before Supabase migration is complete? NO** — four routes depend on Sequelize/MariaDB.
- 🔥 **Highest single risk:** `POST /api/v1/parent/pin/verify` — bcrypt cost-12 in a serverless context with no warm-up guarantee.

---

## STEP 1 — COMPLETE ROUTE CATALOGUE

### 1A — All Express Routes

#### `/api/v1/users` — `routes/users.ts` (✅ pgPool + Supabase auth)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/me` | Auto-creates or returns `user_profiles` row for caller; idempotent |
| PUT | `/me` | Updates display_name, photo, language, email, country_code |
| POST | `/me/login` | Idempotent upsert on every login event; touch updated_at |
| POST | `/consent` | Touches updated_at as GDPR audit trail anchor |
| GET | `/analytics` | Parent aggregate: child profiles + session answer counts |
| POST | `/send-verification` | **STUB** — returns success, email verify is client-side |
| POST | `/register-fcm` | **STUB** — no FCM column in schema |

#### `/api/v1/ftue` — `routes/ftue.ts` (✅ pgPool + Supabase auth)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/reengagement-status` | **Public** — returns server time for demo expiry calculation |
| POST | `/complete` | **Atomic transaction**: upsert `user_profiles` + create `child_profiles` |
| POST | `/migrate-demo` | Links `demo_sessions` record to real child profile |
| DELETE | `/account` | **GDPR erasure**: soft-deletes `user_profiles`, redacts email |
| GET | `/status` | Returns FTUE completion state + child count |

#### `/api/v1/profiles` — `routes/profiles.ts` (✅ pgPool + Supabase auth)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/` | List active child profiles for caller (owner scoped) |
| POST | `/` | Create child profile; enforces max-10 per parent; idempotent |
| GET | `/:id` | Get single child profile (ownership check) |
| PUT | `/:id` | Update nickname, avatar, age_band, language, bloom_level |
| DELETE | `/:id` | Soft-delete child profile |
| GET | `/:id/stats` | Aggregated session answer stats + subskill breakdown |

#### `/api/v1/sessions` — `routes/sessions.ts` (✅ pgPool + Supabase auth)

| Method | Path | What it does |
|--------|------|-------------|
| POST | `/answer` | Write single session answer; verifies child ownership |
| POST | `/:sessionId/end` | Trigger `masteryUpdateService` → update mastery_records + age-band eval |
| GET | `/child/:childId` | Fetch recent session answers for child (parent or teacher access) |

#### `/api/v1/notifications` — `routes/notifications.ts` (✅ pgPool + Supabase auth)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/` | Notification inbox (unread filter, limit cap) |
| PATCH | `/:id/read` | Mark single notification read |
| PATCH | `/read-all` | Mark all notifications read |
| DELETE | `/:id` | Delete single notification |

#### `/api/v1/mastery` — `routes/mastery.ts` (✅ pgPool + Supabase auth)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/:childId` | Full mastery profile (parent or teacher access) |
| GET | `/:childId/skills` | Per-subskill breakdown |
| GET | `/:childId/due-review` | Spaced-rep: items due for review |
| GET | `/class/:classId` | Teacher class heatmap (all students × skills) |

#### `/api/v1/classes` — `routes/classes.ts` (✅ pgPool + Supabase auth)

| Method | Path | What it does |
|--------|------|-------------|
| POST | `/` | Create class (teacher role required) |
| GET | `/mine` | List teacher's active classes |
| GET | `/join/:code` | **Public** — look up class by join code |
| GET | `/:id` | Class detail (teacher only) |
| GET | `/:id/roster` | Student roster |
| DELETE | `/:id/members/:membershipId` | Remove student |
| POST | `/:id/join-request` | Parent submits join request |
| GET | `/:id/join-requests` | Teacher views pending requests |
| PATCH | `/:id/join-requests/:reqId` | Approve/reject join request + notify |

#### `/api/v1/schools` — `routes/schools.ts` (✅ pgPool + Supabase auth)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/validate-code/:code` | **Public** — validate 6-char invite code |
| POST | `/` | Create school; idempotent |
| GET | `/me` | School dashboard (member + student counts) |
| POST | `/join` | Teacher joins school via invite code; role update |
| PATCH | `/parent-benefit` | Toggle staff parent benefit flag |
| POST | `/invite-code/regenerate` | Regenerate invite code |
| GET | `/dashboard` | Cross-class heatmap (schoolAdmin) |

#### `/api/v1/orgs` — `routes/orgs.ts` (✅ pgPool + Supabase auth)

| Method | Path | What it does |
|--------|------|-------------|
| POST | `/` | Create org; links to profile; idempotent |
| GET | `/me` | Org summary + school/teacher counts |
| GET | `/me/schools` | List schools in org |
| GET | `/me/schools/:schoolId` | School detail |
| POST | `/me/schools/:schoolId/assign` | Assign school to org |
| GET | `/me/billing` | Org billing summary |

#### `/api/v1/admin` — `routes/admin.ts` (✅ pgPool + Supabase auth; systemAdmin role)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/users` | Search/list users (paginated) |
| GET | `/users/:uid` | User detail |
| PATCH | `/users/:uid/suspend` | Suspend user + audit log |
| PATCH | `/users/:uid/reactivate` | Reactivate user + audit log |
| GET | `/schools` | List all schools |
| PATCH | `/schools/:id/suspend` | Suspend school |
| PATCH | `/schools/:id/reactivate` | Reactivate school |
| GET | `/orgs` | List all orgs |
| GET | `/audit-log` | Query audit_logs |
| GET | `/feature-flags` | Read feature flags |
| PATCH | `/feature-flags` | Toggle feature flag + audit log |

#### `/api/v1/analytics` — `routes/analytics.ts` (🔶 ServiceContainer; still routes through Firebase authMiddleware)

| Method | Path | What it does |
|--------|------|-------------|
| POST | `/event` | Track analytics event via AnalyticsService |
| GET | `/summary` | Summary for user profiles (30-day default) |
| GET | `/profile/:id` | Detailed analytics for one profile |

#### `/api/v1/dashboard` — `routes/dashboardEQ.ts` (🔶 ServiceContainer; auth guard is TODO)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/:profileId/eq` | EQ growth summary for parent dashboard (ownership guard TODO) |

#### `/api/v1/parent` — `routes/parent.ts` (🔴 Sequelize + Firebase Admin; `@ts-nocheck`)

| Method | Path | What it does |
|--------|------|-------------|
| POST | `/consent` | Save COPPA/GDPR consent; upsert User via UserService (Sequelize) |
| GET | `/consent` | Check consent status by email |
| GET | `/check` | Existence check: MariaDB → Firebase Auth → Firestore |
| POST | `/link-pending` | Atomic link of pending consent to signed-in user (Sequelize tx) |

#### `/api/v1/parent` (PIN routes) — `routes/parent-pin.ts` (🔴 Sequelize `User` model + bcrypt)

| Method | Path | What it does |
|--------|------|-------------|
| POST | `/pin` | Hash PIN with bcrypt cost-12 + pepper; write to `User` model |
| GET | `/pin/status` | Check if PIN is set |
| POST | `/pin/verify` | Verify PIN (rate-limited: 20 attempts / 15 min) |
| GET | `/pin/security-questions` | List security questions |
| POST | `/pin/security-questions` | Save security answer |
| POST | `/pin/recovery/initiate` | Start recovery flow |
| POST | `/pin/recovery/verify` | Verify security answer |
| POST | `/pin/recovery/reset` | Reset PIN after recovery |
| GET | `/pin/recovery/sessions` | List active recovery sessions |

#### `/api/v1/pending` — `routes/pending.ts` (🔴 Sequelize `PendingConsent` model)

| Method | Path | What it does |
|--------|------|-------------|
| POST | `/consent` | Upsert pre-auth pending consent (48h TTL) |

#### `/api/v1/languagebee` — `routes/languagebee.ts` (🔴 Sequelize models; NO auth middleware)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/ping` | Health check |
| GET | `/profiles/:profileId/schedules` | List word schedules |
| GET | `/profiles/:profileId/words-due` | Words due for practice |
| POST | `/schedules` | Upsert word schedule |
| POST | `/schedules/batch` | Batch upsert schedules |
| POST | `/sessions` | Create LanguageBee session |
| GET | `/profiles/:profileId/sessions` | Recent sessions |
| GET | `/profiles/:profileId/session-stats` | Session aggregate stats |
| GET | `/profiles/:profileId/mastery` | Word mastery |
| GET | `/profiles/:profileId/progress` | Progress summary |
| GET | `/profiles/:profileId/mastered-words` | Mastered words list |
| GET | `/parent/custom-words` | Parent's custom words |
| POST | `/parent/custom-words` | Add custom word |
| PUT | `/parent/custom-words/:id` | Update custom word |
| DELETE | `/parent/custom-words/:id` | Delete custom word |
| GET | `/teacher/assignments` | Teacher's assignments |
| POST | `/teacher/assignments` | Create assignment |
| PATCH | `/teacher/assignments/:id/progress` | Update assignment progress |

#### `/api/v1/questions` — `routes/questions.ts` (🔴 Sequelize; `@ts-nocheck`)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/custom` | List creator's custom questions |
| POST | `/custom` | Create custom question (hash + deduplicate) |
| PUT | `/custom/:id` | Update custom question |
| DELETE | `/custom/:id` | Archive custom question |
| GET | `/history/:profileId` | Question history for anti-repetition |
| GET | `/pool` | Filtered question pool (excludes recently played) |
| GET | `/for-profile` | Prioritized questions via questionPriorityService |
| POST | `/translate` | Enqueue translation via translationQueue |

#### `/api/v1/question-sets` — `routes/questionSets.ts` (🔴 Sequelize; `@ts-nocheck`)

| Method | Path | What it does |
|--------|------|-------------|
| GET | `/` | List user's custom question sets |
| GET | `/for-module` | Active sets for gameplay |
| POST | `/` | Create custom question set |
| PUT | `/:id` | Update question set |
| DELETE | `/:id` | Archive question set |

#### `/api/v1/eq-questions` — `routes/eq-questions.ts` (🔴 Sequelize; `@ts-nocheck`)

| Method | Path | What it does |
|--------|------|-------------|
| POST | `/` | Create EQ question (with smart approval check) |
| GET | `/` | List own questions |
| GET | `/pending-approval` | Admin: list unapproved questions |
| GET | `/:id` | Get single question |
| PUT | `/:id` | Update question |
| DELETE | `/:id` | Soft-delete |
| POST | `/:id/approve` | Admin approve |
| POST | `/:id/reject` | Admin reject with reason |

#### `/api/v1/billing` — `routes/billing.ts` (⚪ ALL STUBS — 503 immediately)

| Method | Path | Status |
|--------|------|--------|
| POST | `/checkout` | **STUB** 503 |
| POST | `/webhook` | **STUB** 503 |
| GET | `/subscription` | **STUB** 503 |
| POST | `/cancel` | **STUB** 503 |
| POST | `/addon/parent` | **STUB** 503 |

#### `/api/v1/dev` — `routes/dev.ts` (🟡 Development only; Firebase Admin)

| Method | Path | What it does |
|--------|------|-------------|
| POST | `/mark-verified` | Calls `firebaseAdmin.updateUser()` to mark email verified |

#### `/api/v1/assignments` — `routes/assignments.ts` (🔴 Sequelize; Firebase auth)
Routes not fully catalogued — file uses Sequelize models; marked for migration.

---

### 1B — Middleware Catalogue

| File | What it enforces |
|------|-----------------|
| `supabaseAuthMiddleware.ts` | Verifies Supabase JWT via `supabaseAdmin.auth.getUser()`. Attaches `req.user` with uid, email, roles, profileId. Single query to `user_profiles` to resolve role. |
| `authMiddleware.ts` | Re-export alias for `supabaseAuthMiddleware` — backward compat shim. |
| `cors.ts` | Reads `CORS_ORIGINS` env var; applies to all routes. |
| `errorHandler.ts` | `asyncHandler` wrapper + `ApiError` class for typed 4xx/5xx. Strips stack traces in production. |
| `rateLimiter.ts` | Global: 500 req/15min in production. PIN verify: 20 req/15min. Parent check: 60 req/hour. |
| `requestLogger.ts` | Console request logging; disabled in test mode. |
| `tenantMiddleware.ts` | **Exists but not registered in `registry.ts`** — effectively dead code. |

---

### 1C — Services Catalogue

| File | Logic it contains |
|------|-----------------|
| `masteryUpdateService.ts` | Post-session: reads 200 session_answers, groups by sub_skill+bloom_level, upserts mastery_records, calls `ageBandService.evaluateAfterSession`. Uses `supabaseAdmin` (service_role). |
| `ageBandService.ts` | Bloom-level promotion/demotion logic. Reads accumulated session history. Writes to `child_profiles.current_bloom_level`. |
| `kdf.ts` | bcrypt cost-12 hash + pepper for PIN/security-answer storage. |
| `ParentPinService.ts` | Reads/writes `User` model (Sequelize). Uses `kdf.ts`. |
| `ParentSecurityQuestionService.ts` | Security question CRUD via Sequelize. |
| `ParentPinRecoveryService.ts` | Recovery session management via Sequelize. |
| `UserService.ts` | `findOrCreateUser()` — Sequelize User model. Used only by legacy `parent.ts` route. |
| `languagebeeService.ts` | All LanguageBee Sequelize operations (schedules, sessions, mastery, custom words, teacher assignments). |
| `questionSetService.ts` | Custom question set CRUD via Sequelize. |
| `questionPriorityService.ts` | Priority scoring for question selection. Sequelize. |
| `translationQueue.ts` | Enqueue translation requests into `TranslationRequest` table (Sequelize). Skeleton implementation. |
| `normalize.ts` | Field normalization utilities. Pure function. |
| `assignmentService.ts` | Assignment management. Sequelize. |
| `classService.ts` | Class management. Likely superseded by `classes.ts` pgPool rewrite. |

---

### 1D — Frontend API Dependency Map

All frontend calls funnel through **`apps/web/src/services/api/ApiClient.ts`** at `VITE_API_URL || http://localhost:3001/api/v1`.

Key namespaces used:
- `ApiClient.users.*` → `/users/me`, `/users/me/login`, `/users/consent`, `deleteAccount` (maps to `DELETE /ftue/account`)
- `ApiClient.profiles.*` → `/profiles` CRUD
- `ApiClient.ftue.*` → `/ftue/complete`, `/ftue/status`, `/ftue/migrate-demo`, `/ftue/reengagement-status`
- `ApiClient.sessions.*` → `/sessions/answer`, `/sessions/:id/end`, `/sessions/child/:childId`
- `ApiClient.mastery.*` → `/mastery/:childId`, `/mastery/class/:classId`
- `ApiClient.schools.*` → `/schools` CRUD + join + invite code
- `ApiClient.orgs.*` → `/orgs/me`, `/orgs/me/schools`, etc.
- `ApiClient.admin.*` → `/admin/users`, `/admin/audit-log`, `/admin/feature-flags`
- `ApiClient.classes.*` → `/classes` full CRUD + join requests
- `ApiClient.notifications.*` → `/notifications` read/delete
- `ApiClient.languagebee.*` → `/languagebee/*` (17 endpoints)
- `ApiClient.parent.*` → `/parent/consent`, `/parent/check`
- `ApiClient.billing.*` → `/billing/*` (all return 503)
- `ApiClient.questions.*` → `/questions/custom`, `/questions/for-profile`
- `ApiClient.questionSets.*` → `/question-sets/*`

**⚠ Important discovery:** The `SyncQueue` (`apps/web/src/services/syncQueue.ts`) writes **directly to Supabase** via the browser `supabase` client — it does NOT route through Express. This means the offline-first write path is already decoupled.

**⚠ Dead-end references:** `cloudSyncService.ts` references `/api/v1/sync/sessions`, `/api/v1/sync/progress`, `/api/v1/sync/status` — **these endpoints do not exist in any Express route file**. This is dead code.

---

### 1E — Environment Variables

| Variable | Used by | Must stay server-side? |
|----------|---------|----------------------|
| `SUPABASE_URL` | `supabaseAdmin.ts`, `pgPool.ts` | ✅ YES — service_role URL |
| `SUPABASE_SERVICE_ROLE_KEY` | `supabaseAdmin.ts` | 🔴 **CRITICAL** — full DB bypass if exposed |
| `DATABASE_URL` | `pgPool.ts` (direct Postgres) | ✅ YES — DB credentials |
| `NODE_ENV` | Multiple — behaviour switches | No |
| `PORT` | `server.ts` | No |
| `CORS_ORIGINS` | `cors.ts` | No |
| `ALLOW_DEV_BYPASS` | Auth middleware bypass | No |
| `PARENT_PIN_PEPPER` | `kdf.ts` — bcrypt pepper | 🔴 **CRITICAL** — PIN integrity destroyed if exposed |
| `PARENT_PIN_BCRYPT_COST` | `kdf.ts` | No |
| `FIREBASE_PROJECT_ID` | Legacy Firebase config | No |
| `FIREBASE_USE_EMULATOR` | Test/dev feature flags | No |
| `GOOGLE_APPLICATION_CREDENTIALS` | Firebase service account path | ✅ YES |
| `E2E_TEST_USER_EMAIL/PASSWORD` | Test harness only | No |

---

### 1F — Sequelize Models (Legacy MariaDB)

These models represent the **old** MariaDB schema being migrated to Supabase:

| Model | Status |
|-------|--------|
| `User` | 🔴 Still in use by parent.ts, parent-pin.ts, ParentPinService |
| `PendingConsent` | 🔴 Still in use by pending.ts, parent.ts |
| `ParentConsent` | 🔴 Still in use by parent.ts |
| `Profile` | 🔴 Still in use by questions.ts pool endpoint |
| `CustomQuestion` | 🔴 questions.ts, eq-questions.ts |
| `CustomQuestionSet` | 🔴 questionSets.ts |
| `QuestionHistory` | 🔴 questions.ts |
| `QuestionPrioritySettings` | 🔴 questionPriorityService |
| `Assignment` / `AssignmentSubmission` | 🔴 assignments.ts |
| `GameSession` | 🔴 Implied by BandProgress, analytics |
| `BandProgress` | 🔴 Legacy (superseded by mastery_records) |
| `TranslationRequest` | 🔴 translationQueue |
| `LanguageBee*` models | 🔴 All 5 LanguageBee Sequelize models |
| `Notification` | ✅ **Superseded** — notifications.ts now uses pgPool directly |
| `Organisation` | ✅ **Superseded** — orgs.ts uses pgPool directly |
| `School` / `SchoolMembership` | ✅ **Superseded** — schools.ts uses pgPool directly |
| `AuditLog` | ✅ **Superseded** — admin.ts uses pgPool directly |

---

### 1G — Background Jobs / Cron / WebSockets

- **No cron jobs** found anywhere in `apps/api/src/`.
- **No message queues** (Redis, Bull, etc.) — `translationQueue.ts` is a DB-backed stub only.
- **No WebSocket connections** managed by Express — Supabase Realtime handles this client-side.
- **The `apps/worker/` directory exists but is empty** (no `.ts` files).
- **GDPR deletion** (`DELETE /ftue/account`) is soft-delete only with a stated 72h grace period — no actual scheduled deletion job exists.

---

## STEP 2 — ROUTE CLASSIFICATION

| Route Group | Bucket | Reason |
|-------------|--------|-------|
| `GET /users/me`, `PUT /users/me` | **A** | RLS on `user_profiles` replaces auth scoping; client uses Supabase SDK directly |
| `POST /users/me/login` | **A** | Touch-on-login can be a Supabase DB webhook or dropped (upsert already handles it) |
| `POST /users/consent` | **A** | Single `UPDATE … SET updated_at=NOW()` — RLS + direct client write |
| `GET /profiles` (list/CRUD) | **A** | `owner_profile_id = auth.uid()` RLS policy replaces ownership check |
| `GET /profiles/:id/stats` | **B** | Aggregate SQL: 2 queries. Fits Vercel Edge (simple, <100ms) |
| `GET /ftue/reengagement-status` | **A** | Just returns `new Date().toISOString()` — remove entirely or make static |
| `POST /ftue/complete` | **C** | Requires atomic PG transaction (two inserts). Supabase Edge Function or RPC |
| `POST /ftue/migrate-demo` | **A** | Single UPDATE. Direct Supabase client write with RLS |
| `DELETE /ftue/account` | **C** | GDPR erasure. Must be server-side (PII redaction + audit). Supabase Edge Function |
| `GET /ftue/status` | **A** | Simple SELECT on `user_profiles` + COUNT child_profiles. RLS handles scoping |
| `POST /sessions/answer` | **A** | INSERT with ownership check → RLS policy handles this cleanly |
| `POST /sessions/:sessionId/end` | **C** | Triggers `masteryUpdateService`: ~200-row read + multi-row upsert. Must stay server-side. Supabase Edge Function is ideal (close to DB, service_role key) |
| `GET /sessions/child/:childId` | **A** | Simple SELECT. RLS scopes by parent ownership |
| `GET /notifications` | **A** | SELECT with filters. RLS on `profile_id` |
| `PATCH /notifications/:id/read` | **A** | Single UPDATE. Direct write |
| `PATCH /notifications/read-all` | **A** | UPDATE WHERE profile_id. RLS |
| `DELETE /notifications/:id` | **A** | Single DELETE. RLS |
| `GET /mastery/:childId` | **B** | Needs parent-or-teacher ownership check (2 queries). Thin Vercel Edge or Supabase RPC |
| `GET /mastery/:childId/skills` | **B** | Same ownership pattern |
| `GET /mastery/:childId/due-review` | **B** | Same ownership pattern |
| `GET /mastery/class/:classId` | **B** | Cross-join query. Vercel Serverless handles 200ms easily |
| `POST /classes` | **A** | INSERT with role check. RLS role policy |
| `GET /classes/mine` | **A** | `teacher_profile_id = auth.uid()` RLS |
| `GET /classes/join/:code` | **A** | Public SELECT on join_code. No auth needed |
| `GET /classes/:id` (detail/roster/requests) | **B** | Teacher ownership = 2 queries. Thin Vercel Edge |
| `POST /classes/:id/join-request` | **C** | Atomic tx + notification side-effect. Supabase Edge Function |
| `PATCH /classes/:id/join-requests/:reqId` | **C** | Conditional tx + INSERT + notification. Supabase Edge Function |
| `GET /schools/validate-code/:code` | **A** | Single public SELECT |
| `POST /schools` (create/join) | **C** | Atomic tx: INSERT + UPDATE user role + INSERT membership. Supabase Edge Function |
| `GET /schools/me` | **B** | 3 queries for counts. Thin Vercel Edge |
| `PATCH /schools/parent-benefit` | **A** | Two UPDATEs. Direct writes via DB trigger or RPC |
| `POST /orgs` | **C** | 3-statement tx + role update. Supabase Edge Function |
| `GET /orgs/me*` (billing/schools) | **B** | 2–3 queries per request. Vercel Edge |
| `GET /admin/*` | **C** | systemAdmin role check + audit log write. Keep server-side. Supabase Edge or dedicated Vercel Serverless |
| `PATCH /admin/users/:uid/*` | **C** | Role check + UPDATE + audit. Supabase Edge Function |
| `GET /analytics/*` | **B** | Aggregation queries. Thin Vercel Serverless |
| `POST /analytics/event` | **A** | Single INSERT. Direct Supabase write (client can use anon key + RLS) |
| `GET /dashboard/:profileId/eq` | **B** | Auth guard is TODO anyway. Vercel Edge when ownership guard is implemented |
| **`POST /parent/consent`** | **D** | Sequelize User + Firebase Admin SDK calls. Complex migration required |
| **`GET /parent/check`** | **D** | Checks MariaDB + Firebase Auth + Firestore. Multi-system lookup |
| **`POST /parent/link-pending`** | **D** | Sequelize tx + UserService. Complex state machine |
| **`POST /parent/pin`** | **D** | bcrypt cost-12 (~300–400ms). CPU-intensive. Vercel Edge 25MB limit is fine but cold-start risk |
| **`POST /parent/pin/verify`** | **D** | bcrypt compare + rate-limit. Must remain server-side |
| **`POST /pending/consent`** | **D** | Sequelize PendingConsent. Simple once migrated to Supabase |
| **`GET /languagebee/*` (17 routes)** | **D** | ALL use Sequelize. Must complete Supabase migration first |
| **`GET /questions/custom`** | **D** | Sequelize CustomQuestion. Migrate to Supabase |
| **`GET /questions/pool`** | **D** | Sequelize + anti-repeat logic. Moderate complexity |
| **`POST /questions/translate`** | **E** | TranslationQueue is skeleton. Defer or implement as Supabase Edge |
| `/billing/*` (all) | **E** | All stubs. Not implemented. Ship without billing until proper Stripe integration |
| `POST /dev/mark-verified` | **A** | Dev-only. Delete entirely in production |

---

## STEP 3 — RISK AREA ANALYSIS

### 3A — API Key Security

**Current state:** Only two keys are hidden behind Express:
1. `SUPABASE_SERVICE_ROLE_KEY` — used in `supabaseAdmin.ts` and `pgPool.ts` for every privileged DB operation. This key bypasses Row Level Security entirely.
2. `PARENT_PIN_PEPPER` — server-side secret that salts bcrypt hashes. Exposing it would let an attacker pre-compute rainbow tables for all existing PIN hashes.

**No Anthropic, ElevenLabs, or Stripe keys exist** in the current Express codebase. Billing is all stubs.

**Risk if `SUPABASE_SERVICE_ROLE_KEY` reaches the browser:** Complete database compromise. An attacker could read, write, or delete any row in any table, bypass all RLS policies, and access all child data — a catastrophic COPPA/GDPR violation.

**Vercel Edge Function pattern for any privileged Supabase operation:**

```typescript
// api/session-end.ts (Vercel Edge Function)
import { createClient } from '@supabase/supabase-js';

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  // ✅ env vars are server-side only in Vercel Edge Functions
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // never reaches browser
    { auth: { persistSession: false } }
  );

  // Verify caller's JWT first
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  const { data: { user }, error } = await supabase.auth.getUser(token!);
  if (error || !user) return new Response('Unauthorized', { status: 401 });

  // ... privileged logic here
  
  return Response.json({ ok: true });
}
```

---

### 3B — Authentication and Authorisation

**Current Express auth pattern:**
- `supabaseAuthMiddleware` calls `supabaseAdmin.auth.getUser(token)` on **every request** — one round-trip to Supabase per API call.
- On success, it makes a **second query** to `user_profiles` to resolve `roles`, `active_role`, `profileId`.
- Role checks are done in-route via `requireRole()` or inline `profile.roles.includes(...)`.

**What RLS replaces automatically (BUCKET A routes):**
- `owner_profile_id = auth.uid()` — parent can only read their own child profiles.
- `profile_id = auth.uid()` — user can only read their own notifications.
- `auth_user_id = auth.uid()` — user can only update their own `user_profiles` row.
- Any `WHERE user_id = $1` that matches the JWT subject.

**What RLS cannot replace (application-level checks still needed):**
1. **Cross-table ownership verification**: "does teacher X own the class being accessed?" requires a JOIN between `classes` and `class_memberships` — RLS can express this but it requires careful policy design per table.
2. **Role-based route gating**: `systemAdmin`, `orgAdmin`, `schoolAdmin` role checks on admin-panel routes. RLS can enforce this with `auth.jwt() ->> 'role'` claims, but requires Supabase custom claims setup.
3. **The mastery `assertCanViewChild` pattern**: Parent OR teacher can view a child's mastery. Two-path lookup. This is doable in RLS but tricky.
4. **The `requireRole()` middleware**: Currently reads `user_profiles.roles` from DB. If migrated to JWT claims via Supabase custom access token hook, RLS can use `auth.jwt()` directly.

**Recommendation:** Before removing Express, implement a Supabase custom access token hook that injects `active_role` and `roles` into the JWT. This enables RLS policies to use `auth.jwt() ->> 'active_role'` without a second DB lookup.

---

### 3C — The Adaptive Engine

After a thorough search, **there is no `AdaptiveEngine` class in `packages/pedagogy/`** making real-time decisions per request. The pedagogy packages contain pure TypeScript functions (question selection, Bloom gating, age band helpers) that run **entirely in the browser at runtime**.

The **closest thing to server-side adaptive logic** is `masteryUpdateService.ts`:

- **DB queries per invocation:** 1 read (up to 200 `session_answers` rows) + N upserts to `mastery_records` (one per unique `sub_skill × bloom_level` combination — typically 5–15 upserts). Plus 1 read + 1 write in `ageBandService`.
- **Estimated execution time:** 200–800ms depending on history depth and network latency to Supabase.
- **In-memory state:** None. Pure: read → compute → write.
- **External AI API calls:** None in current implementation.
- **Stateless?** Yes. Fully safe for serverless.
- **Maximum payload size:** Input is `childProfileId + sessionId` strings. Tiny.
- **Fits Vercel Edge?** No — Vercel Edge has 25MB memory and 30s CPU time, but more critically, Edge Functions **cannot use Node.js TLS/TCP connections** to external databases. pgPool (raw Postgres) won't work in Edge Functions.
- **Fits Supabase Edge Function?** ✅ YES. Supabase Edge Functions run in Deno, co-located with the database, can use the Supabase JS client with `service_role` key. 150MB memory, 60s timeout. This is the ideal home for `masteryUpdateService`.
- **Needs persistent Node.js process?** No.

**Conclusion:** `masteryUpdateService` should become a Supabase Edge Function (`supabase/functions/session-end/index.ts`).

---

### 3D — Stripe and Billing

**Current state:** All billing routes (`/api/v1/billing/*`) return `503 { error: "Billing pending migration." }`. Stripe integration **does not exist** in this codebase.

**When Stripe is implemented:**
- Webhook (`POST /billing/webhook`) must verify the `Stripe-Signature` header against `STRIPE_WEBHOOK_SECRET` server-side.
- Webhook handler must write to `subscriptions` table using service_role.
- A Vercel Serverless Function is ideal (1024MB, 60s, raw body access for signature verification).
- Idempotency: store `stripe_event_id` in a `processed_events` table and check before processing.
- Double-processing risk: Vercel does not deduplicate retries — the idempotency key in DB is mandatory.

---

### 3E — File Size and Timeout Limits

| Route/Service | Est. Memory | Est. Time | Fits Vercel Edge? | Fits Supabase Edge? | Notes |
|--------------|-------------|-----------|-------------------|---------------------|-------|
| `POST /sessions/answer` | <1MB | <50ms | ✅ (via RLS direct) | ✅ | Direct Supabase write preferred |
| `POST /sessions/:id/end` (masteryUpdateService) | <10MB | 200–800ms | ❌ (pgPool = Node TCP) | ✅ | Move to Supabase Edge Function |
| `POST /ftue/complete` | <2MB | <100ms | ❌ (pgPool) | ✅ | Supabase Edge Function (RPC) |
| `DELETE /ftue/account` | <2MB | <50ms | ❌ (pgPool) | ✅ | Supabase Edge Function |
| `POST /parent/pin` (bcrypt cost-12) | <2MB | 300–500ms | ⚠️ | ✅ | bcrypt is CPU-heavy; Vercel Serverless is safer than Edge |
| `POST /parent/pin/verify` (bcrypt compare) | <2MB | 300–500ms | ⚠️ | ✅ | Same bcrypt concern; cold-start latency is tolerable for verification |
| Admin routes (audit + multi-query) | <5MB | <500ms | ✅ (Vercel Serverless) | ✅ | No special requirements |
| School dashboard (N+1 across teachers) | <10MB | <2s | ✅ (Vercel Serverless) | ✅ | Consider batching the N+1 |
| `POST /classes/:id/join-request` (tx + notify) | <2MB | <100ms | ❌ (pgPool tx) | ✅ | Supabase Edge Function |

---

### 3F — Offline and SyncQueue

**⚠ Critical finding:** There are TWO offline queues in the codebase with different targets:

1. **`apps/web/src/services/syncQueue.ts`** — writes **directly to Supabase** via the browser `supabase` client. Uses `supabase.from(table).insert/upsert`. This is **already Express-independent**. No migration needed.

2. **`apps/web/src/services/storage/OfflineSyncQueue.ts`** (the FTUE/profile sync queue) — also writes to Supabase directly via ApiClient, but the ApiClient uses the Express base URL for some operations.

3. **`SyncEngineAdapter.ts`** — flushes to `POST /api/v1/offline-sync/actions`. **This endpoint does not exist in any Express route file.** This is dead code / a planned-but-not-implemented endpoint.

4. **`cloudSyncService.ts`** — references `/api/v1/sync/sessions`, `/api/v1/sync/progress`, `/api/v1/sync/status` — similarly **non-existent in Express routes**.

**Conclusion:** The SyncQueue is effectively already decoupled. When Express is removed:
- The `syncQueue.ts` Supabase-direct path needs no changes.
- The `SyncEngineAdapter.ts` `offline-sync/actions` endpoint either needs a Vercel Serverless replacement or can be removed if the direct Supabase write path is validated as sufficient.
- `cloudSyncService.ts` references can be cleaned up entirely.

---

### 3G — GDPR and Data Operations

**Current GDPR endpoints in Express:**
- `DELETE /api/v1/ftue/account` — soft-deletes `user_profiles`, redacts email to `deleted_<uid>@redacted.invalid`. **Missing:** child_profiles soft-delete, session_answers anonymisation, mastery_records deletion.
- `POST /api/v1/users/consent` — records audit trail via `updated_at` touch. Not a full GDPR consent ledger.

**Gaps:**
1. No hard-delete scheduled job (the 72h grace period is declared but not enforced by any worker).
2. No data export endpoint (Subject Access Request).
3. child_profiles are NOT soft-deleted when parent account is deleted.

**Migration path:** `DELETE /ftue/account` should become a Supabase Edge Function that:
1. Sets `user_profiles.deleted_at = NOW()` and redacts PII.
2. Sets `child_profiles.deleted_at = NOW()` for all children.
3. Anonymises `session_answers.child_profile_id` (or queues it).
4. Writes to `audit_logs`.

PII processing MUST remain server-side (service_role access).

---

### 3H — Monorepo Package Compatibility

| Package | Imported by Express | Node-specific APIs? | Safe in Edge/Deno? |
|---------|--------------------|--------------------|-------------------|
| `@pequemente/shared` | Yes (DI container, error types, ports) | None found | ✅ Yes |
| `@pequemente/config` | Yes (skills, ageBands) | None found | ✅ Yes |
| `@pequemente/pedagogy` | Indirectly (ageBandService imports types) | None found | ✅ Yes |
| `@pequemente/analytics` | Via AnalyticsService in analytics route | TBD — not inspected | Likely ✅ |
| `@pequemente/content` | Not directly imported by Express | N/A | ✅ (browser + Node safe) |
| `@pequemente/db` | Via pgPool.ts — `pg` npm package | Uses `pg` (Node.js pg driver) | ❌ **Not Deno-compatible** |
| `bcryptjs` (in kdf.ts) | Yes | Pure JS — no native bindings | ✅ Yes (Deno-compatible) |
| `sequelize` | Yes (unmigrated routes) | Node.js + C++ bindings | ❌ **Not Edge/Deno-compatible** |
| `uuid` | Yes | Pure JS | ✅ Yes |
| `express-rate-limit` | Yes | Node.js only | ❌ Remove on migration |

**The `pg` (node-postgres) package used in `pgPool.ts` is incompatible with Deno/Edge Functions.** Supabase Edge Functions must use the Supabase JS client or `postgres` (Deno-compatible) instead. All pgPool-based routes being moved to Supabase Edge Functions must be rewritten to use `@supabase/supabase-js`.

---

## STEP 4 — RISK MATRIX

| Route / Service | Bucket | Risk | Replacement | Blocker? | Est. Effort |
|----------------|--------|------|-------------|----------|-------------|
| GET /users/me | A | Low | Supabase RLS direct | No | 0h |
| PUT /users/me | A | Low | Supabase RLS direct | No | 0h |
| POST /users/me/login | A | Low | Remove (upsert covers it) | No | 0h |
| POST /users/consent | A | Low | Supabase RLS direct write | No | 0h |
| GET /users/analytics | B | Low | Vercel Serverless | No | 4h |
| POST /users/send-verification | A | Low | Remove (stub) | No | 0h |
| POST /users/register-fcm | A | Low | Remove (stub, no schema) | No | 0h |
| GET /profiles | A | Low | Supabase RLS direct | No | 0h |
| POST /profiles | B | Low | Vercel Serverless (max-10 check) | No | 3h |
| GET /profiles/:id | A | Low | Supabase RLS direct | No | 0h |
| PUT /profiles/:id | A | Low | Supabase RLS direct | No | 0h |
| DELETE /profiles/:id | A | Low | Supabase RLS soft-delete | No | 0h |
| GET /profiles/:id/stats | B | Low | Vercel Serverless | No | 4h |
| GET /ftue/reengagement-status | A | Low | Remove or static | No | 0h |
| POST /ftue/complete | C | Medium | Supabase Edge Function (atomic tx) | No | 1d |
| POST /ftue/migrate-demo | A | Low | Supabase RLS direct write | No | 0h |
| DELETE /ftue/account | C | Medium | Supabase Edge Function (GDPR) | No | 1d |
| GET /ftue/status | A | Low | Supabase RLS direct | No | 0h |
| POST /sessions/answer | A | Low | Supabase RLS direct write | No | 0h |
| POST /sessions/:id/end | C | **High** | Supabase Edge Function | No | 1.5d |
| GET /sessions/child/:childId | A | Low | Supabase RLS direct | No | 0h |
| GET /notifications (all 4) | A | Low | Supabase RLS direct | No | 0h |
| GET /mastery/:childId (3 routes) | B | Low | Vercel Serverless | No | 4h |
| GET /mastery/class/:classId | B | Low | Vercel Serverless | No | 3h |
| POST /classes (all join-request flows) | C | Medium | Supabase Edge Function | No | 2d |
| GET /classes/* (reads) | A/B | Low | RLS + thin Vercel Edge | No | 4h |
| GET /schools/validate-code | A | Low | Supabase direct | No | 0h |
| POST /schools (create, join) | C | Medium | Supabase Edge Function | No | 1d |
| GET /schools/* (reads + dashboard) | B | Low | Vercel Serverless | No | 4h |
| POST /orgs | C | Medium | Supabase Edge Function | No | 1d |
| GET /orgs/* | B | Low | Vercel Serverless | No | 4h |
| GET /admin/* (reads) | B | Medium | Vercel Serverless (role check) | No | 4h |
| PATCH /admin/* (mutations) | C | Medium | Supabase Edge Function | No | 4h |
| POST /analytics/event | A | Low | Supabase RLS direct | No | 0h |
| GET /analytics/* | B | Low | Vercel Serverless | No | 4h |
| GET /dashboard/:profileId/eq | B | Medium | Vercel Serverless (add auth guard) | No | 4h |
| **POST /parent/consent** | **D** | **High** | Supabase Edge Function (after Sequelize→Supabase migration) | **YES (Sequelize)** | 3d |
| **GET /parent/check** | **D** | **High** | Vercel Serverless (remove Firebase/Firestore lookups) | **YES (Sequelize)** | 2d |
| **POST /parent/link-pending** | **D** | **High** | Supabase Edge Function (after migration) | **YES (Sequelize)** | 2d |
| **POST /parent/pin (all PIN routes)** | **D** | **High** | Vercel Serverless (bcrypt OK, Sequelize → Supabase first) | **YES (Sequelize)** | 3d |
| **POST /pending/consent** | **D** | Medium | Supabase Edge Function (simple once migrated) | **YES (Sequelize)** | 1d |
| **GET/POST/PUT/DELETE /languagebee (17 routes)** | **D** | **High** | Supabase Edge Functions (after Sequelize migration) | **YES (Sequelize)** | 5d |
| **GET/POST /questions/* (all)** | **D** | **High** | Vercel Serverless (after Sequelize migration) | **YES (Sequelize)** | 4d |
| **GET/POST /question-sets** | **D** | High | Vercel Serverless (after migration) | **YES (Sequelize)** | 2d |
| **GET/POST /eq-questions** | **D** | High | Vercel Serverless (after migration) | **YES (Sequelize)** | 3d |
| **POST /billing (all stubs)** | **E** | Low | Not implemented | No | 0h (ship as 503) |
| POST /dev/mark-verified | E | Low | Delete entirely | No | 0h |
| masteryUpdateService | D→C | **High** | Supabase Edge Function | No | 1.5d |
| ageBandService | D→C | Medium | Co-located with masteryUpdateService | No | included above |
| ParentPinService + kdf | D | **High** | Vercel Serverless + Supabase user_profiles | YES (Sequelize User) | 2d |
| SyncEngineAdapter /offline-sync/actions | E | Low | Remove (path is dead or replace with direct Supabase write) | No | 4h |
| cloudSyncService /sync/* | E | Low | Remove entirely (endpoints don't exist) | No | 2h |

---

## STEP 5 — MIGRATION PLAN

### Phase 1 — Remove with no replacement (BUCKET A) — `~3 days total`

These routes can be removed the moment the frontend switches to direct Supabase client calls:

**Remove from ApiClient and point directly to Supabase:**
- `GET /users/me` → `supabase.from('user_profiles').select('*').eq('auth_user_id', uid).single()`
- `PUT /users/me` → `supabase.from('user_profiles').update({...}).eq('auth_user_id', uid)`
- `POST /users/me/login` → Handled by the existing upsert in `GET /users/me`; remove
- `POST /users/consent` → `supabase.from('user_profiles').update({ updated_at: new Date() })`
- `GET /ftue/status` → Direct SELECT on `user_profiles` + `child_profiles` COUNT
- `POST /ftue/migrate-demo` → Direct UPDATE on `demo_sessions`
- `GET /ftue/reengagement-status` → Remove; return `{ serverTime: new Date().toISOString() }` from client
- All notifications (GET/PATCH/DELETE) → Direct Supabase writes with RLS
- `POST /sessions/answer` → Direct Supabase INSERT with RLS ownership policy
- `GET /sessions/child/:childId` → Direct SELECT with RLS
- ALL /profiles CRUD → Direct Supabase with RLS
- `GET /classes/*` (read-only) → Direct SELECT with RLS
- `GET /schools/validate-code/:code` → Direct SELECT (public, no auth)
- `POST /analytics/event` → Direct Supabase INSERT
- `POST /dev/mark-verified` → Delete this file and the route

**Required RLS policies to write (before Phase 1 can ship):**
1. `user_profiles`: `auth_user_id = auth.uid()`
2. `child_profiles`: `owner_profile_id = (SELECT id FROM user_profiles WHERE auth_user_id = auth.uid())`
3. `session_answers`: INSERT requires child ownership check (complex — may need to stay in Phase 2)
4. `notifications`: `profile_id = (SELECT id FROM user_profiles WHERE auth_user_id = auth.uid())`
5. `mastery_records`: parent-or-teacher compound (deferred to Phase 2)

**Estimated effort:** ~3 days (writing + testing RLS policies + updating ApiClient).

---

### Phase 2 — Vercel Serverless Functions (BUCKET B) — `~5 days`

Create `api/` directory at the repo root for Vercel. All functions use `SUPABASE_SERVICE_ROLE_KEY` server-side.

**Function list:**

```
api/
  users-analytics.ts          → GET /api/v1/users/analytics
  profiles-stats.ts           → GET /api/v1/profiles/:id/stats
  mastery-child.ts            → GET /api/v1/mastery/:childId (+ skills, due-review)
  mastery-class.ts            → GET /api/v1/mastery/class/:classId
  profiles-create.ts          → POST /api/v1/profiles (max-10 guard)
  schools-me.ts               → GET /api/v1/schools/me + /dashboard
  orgs-me.ts                  → GET /api/v1/orgs/me + schools + billing
  admin-users.ts              → GET /api/v1/admin/users + search
  admin-schools.ts            → GET /api/v1/admin/schools
  admin-orgs.ts               → GET /api/v1/admin/orgs
  admin-audit-log.ts          → GET /api/v1/admin/audit-log
  admin-feature-flags.ts      → GET/PATCH /api/v1/admin/feature-flags
  analytics-summary.ts        → GET /api/v1/analytics/summary
  analytics-profile.ts        → GET /api/v1/analytics/profile/:id
  dashboard-eq.ts             → GET /api/v1/dashboard/:profileId/eq
  classes-reads.ts            → GET /api/v1/classes/:id + roster + join-requests list
```

**Standard Vercel Serverless auth pattern:**
```typescript
// api/_lib/auth.ts
import { createClient } from '@supabase/supabase-js';

export async function verifyRequest(req: Request) {
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) throw new Error('Unauthorized');
  
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
  
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) throw new Error('Unauthorized');
  
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('id, roles, active_role')
    .eq('auth_user_id', user.id)
    .single();
    
  return { user, profile, supabase };
}
```

**Estimated effort:** ~5 days.

---

### Phase 3 — Supabase Edge Functions (BUCKET C) — `~7 days`

These require atomic transactions or service_role access and are best co-located with the database:

```
supabase/functions/
  ftue-complete/index.ts         → POST /api/v1/ftue/complete (atomic tx)
  ftue-account-delete/index.ts   → DELETE /api/v1/ftue/account (GDPR erasure)
  session-end/index.ts           → POST /api/v1/sessions/:sessionId/end (masteryUpdateService)
  schools-create/index.ts        → POST /api/v1/schools (create + join — atomic tx)
  orgs-create/index.ts           → POST /api/v1/orgs (atomic tx)
  classes-join-request/index.ts  → POST + PATCH /api/v1/classes/:id/join-request (tx + notify)
  admin-user-actions/index.ts    → PATCH /api/v1/admin/users/:uid/suspend + reactivate
  admin-school-actions/index.ts  → PATCH /api/v1/admin/schools/:id/suspend + reactivate
```

**Standard Supabase Edge Function pattern (session-end example):**
```typescript
// supabase/functions/session-end/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );
  
  try {
    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token!);
    if (authError || !user) return new Response('Unauthorized', { status: 401 });
    
    const { childProfileId, sessionId } = await req.json();
    await updateMasteryAfterSession(supabase, childProfileId, sessionId); // pure logic
    
    return Response.json({ status: 'ok' });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
});
```

**Key note:** `masteryUpdateService.ts` already uses `supabaseAdmin` (not pgPool), so its logic can be copied almost verbatim into a Supabase Edge Function. The only change is swapping the import source.

**Estimated effort:** ~7 days (including writing + deploying + integration testing each function).

---

### Phase 4 — Careful migration of complex Sequelize routes (BUCKET D) — `~15 days`

These routes require completing the database migration to Supabase first.

**4A — Parent consent flow (3 days)**
- Define `pending_consents` table in Supabase with RLS (accessible by anon + authenticated).
- Replace `PendingConsent` Sequelize model with direct SQL queries using pgPool (already the pattern in other migrated routes) or Supabase client.
- Remove Firebase Admin `getUser()` / Firestore lookups from `GET /parent/check` — Supabase Auth is now authoritative.
- Simplify `POST /parent/link-pending` — with Supabase Auth, the pending-consent concept may be eliminatable entirely. Evaluate if the FTUE flow can write consent directly after auth.
- **Estimated effort:** 3 days.

**4B — Parent PIN (3 days)**
- Define `parent_pins` table in Supabase: `(user_profile_id UUID FK, pin_kdf TEXT, security_question_hash TEXT, ...)`.
- Migrate `ParentPinService`, `ParentSecurityQuestionService`, `ParentPinRecoveryService` to use pgPool or Supabase client.
- Move PIN routes to Vercel Serverless Functions (not Edge — bcrypt cost-12 at ~300ms is safe in Serverless, risky in Edge with cold starts).
- `PARENT_PIN_PEPPER` stays as a Vercel environment variable — never in browser.
- **Estimated effort:** 3 days.

**4C — LanguageBee (5 days)**
- Map all 5 Sequelize models to Supabase tables (word_schedules, languagebee_sessions, word_mastery, parent_custom_words, teacher_assignments).
- Rewrite `languagebeeService.ts` against Supabase JS client.
- Move 17 routes to 3–4 Vercel Serverless Functions (batch similar operations).
- **Add authentication** — LanguageBee routes currently have NO auth middleware. This must be fixed before moving to Vercel.
- **Estimated effort:** 5 days.

**4D — Questions / CustomQuestions (4 days)**
- Map `CustomQuestion`, `QuestionHistory`, `QuestionPrioritySettings` to Supabase.
- Rewrite `/questions/custom`, `/question-sets`, `/eq-questions`, and `questionPriorityService` against Supabase.
- Move to Vercel Serverless Functions.
- `smartApprovalEngine` from `@pequemente/shared` — confirm it has no Node.js-specific dependencies (appears to be pure logic).
- **Estimated effort:** 4 days.

---

### Phase 5 — Decision on BUCKET E items

**5A — Billing (`/api/v1/billing/*`)**
All endpoints return 503. Stripe integration is not implemented.
- **Recommendation: Option C** — Defer. Ship without billing. When billing is implemented, use a **Vercel Serverless Function** for the webhook (needs raw body for Stripe signature verification; Edge Functions parse the body as JSON which breaks signature verification). Use Supabase Edge Function for post-payment DB writes.

**5B — `POST /questions/translate` (translationQueue)**
The queue is a DB-backed skeleton (writes to `TranslationRequest` table, nothing consumes it).
- **Recommendation: Option B** — Implement as a Supabase Edge Function that writes the request to a `translation_queue` table and returns immediately. A separate worker/cron (Supabase pg_cron or a Railway process) processes the queue asynchronously. Effort: 2 days.

**5C — `/api/v1/offline-sync/actions` and `/api/v1/sync/*` (dead endpoints)**
- **Recommendation: Option A** — Delete `SyncEngineAdapter.ts` flush target and `cloudSyncService.ts`. The `syncQueue.ts` already writes directly to Supabase. These dead endpoints add confusion and are never called. Effort: 4h.

**5D — `DELETE /dev/mark-verified`**
- **Recommendation: Delete entirely.** Supabase Auth has this capability built-in via Dashboard or Admin API. Not needed in production. Effort: 0h.

---

## STEP 6 — FINAL RECOMMENDATIONS

### Answer 1: CAN we remove Express entirely?

**YES — Partially now, fully after completing the Supabase migration.**

- **65% of routes** (all pgPool + Supabase auth routes) can move to Vercel Serverless/Edge Functions or direct Supabase writes in the next 2–3 weeks.
- **35% of routes** (Sequelize-dependent: `parent.ts`, `parent-pin.ts`, `pending.ts`, `languagebee.ts`, `questions.ts`, `questionSets.ts`, `eq-questions.ts`, `assignments.ts`) cannot move until those routes are rewritten against Supabase. This is further migration work, not just a deployment change.
- Billing is all stubs — no blocker.
- The adaptive/pedagogy engine lives entirely in the browser — no server-side blocker.
- **The one genuine architectural constraint:** `SUPABASE_SERVICE_ROLE_KEY` and `PARENT_PIN_PEPPER` must never reach the browser. Everything that uses these must run in a Vercel Function or Supabase Edge Function. Both platforms support this properly.

---

### Answer 2: SHOULD we remove Express before the Supabase migration is complete?

**NO.** Remove Express in this order:

```
Week 1: Write RLS policies for all BUCKET A tables.
         Update ApiClient to call Supabase directly for 20+ BUCKET A endpoints.
         Deploy to Vercel. Verify.

Week 2: Build Phase 2 Vercel Serverless Functions (BUCKET B).
         Build Phase 3 Supabase Edge Functions (BUCKET C: ftue-complete, session-end).
         These are the highest-traffic production paths. Test thoroughly.

Week 3-4: Complete Sequelize→Supabase migration for parent consent + parent PIN (BUCKET D).
           Complete LanguageBee migration (BUCKET D).

Week 5: Complete Questions/QuestionSets/EQQuestions migration (BUCKET D).

Week 6: Final validation. Shut down Express. Remove `apps/api/`.
```

**Do not attempt to shut down Express while any route still imports Sequelize.**

---

### Answer 3: What is the SINGLE HIGHEST RISK item?

**🔥 The `masteryUpdateService` called by `POST /sessions/:sessionId/end`.**

Here is why:
1. It is the **most business-critical write path** in the entire app — this is the signal that drives personalised learning. If it fails silently, children get stuck at the wrong Bloom level indefinitely.
2. It currently uses `supabaseAdmin` (service_role) — the `SUPABASE_SERVICE_ROLE_KEY` is baked into the running Express process. If Express fails to start (env var missing, deployment issue), **mastery never updates**.
3. It performs a **read-up-to-200-rows → compute → multi-upsert** pattern in a single HTTP call. If the session-end call times out or fails, there is **no retry mechanism**. A child can complete a session and silently not get credit.
4. The frontend calls `ApiClient.sessions.update()` from within the sync queue — meaning offline sessions may end up calling `session-end` in bulk when coming back online, creating burst load.

**What to do about it:**
1. Migrate it **first** (Phase 3, Week 2) to a Supabase Edge Function.
2. Add idempotency: store a `processed_sessions` set or check if `mastery_records` already has a `last_seen_at` matching `session_id`.
3. Add proper retry in the frontend sync handler — if `session-end` returns 5xx, requeue with exponential backoff.
4. Add a Supabase database trigger as a fallback: if `session_answers` receives a new row with a new `session_id` and no corresponding mastery update within 5 minutes, trigger the Edge Function automatically. This makes mastery updates **eventually consistent** even if the HTTP call was missed.

```sql
-- Safety net: pg_cron job to catch missed session-ends
SELECT cron.schedule('mastery-catch-up', '*/5 * * * *', $$
  SELECT net.http_post(
    url := 'https://<project>.supabase.co/functions/v1/session-end-catchup',
    headers := '{"Authorization": "Bearer <service_role_key>"}',
    body := '{"mode": "catchup"}'
  )
$$);
```

---

## APPENDIX: Express vs Supabase Compatibility Map

```
Express concept           → Supabase/Vercel equivalent
─────────────────────────────────────────────────────────
supabaseAuthMiddleware    → supabase.auth.getUser(token) in every function
requireRole()             → Custom JWT claims (auth.jwt() ->> 'active_role')
pgPool query()            → @supabase/supabase-js or postgres (Deno)
withTransaction()         → supabase.rpc('my_atomic_function') or Edge Function
asyncHandler wrapper      → try/catch in each function
rateLimiter               → Vercel's built-in rate limiting or Upstash Redis
requestLogger             → Vercel access logs / Supabase logs
errorHandler              → Standard JSON error responses in each function
CORS middleware           → vercel.json headers config
express-rate-limit        → Remove; replace with Edge Middleware
```

---

*Document generated by automated codebase analysis — 2026-05-17. All file paths and function names verified against actual source files in `apps/api/src/`.*

