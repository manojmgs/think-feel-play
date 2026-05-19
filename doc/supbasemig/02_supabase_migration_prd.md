# Supabase Migration + Child Tracking System
## PRD + Sprint Plan + User Acceptance Criteria
**Version:** 1.0 | **Date:** May 2026 | **Status:** Active — Binding for Development
**Owner:** Co-Founder Team

---

## Table of Contents
1. [Why We Are Migrating Now](#1-why-now)
2. [What Supabase Replaces](#2-what-supabase-replaces)
3. [The Child Tracking Model](#3-child-tracking-model)
4. [Full Supabase Schema](#4-supabase-schema)
5. [Row Level Security Policies](#5-rls-policies)
6. [Dashboard Data Rules](#6-dashboard-rules)
7. [Sprint Plans with UAC](#7-sprint-plans)
8. [Test Specifications](#8-tests)

---

## 1. Why Now

We are migrating before we have significant users. This is the lowest-risk moment we will ever have.

```
Current pain:
  Vercel (frontend)
  + Firebase Auth     (Google — GDPR risk for EU schools)
  + Firebase Firestore (Google — narrow use, signals only)
  + MariaDB on VPS    (separate server, separate ops)
  + Express on VPS    (separate deployment)
  = 4 services, 4 dashboards, 4 failure points

After migration:
  Vercel (frontend)
  + Supabase EU Frankfurt (auth + database + realtime)
  + Express on Vercel Edge or same VPS (thinner — RLS does auth work)
  = 2 services, 1 dashboard, GDPR-clean
```

**Non-negotiable:** Supabase instance must be in **EU Frankfurt region**.
This is the single answer to every school's GDPR question.

---

## 2. What Supabase Replaces

| Current | Replaced By | Notes |
|---|---|---|
| Firebase Auth | Supabase Auth | Email, Google OAuth, Phone, MFA |
| Firebase Firestore | Supabase Realtime | Postgres CDC — cleaner architecture |
| MariaDB | Supabase PostgreSQL | Better JSON, RLS, full-text search |
| Manual auth middleware | Row Level Security | DB-enforced tenant isolation |
| Manual orgId filters | RLS policies | Cannot be forgotten by a developer |

**Firebase is removed entirely.** No Firebase SDK in browser. No Google data processing.
This is required for EU school contracts.

---

## 3. Child Tracking Model

### The Core Principle

> A child has ONE profile. Multiple contexts look at it through different lenses.
> The adaptive engine always sees everything.
> Dashboards filter by context and consent.

### The Three Question Sources

```
source: 'platform'
  Our EQ + Logic Detective questions
  Always available — free play or class
  No classId required

source: 'teacher_assigned'
  Teacher picks from platform content and assigns to class
  classId required
  Tracks completion per student

source: 'teacher_custom'
  Teacher writes their own questions
  classId required
  Stored in teacher_questions table
```

### Every Answer Written the Same Way

Regardless of where the child plays — home free play, class session,
teacher-assigned homework — every answer writes to `session_answers` with:

```
context: 'free_play' | 'class' | 'assigned_homework'
source:  'platform' | 'teacher_assigned' | 'teacher_custom'
classId: uuid | null
```

### Age Band + Bloom Progression

- Uses **full history** — all contexts, all sources
- A child who plays at home AND at school advances faster
- Demotion uses full history too
- Neither parent nor teacher controls this — the engine does

### What Each Role Sees

```
CHILD
  Sees: Their next question (adaptive, personalised)
  Never sees: Band labels, scores, comparisons

PARENT
  Sees: Everything — all sessions, all contexts, full history
  Does not see: Teacher's class notes, class comparisons

TEACHER (default — class context only)
  Sees: Sessions from class or teacher-assigned content
  Sees: Whether assigned content was completed
  Sees: Thinking profile relevant to class topics
  Does not see: Home free play (unless parent consents)

TEACHER (with parent consent — full history)
  Sees: Everything the parent sees
  This is opt-in by parent at class join time
  Default is OFF

ADAPTIVE ENGINE
  Sees: Everything, always, no filter
  This is what drives quality personalisation
```

### Parent Consent at Class Join

When a parent accepts a teacher's class invite:

```
"[Teacher Name] would like to see [Child]'s full thinking
history including home sessions. This helps them personalise
classroom learning.

[ ] Yes, share full history with this teacher
[✓] No, show only class sessions (recommended)

You can change this at any time in Settings."

Default: NO (class sessions only)
```

---

## 4. Supabase Schema

### Naming Conventions
- All tables: `snake_case`
- All IDs: `uuid` with `gen_random_uuid()` default
- All timestamps: `timestamptz` with `now()` default
- Soft deletes: `deleted_at timestamptz null`
- Multi-tenant scoping: every table that needs it has `org_id uuid`

---

### Table: `organisations`
```sql
create table organisations (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  slug            text unique not null,
  plan            text not null default 'school'
                  check (plan in ('school','org','trial')),
  country_code    text,
  data_residency  text not null default 'eu-frankfurt',
  created_at      timestamptz default now(),
  deleted_at      timestamptz
);

-- RLS
alter table organisations enable row level security;
create policy "org_members_see_own_org"
  on organisations for select
  using (
    id in (
      select org_id from user_profiles
      where auth_user_id = auth.uid()
    )
  );
```

---

### Table: `schools`
```sql
create table schools (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid references organisations(id),
  name            text not null,
  country_code    text,
  plan            text not null default 'free'
                  check (plan in ('free','school','pilot')),
  student_count   int default 0,
  teacher_count   int default 0,
  pilot_ends_at   timestamptz,
  created_at      timestamptz default now(),
  deleted_at      timestamptz
);

alter table schools enable row level security;
create policy "school_members_see_own_school"
  on schools for select
  using (
    id in (
      select school_id from user_profiles
      where auth_user_id = auth.uid()
    )
    or
    org_id in (
      select org_id from user_profiles
      where auth_user_id = auth.uid()
      and role = any(array['schoolAdmin','orgAdmin','systemAdmin'])
    )
  );
```

---

### Table: `user_profiles`
```sql
create table user_profiles (
  id                    uuid primary key default gen_random_uuid(),
  auth_user_id          uuid references auth.users(id) on delete cascade,
  org_id                uuid references organisations(id),
  school_id             uuid references schools(id),
  roles                 text[] not null default array['parent'],
  active_role           text not null default 'parent',
  subscription_status   text not null default 'free'
                        check (subscription_status in
                          ('free','trial','active','expired')),
  subscription_plan     text default 'free'
                        check (subscription_plan in
                          ('free','parent','familyPlus',
                           'teacher','educatorPlus','school','org')),
  billing_interval      text check (billing_interval in ('month','year')),
  display_name          text,
  email                 text,
  phone                 text,
  photo_url             text,
  country_code          text,
  preferred_language    text default 'en'
                        check (preferred_language in
                          ('en','es','hi','ar','de')),
  ai_insights_enabled   boolean not null default false,
  trial_started_at      timestamptz,
  trial_ends_at         timestamptz,
  subscription_expires_at timestamptz,
  created_at            timestamptz default now(),
  updated_at            timestamptz default now(),
  deleted_at            timestamptz,

  constraint valid_roles check (
    roles <@ array[
      'parent','teacher','schoolAdmin',
      'orgAdmin','systemAdmin','child'
    ]
  )
);

alter table user_profiles enable row level security;

-- Users see their own profile
create policy "users_see_own_profile"
  on user_profiles for select
  using (auth_user_id = auth.uid());

-- SystemAdmin sees all
create policy "system_admin_sees_all"
  on user_profiles for all
  using (
    exists (
      select 1 from user_profiles up
      where up.auth_user_id = auth.uid()
      and 'systemAdmin' = any(up.roles)
    )
  );
```

---

### Table: `child_profiles`
```sql
create table child_profiles (
  id                uuid primary key default gen_random_uuid(),
  owner_profile_id  uuid not null references user_profiles(id),
  -- owner is a parent OR teacher (independent tutor)
  nickname          text not null,
  age_band          text not null
                    check (age_band in
                      ('3-5','5-7','8-10','11-13','14-17')),
  avatar            text,
  preferred_language text default 'en',
  is_minor          boolean not null default true,
  current_bloom_level text default 'REMEMBER',
  regulation_score  int default 3 check (regulation_score between 1 and 5),
  created_at        timestamptz default now(),
  updated_at        timestamptz default now(),
  deleted_at        timestamptz
);

alter table child_profiles enable row level security;

-- Owner (parent/tutor) always sees their own children
create policy "owner_sees_own_children"
  on child_profiles for all
  using (
    owner_profile_id in (
      select id from user_profiles
      where auth_user_id = auth.uid()
    )
  );

-- Teachers see children in their classes
create policy "teacher_sees_class_children"
  on child_profiles for select
  using (
    id in (
      select child_profile_id from class_memberships
      where class_id in (
        select id from classes
        where teacher_profile_id in (
          select id from user_profiles
          where auth_user_id = auth.uid()
        )
      )
    )
  );
```

---

### Table: `classes`
```sql
create table classes (
  id                  uuid primary key default gen_random_uuid(),
  school_id           uuid references schools(id),
  teacher_profile_id  uuid not null references user_profiles(id),
  name                text not null,
  age_band            text check (age_band in
                        ('3-5','5-7','8-10','11-13','14-17')),
  join_code           text unique not null,
  -- 6-character uppercase code e.g. 'XK9M2P'
  is_active           boolean default true,
  created_at          timestamptz default now(),
  deleted_at          timestamptz
);

alter table classes enable row level security;

create policy "teacher_manages_own_classes"
  on classes for all
  using (
    teacher_profile_id in (
      select id from user_profiles
      where auth_user_id = auth.uid()
    )
  );

create policy "school_admin_sees_school_classes"
  on classes for select
  using (
    school_id in (
      select school_id from user_profiles
      where auth_user_id = auth.uid()
      and active_role = any(array['schoolAdmin','orgAdmin','systemAdmin'])
    )
  );
```

---

### Table: `class_memberships`
```sql
create table class_memberships (
  id                    uuid primary key default gen_random_uuid(),
  class_id              uuid not null references classes(id),
  child_profile_id      uuid not null references child_profiles(id),
  joined_at             timestamptz default now(),
  share_full_history    boolean not null default false,
  -- parent consent: share home free_play sessions with teacher
  invited_by            uuid references user_profiles(id),
  status                text default 'active'
                        check (status in ('active','removed','left')),
  unique (class_id, child_profile_id)
);

alter table class_memberships enable row level security;

create policy "teacher_sees_own_class_memberships"
  on class_memberships for select
  using (
    class_id in (
      select id from classes
      where teacher_profile_id in (
        select id from user_profiles
        where auth_user_id = auth.uid()
      )
    )
  );

create policy "parent_manages_child_memberships"
  on class_memberships for all
  using (
    child_profile_id in (
      select id from child_profiles
      where owner_profile_id in (
        select id from user_profiles
        where auth_user_id = auth.uid()
      )
    )
  );
```

---

### Table: `session_answers`
The central fact table. Every answer from every context writes here.

```sql
create table session_answers (
  id                  uuid primary key default gen_random_uuid(),
  child_profile_id    uuid not null references child_profiles(id),
  session_id          uuid not null,
  -- groups answers in one sitting

  -- Question metadata
  question_id         text not null,
  skill               text not null,        -- e.g. 'EQ_EMPATHY'
  sub_skill           text not null,
  competency_id       text,                 -- e.g. 'EQ_EMPATHY.EMOTION_RECOGNITION'
  bloom_level         text not null
                      check (bloom_level in
                        ('REMEMBER','UNDERSTAND','APPLY',
                         'ANALYZE','EVALUATE','CREATE')),
  emotional_proximity text not null
                      check (emotional_proximity in
                        ('stranger','friend','family','self')),
  perspective         text not null
                      check (perspective in
                        ('actor','observer','recipient','bystander')),
  regulation_required int check (regulation_required between 1 and 3),

  -- Answer
  choice_id           text not null,
  helpfulness_score   int not null check (helpfulness_score between 1 and 5),
  time_spent_ms       int,
  reflection_gate_fired boolean default false,
  reflection_exit     text check (reflection_exit in
                        ('retry','micro','course')),

  -- Context — this is what filters dashboards
  context             text not null
                      check (context in
                        ('free_play','class','assigned_homework')),
  source              text not null
                      check (source in
                        ('platform','teacher_assigned','teacher_custom')),
  class_id            uuid references classes(id),
  -- null if free_play

  answered_at         timestamptz default now(),

  -- Age band at time of answer (may change over time)
  age_band_at_time    text not null
);

alter table session_answers enable row level security;

-- Child's owner always sees all answers
create policy "owner_sees_all_child_answers"
  on session_answers for select
  using (
    child_profile_id in (
      select id from child_profiles
      where owner_profile_id in (
        select id from user_profiles
        where auth_user_id = auth.uid()
      )
    )
  );

-- Teacher sees class answers + full history if parent consented
create policy "teacher_sees_class_answers"
  on session_answers for select
  using (
    -- Always see class context answers
    (
      context in ('class','assigned_homework')
      and class_id in (
        select id from classes
        where teacher_profile_id in (
          select id from user_profiles
          where auth_user_id = auth.uid()
        )
      )
    )
    or
    -- See free_play if parent consented (share_full_history = true)
    (
      context = 'free_play'
      and child_profile_id in (
        select child_profile_id from class_memberships
        where share_full_history = true
        and class_id in (
          select id from classes
          where teacher_profile_id in (
            select id from user_profiles
            where auth_user_id = auth.uid()
          )
        )
      )
    )
  );
```

---

### Table: `mastery_records`
Tracks current bloom + age band per child per skill. Updated after each session.

```sql
create table mastery_records (
  id                  uuid primary key default gen_random_uuid(),
  child_profile_id    uuid not null references child_profiles(id),
  skill               text not null,
  sub_skill           text not null,
  competency_id       text,
  bloom_level         text not null,
  mastery_state       text not null default 'learning'
                      check (mastery_state in
                        ('struggling','learning','proficient','mastered')),
  accuracy_last_3     numeric(4,3),   -- 0.000 to 1.000
  session_count       int default 0,
  last_seen_at        timestamptz,
  next_review_at      timestamptz,    -- spaced repetition
  -- Uses ALL session_answers regardless of context
  updated_at          timestamptz default now(),
  unique (child_profile_id, sub_skill, competency_id, bloom_level)
);

alter table mastery_records enable row level security;

create policy "owner_sees_mastery"
  on mastery_records for all
  using (
    child_profile_id in (
      select id from child_profiles
      where owner_profile_id in (
        select id from user_profiles
        where auth_user_id = auth.uid()
      )
    )
  );

create policy "teacher_sees_class_mastery"
  on mastery_records for select
  using (
    child_profile_id in (
      select child_profile_id from class_memberships
      where class_id in (
        select id from classes
        where teacher_profile_id in (
          select id from user_profiles
          where auth_user_id = auth.uid()
        )
      )
    )
  );
```

---

### Table: `age_band_history`
Audit trail of every age band promotion and demotion.

```sql
create table age_band_history (
  id                uuid primary key default gen_random_uuid(),
  child_profile_id  uuid not null references child_profiles(id),
  from_band         text not null,
  to_band           text not null,
  direction         text not null check (direction in ('up','down')),
  trigger_skill     text,
  trigger_session_id uuid,
  reason            text,
  changed_at        timestamptz default now()
);

alter table age_band_history enable row level security;

create policy "owner_sees_band_history"
  on age_band_history for select
  using (
    child_profile_id in (
      select id from child_profiles
      where owner_profile_id in (
        select id from user_profiles
        where auth_user_id = auth.uid()
      )
    )
  );
```

---

### Table: `consent_records`
GDPR consent — one record per consent event per user.

```sql
create table consent_records (
  id                uuid primary key default gen_random_uuid(),
  user_profile_id   uuid not null references user_profiles(id),
  consent_type      text not null
                    check (consent_type in
                      ('essential','analytics','ai_insights',
                       'teacher_full_history')),
  granted           boolean not null,
  consent_version   text not null,       -- e.g. '1.0'
  locale            text not null,       -- language consent given in
  ip_hash           text,               -- hashed, not raw IP
  consented_at      timestamptz default now(),
  withdrawn_at      timestamptz
);

alter table consent_records enable row level security;

create policy "user_manages_own_consent"
  on consent_records for all
  using (
    user_profile_id in (
      select id from user_profiles
      where auth_user_id = auth.uid()
    )
  );
```

---

### Table: `teacher_questions`
Custom questions written by teachers.

```sql
create table teacher_questions (
  id                  uuid primary key default gen_random_uuid(),
  teacher_profile_id  uuid not null references user_profiles(id),
  school_id           uuid references schools(id),
  class_id            uuid references classes(id),
  -- null = available to all teacher's classes
  skill               text not null,
  sub_skill           text,
  bloom_level         text
                      check (bloom_level in
                        ('REMEMBER','UNDERSTAND','APPLY',
                         'ANALYZE','EVALUATE','CREATE')),
  age_band            text,
  scenario_text       text not null,
  choices             jsonb not null,
  -- [{id, text, helpfulness, consequence}]
  is_published        boolean default false,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

alter table teacher_questions enable row level security;

create policy "teacher_manages_own_questions"
  on teacher_questions for all
  using (
    teacher_profile_id in (
      select id from user_profiles
      where auth_user_id = auth.uid()
    )
  );
```

---

### Table: `class_assignments`
Teacher assigns platform or custom content to a class.

```sql
create table class_assignments (
  id                  uuid primary key default gen_random_uuid(),
  class_id            uuid not null references classes(id),
  teacher_profile_id  uuid not null references user_profiles(id),
  title               text not null,
  question_source     text not null
                      check (question_source in
                        ('platform','teacher_custom')),
  question_ids        text[],
  -- platform question IDs or teacher_question IDs
  due_at              timestamptz,
  is_active           boolean default true,
  created_at          timestamptz default now()
);

alter table class_assignments enable row level security;

create policy "teacher_manages_own_assignments"
  on class_assignments for all
  using (
    teacher_profile_id in (
      select id from user_profiles
      where auth_user_id = auth.uid()
    )
  );
```

---

### Table: `demo_sessions`
Local-first demo sessions that may later be migrated.

```sql
create table demo_sessions (
  id                uuid primary key default gen_random_uuid(),
  demo_type         text not null
                    check (demo_type in
                      ('demoKid','demoParent','demoTeacher')),
  local_id          text unique not null,
  -- matches localStorage demo:kid id
  child_nickname    text,
  age_band          text,
  answers           jsonb,
  -- full session_answers array before migration
  insight_generated text,
  migrated_to_profile_id uuid references child_profiles(id),
  -- set when demo converts to real account
  created_at        timestamptz default now(),
  expires_at        timestamptz not null,
  -- 7 days from created_at
  migrated_at       timestamptz
);
-- No RLS — demo sessions are unauthenticated until migration
```

---

### Table: `audit_logs`
Every SystemAdmin action. Immutable.

```sql
create table audit_logs (
  id              uuid primary key default gen_random_uuid(),
  actor_id        uuid not null references user_profiles(id),
  impersonating_id uuid references user_profiles(id),
  -- set if SystemAdmin is impersonating
  action          text not null,
  target_type     text,
  target_id       uuid,
  payload         jsonb,
  ip_hash         text,
  created_at      timestamptz default now()
);

-- Append-only — no update or delete policies
alter table audit_logs enable row level security;

create policy "system_admin_sees_audit_logs"
  on audit_logs for select
  using (
    exists (
      select 1 from user_profiles
      where auth_user_id = auth.uid()
      and 'systemAdmin' = any(roles)
    )
  );
```

---

## 5. RLS Policies Summary

```
GOLDEN RLS RULE:
A query that forgets a WHERE clause cannot leak data.
RLS enforces this at the database level — not the API level.

Every table that contains child data has:
  1. Owner policy    — parent/tutor who created the child profile
  2. Teacher policy  — teacher whose class contains the child
  3. Admin policy    — systemAdmin sees all

session_answers is the most critical:
  Teacher sees class + assigned_homework always
  Teacher sees free_play ONLY if class_memberships.share_full_history = true
  Adaptive engine bypasses RLS via service_role key (server-side only)
```

---

## 6. Dashboard Data Rules

### Parent Dashboard Query
```sql
-- Everything for my children — no filter on context
select sa.*
from session_answers sa
join child_profiles cp on cp.id = sa.child_profile_id
where cp.owner_profile_id = $current_user_profile_id
order by sa.answered_at desc;
```

### Teacher Dashboard Query (default — class only)
```sql
-- Class and assigned content only
select sa.*
from session_answers sa
where sa.class_id = $class_id
and sa.context in ('class', 'assigned_homework');
```

### Teacher Dashboard Query (with full history consent)
```sql
-- All contexts for consented children
select sa.*
from session_answers sa
join class_memberships cm on cm.child_profile_id = sa.child_profile_id
where cm.class_id = $class_id
and cm.share_full_history = true;
-- RLS handles the rest
```

### Adaptive Engine Query (server-side, service_role)
```sql
-- All answers for this child — no context filter
-- Runs server-side only, never from browser
select sa.*
from session_answers sa
where sa.child_profile_id = $child_profile_id
order by sa.answered_at desc
limit 50;
```

---

## 7. Sprint Plans with User Acceptance Criteria

---

### Sprint M0 — Supabase Foundation
**Duration:** Week 1–2
**Goal:** Supabase EU instance live. Firebase removed. All existing flows work.

#### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a developer, all data lives in Supabase EU Frankfurt with zero Firebase dependency. | Supabase project created in EU Frankfurt. Firebase Auth and Firestore removed from codebase. All auth flows use Supabase Auth. | `firebase` package not in `package.json`. Supabase connection string in `.env`. Auth sign-in tested for email, Google, phone. |
| As a parent, I can sign in and access my account exactly as before. | All existing FTUE flows work with Supabase Auth JWT. Parent dashboard loads. Child profiles load. | Full FTUE flow tested end-to-end. Parent dashboard renders. No Firebase SDK calls in network tab. |
| As a developer, Row Level Security prevents any cross-tenant data access. | RLS enabled on all tables. Test: user A cannot query user B's data even with direct Supabase client. | RLS test suite passes: 10 cross-tenant query attempts all return empty/403. |

#### ✅ User Acceptance Criteria

1. Sign in with email → works → JWT from Supabase, not Firebase
2. Sign in with Google → works → Supabase OAuth provider
3. Sign in with phone → works → Supabase OTP
4. Parent views child profile → data loads from Supabase PostgreSQL
5. Open browser DevTools Network tab → zero requests to `firebase.google.com` or `firestore.googleapis.com`
6. Supabase dashboard shows EU Frankfurt as project region
7. RLS test: create two parent accounts → parent A cannot see parent B's child profiles
8. Offline: app loads and shows cached data when Supabase is unreachable
9. Reconnect: SyncQueue flushes pending writes within 30 seconds
10. All Sprint 0 regression tests from `demoRouting.test.ts` still pass

---

### Sprint M1 — Child Profile + Session Answer Schema
**Duration:** Week 3
**Goal:** Every answer from every context writes correctly to `session_answers`. Mastery records update after each session.

#### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a child playing a free play session at home, my answers are recorded with `context: 'free_play'` and `source: 'platform'`. | `session_answers` row written per answer. Fields: `context='free_play'`, `source='platform'`, `class_id=null`. | Integration test: play 3 questions in free play → 3 rows in `session_answers` with correct context. |
| As the adaptive engine, I see all answers for a child regardless of context when deciding the next question. | Server-side query to `session_answers` uses service_role key. Returns all rows for `child_profile_id`. No context filter. | Engine test: child has answers from both `free_play` and `class` → engine sees both → next question reflects combined mastery. |
| As the system, mastery records update after every session using all available history. | `mastery_records` updated via server-side function after `session:completed` event. Uses all `session_answers` not just current session. | Mastery test: child answers 3 correct questions in `free_play` → `mastery_records.accuracy_last_3` updates → age band promotion fires if threshold met. |

#### ✅ User Acceptance Criteria

1. Child plays 3 free play questions → 3 rows in `session_answers` with `context='free_play'`
2. Child plays teacher-assigned homework → rows have `context='assigned_homework'`, `class_id` populated
3. Child plays in class session → rows have `context='class'`, `class_id` populated
4. `mastery_records` updated within 5 seconds of session end
5. Age band promotion: 3 consecutive helpfulness 4–5 on same topic → `child_profiles.age_band` updates → `age_band_history` row written
6. Age band demotion: pattern of low scores → band decreases → `age_band_history` row written with `direction='down'`
7. Adaptive engine next question uses answers from ALL contexts (verified by giving child platform questions at home, then checking class session content adapts accordingly)
8. Parent dashboard shows all answers from all contexts
9. Teacher dashboard shows only class answers by default

---

### Sprint M2 — Class System (Minimum Viable Teacher Module)
**Duration:** Week 4–5
**Goal:** Teacher creates a class. Child joins with a code. Teacher sees class progress. This is the minimum needed to unlock school sales.

#### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a teacher, I create a class and get a 6-character join code. | `classes` row created with unique `join_code`. Code is 6 uppercase alphanumeric characters. Teacher sees code on class setup screen. | Class creation test: POST to create class → `join_code` generated → unique constraint holds → teacher sees code immediately. |
| As a parent, I join my child to a class using the teacher's code. | `class_memberships` row created with `share_full_history=false` (default). Parent shown consent prompt before joining. | Join test: parent enters valid code → consent prompt shown → parent confirms → `class_memberships` row created → teacher sees child in roster. |
| As a teacher, I see each student's current thinking profile and whether they completed this week's content. | Teacher dashboard shows student list with: last session date, current age band, top skill, completion status for any active assignments. | Dashboard test: class with 3 students, each with different session histories → teacher dashboard shows correct data per student. |
| As a child playing freely at home, my home progress is hidden from my teacher unless my parent consents. | `session_answers` with `context='free_play'` not returned by teacher dashboard query unless `class_memberships.share_full_history=true`. | RLS test: child has 5 free_play answers + 3 class answers. Teacher query returns 3 only. Parent enables consent. Teacher query now returns 8. |

#### ✅ User Acceptance Criteria

1. Teacher creates class → 6-character join code generated → code shown on screen
2. Invalid join code entered by parent → clear error message, no crash
3. Valid join code → consent prompt shown to parent → default is NO (class sessions only)
4. Parent accepts with NO → child in class → teacher sees class answers only
5. Parent accepts with YES → child in class → teacher sees all answers including free play
6. Parent changes consent in Settings → teacher dashboard updates within 60 seconds
7. Teacher dashboard: student list loads with last session date and current age band
8. Teacher dashboard: student with no sessions shows "No sessions yet" not a crash
9. Child plays at home (free_play) while in a class → teacher does not see it (default consent=NO)
10. Child plays teacher-assigned homework → appears in teacher dashboard within 60 seconds of completion
11. Class join code works from mobile browser (no app install required)
12. Teacher removes student from class → child profile unaffected, class_membership status='removed'

---

### Sprint M3 — Teacher Content + Assignments
**Duration:** Week 6
**Goal:** Teacher can assign platform questions to the class. Teacher can write simple custom questions.

#### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a teacher, I assign a set of platform EQ questions to my class as homework. | `class_assignments` row created with `question_source='platform'`. Students see assigned questions flagged in their session. | Assignment test: teacher assigns 5 EQ questions → student opens app → sees "Your teacher set these for you" → answers recorded with `context='assigned_homework'`. |
| As a teacher, I write a custom question for my class. | `teacher_questions` row created. Custom question appears in class session when active. Validates: scenario text present, minimum 2 choices, each choice has helpfulness score. | Custom question test: teacher writes question → published → student in class sees it → answer recorded with `source='teacher_custom'`. |
| As a teacher, I see which students completed the assignment and which have not. | Assignment completion tracked per `child_profile_id`. Teacher dashboard shows completion percentage and list of who has/hasn't completed. | Completion test: 5 students, 3 complete assignment → teacher dashboard shows 60% completion, names of incomplete students. |

#### ✅ User Acceptance Criteria

1. Teacher assigns platform questions → students see them in session flagged as teacher-assigned
2. Teacher assigns questions → student completes them → teacher dashboard shows completion within 60 seconds
3. Teacher writes custom question with 2 choices → published → student in class sees it
4. Custom question with no scenario text → validation error, cannot publish
5. Custom question choice without helpfulness score → validation error, cannot publish
6. Teacher assignment completion: all students complete → 100% shown. No students complete → 0% shown.
7. Assigned questions use same Bloom gating as platform questions — teacher cannot assign CREATE-level to ages 3–5
8. Platform questions assigned by teacher still run through SessionEngine (regulation anchor still fires first)

---

### Sprint M4 — Dashboard Reporting + PDF Export
**Duration:** Week 7
**Goal:** Teacher can export one PDF class thinking summary. Parent sees full history timeline. Both get the data they need to have conversations.

#### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As a teacher, I export a one-page PDF "Class Thinking Summary" to share with a headteacher. | PDF contains: class name, date range, number of students, top 3 skills by class, skills needing support, individual student thumbnails (name + top skill + sessions this period). | PDF test: generate PDF for class of 5 → downloads correctly → contains all required sections → renders on mobile and desktop. |
| As a parent, I see my child's full session history timeline with thinking patterns identified. | Parent dashboard shows chronological session list. Each session shows: date, questions answered, skills covered, one insight sentence. Filters: last 7 days / 30 days / all time. | Timeline test: child with 10 sessions across 3 months → all visible → filter by 7 days shows correct subset → insight sentence present on each. |
| As a parent, I receive a conversation starter after each session. | Conversation starters generated from last session's high-helpfulness answers. Shown on parent dashboard after session ends. Phrased as a question, not a statement. | Conversation starter test: child completes session with empathy questions → parent dashboard shows "Ask [Name]: What would you do if a friend felt left out?" or similar. |

#### ✅ User Acceptance Criteria

1. Teacher exports PDF → downloads within 10 seconds → opens correctly in PDF viewer
2. PDF contains all required sections (see story above)
3. PDF shows only class-context data (not free play unless consent given)
4. Parent timeline: all sessions visible, correct dates, correct skills
5. Parent timeline filter: 7 days → shows only last 7 days
6. Conversation starter: appears on parent dashboard within 60 seconds of session end
7. Conversation starter is phrased as a question to ask the child, not a statement about the child
8. Parent sees age band progress: "Alex has grown into a new thinking level 🎉" when promotion fires
9. Age band demotion: parent sees "Alex is exploring a new angle on [skill]" — no shame language
10. Teacher sees age band as: "Ready for more complexity" (up) or "May benefit from support here" (down)

---

### Sprint M5 — Consent Management + GDPR
**Duration:** Week 8
**Goal:** All consent flows are complete, auditable, and GDPR-compliant. EU school data question has a clean answer.

#### User Stories

| Story | Acceptance Criteria | Definition of Done |
|---|---|---|
| As an EU parent, every consent decision I make is recorded with version, locale, and timestamp. | `consent_records` row written for every consent event. Fields: `consent_type`, `granted`, `consent_version`, `locale`, `consented_at`. | Consent test: parent completes FTUE → 3 consent_records rows written (essential, analytics, ai_insights) → all fields populated. |
| As a parent, I can withdraw any consent at any time and the change takes effect immediately. | Withdrawal writes `withdrawn_at` to `consent_records`. Analytics events stop immediately. AI insights hidden. Teacher full history access revoked within 60 seconds. | Withdrawal test: parent withdraws analytics consent → next session answer NOT sent to analytics pipeline → verified in Supabase logs. |
| As a school purchasing manager, I can confirm all student data is stored in the EU. | Supabase project region shows EU Frankfurt. No data leaves EU region. GDPR DPA available on request. | Data residency test: Supabase dashboard shows EU Frankfurt. Network tab shows all API calls to EU endpoint. DPA document available. |

#### ✅ User Acceptance Criteria

1. Parent completes FTUE → 3 consent_records created → all fields populated including locale and version
2. Parent withdraws analytics consent → analytics events stop for subsequent sessions
3. Parent withdraws AI insights consent → AI insights hidden from dashboard immediately
4. Parent withdraws teacher full history consent → teacher loses free_play visibility within 60 seconds
5. All consent prompts shown in user's selected language
6. Consent version recorded matches current policy version in `CURRENT_CONSENT_VERSION` constant
7. Supabase project region confirmed as EU Frankfurt (not US)
8. Zero Firebase/Google API calls in network tab after migration
9. Data deletion request: all rows for a user deleted within 72 hours (GDPR Article 17)
10. SystemAdmin can view consent audit trail for any user in admin panel

---

## 8. Test Specifications

### Critical Test Files Required

```
src/__tests__/
  supabase/
    rls.test.ts                  — cross-tenant data access attempts
    auth.test.ts                 — all sign-in methods
    schema.test.ts               — required fields, constraints
  ftue/
    demoRouting.test.ts          — P0 regression tests (see Sprint 0 ticket)
    consentPersistence.test.ts   — consent before completion
  sessions/
    sessionAnswerContext.test.ts — correct context/source tagging
    masteryUpdate.test.ts        — mastery after session
    ageBandPromotion.test.ts     — promotion and demotion triggers
  classes/
    joinCode.test.ts             — class join flow
    teacherVisibility.test.ts    — teacher sees class only (default)
    consentToggle.test.ts        — share_full_history changes visibility
  dashboard/
    parentSeeAll.test.ts         — parent sees all contexts
    teacherFilteredView.test.ts  — teacher sees filtered view
```

### RLS Test Pattern

```typescript
// rls.test.ts — run all of these, all must return empty or 403

describe('RLS — cross-tenant isolation', () => {
  it('parent A cannot read parent B child profiles', async () => {
    const { data } = await supabaseAsUserA
      .from('child_profiles')
      .select('*')
      .eq('owner_profile_id', userBProfileId);
    expect(data).toHaveLength(0);
  });

  it('teacher cannot read free_play answers without consent', async () => {
    const { data } = await supabaseAsTeacher
      .from('session_answers')
      .select('*')
      .eq('child_profile_id', studentId)
      .eq('context', 'free_play');
    expect(data).toHaveLength(0); // consent is false by default
  });

  it('teacher reads free_play answers after parent consent', async () => {
    await setShareFullHistory(classId, studentId, true);
    const { data } = await supabaseAsTeacher
      .from('session_answers')
      .select('*')
      .eq('child_profile_id', studentId)
      .eq('context', 'free_play');
    expect(data!.length).toBeGreaterThan(0);
  });

  it('org admin A cannot read org B school data', async () => {
    const { data } = await supabaseAsOrgAdminA
      .from('schools')
      .select('*')
      .eq('org_id', orgBId);
    expect(data).toHaveLength(0);
  });
});
```

### Session Answer Context Test Pattern

```typescript
// sessionAnswerContext.test.ts

describe('session_answers context tagging', () => {
  it('free play session tags answers correctly', async () => {
    const answers = await playFreePlaySession(childId, 3);
    answers.forEach(a => {
      expect(a.context).toBe('free_play');
      expect(a.source).toBe('platform');
      expect(a.class_id).toBeNull();
    });
  });

  it('class session tags answers correctly', async () => {
    const answers = await playClassSession(childId, classId, 3);
    answers.forEach(a => {
      expect(a.context).toBe('class');
      expect(a.class_id).toBe(classId);
    });
  });

  it('adaptive engine sees answers from all contexts', async () => {
    await playFreePlaySession(childId, 5);
    await playClassSession(childId, classId, 5);
    const engineHistory = await getEngineHistory(childId); // service_role
    expect(engineHistory).toHaveLength(10); // sees all 10
  });
});
```
