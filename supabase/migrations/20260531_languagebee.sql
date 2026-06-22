-- ============================================================
-- 20260531_languagebee.sql
-- LanguageBee migration: schedules, sessions, mastery, custom words, assignments.
-- ============================================================

create table if not exists word_schedules (
  id uuid primary key default gen_random_uuid(),
  child_profile_id uuid not null references child_profiles(id) on delete cascade,
  word text not null,
  language text not null default 'en',
  next_due_at timestamptz,
  interval_days int default 1,
  ease_factor numeric default 2.5,
  repetitions int default 0,
  created_at timestamptz default now(),
  unique (child_profile_id, word, language)
);

create index if not exists word_schedules_child_due_idx
  on word_schedules (child_profile_id, next_due_at);

create table if not exists languagebee_sessions (
  id uuid primary key default gen_random_uuid(),
  child_profile_id uuid not null references child_profiles(id),
  words_practiced text[] not null default '{}',
  words_correct text[] not null default '{}',
  duration_seconds int,
  created_at timestamptz default now()
);

create index if not exists languagebee_sessions_child_created_idx
  on languagebee_sessions (child_profile_id, created_at desc);

create table if not exists word_mastery (
  id uuid primary key default gen_random_uuid(),
  child_profile_id uuid not null references child_profiles(id) on delete cascade,
  word text not null,
  language text not null default 'en',
  mastery_level int default 0,
  last_seen_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (child_profile_id, word, language)
);

create index if not exists word_mastery_child_level_idx
  on word_mastery (child_profile_id, mastery_level desc, last_seen_at desc);

create table if not exists parent_custom_words (
  id uuid primary key default gen_random_uuid(),
  user_profile_id uuid not null references user_profiles(id) on delete cascade,
  word text not null,
  language text not null default 'en',
  definition text,
  created_at timestamptz default now()
);

create index if not exists parent_custom_words_user_language_idx
  on parent_custom_words (user_profile_id, language, created_at desc);

create table if not exists teacher_word_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_profile_id uuid not null references user_profiles(id),
  class_id uuid references classes(id),
  word_list text[] not null default '{}',
  due_date timestamptz,
  progress jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create index if not exists teacher_word_assignments_teacher_created_idx
  on teacher_word_assignments (teacher_profile_id, created_at desc);

alter table if exists word_schedules enable row level security;
alter table if exists languagebee_sessions enable row level security;
alter table if exists word_mastery enable row level security;
alter table if exists parent_custom_words enable row level security;
alter table if exists teacher_word_assignments enable row level security;

-- -----------------------------------------------------------------------------
-- Shared ownership predicates
-- -----------------------------------------------------------------------------

-- word_schedules

drop policy if exists word_schedules_manage_own_children on word_schedules;
create policy word_schedules_manage_own_children
  on word_schedules
  for all
  using (
    exists (
      select 1
      from child_profiles cp
      join user_profiles up on up.id = cp.owner_profile_id
      where cp.id = word_schedules.child_profile_id
        and up.auth_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from child_profiles cp
      join user_profiles up on up.id = cp.owner_profile_id
      where cp.id = word_schedules.child_profile_id
        and up.auth_user_id = auth.uid()
    )
  );

-- languagebee_sessions

drop policy if exists languagebee_sessions_manage_own_children on languagebee_sessions;
create policy languagebee_sessions_manage_own_children
  on languagebee_sessions
  for all
  using (
    exists (
      select 1
      from child_profiles cp
      join user_profiles up on up.id = cp.owner_profile_id
      where cp.id = languagebee_sessions.child_profile_id
        and up.auth_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from child_profiles cp
      join user_profiles up on up.id = cp.owner_profile_id
      where cp.id = languagebee_sessions.child_profile_id
        and up.auth_user_id = auth.uid()
    )
  );

-- word_mastery

drop policy if exists word_mastery_manage_own_children on word_mastery;
create policy word_mastery_manage_own_children
  on word_mastery
  for all
  using (
    exists (
      select 1
      from child_profiles cp
      join user_profiles up on up.id = cp.owner_profile_id
      where cp.id = word_mastery.child_profile_id
        and up.auth_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from child_profiles cp
      join user_profiles up on up.id = cp.owner_profile_id
      where cp.id = word_mastery.child_profile_id
        and up.auth_user_id = auth.uid()
    )
  );

-- parent_custom_words

drop policy if exists parent_custom_words_manage_own on parent_custom_words;
create policy parent_custom_words_manage_own
  on parent_custom_words
  for all
  using (
    user_profile_id = (
      select id
      from user_profiles
      where auth_user_id = auth.uid()
    )
  )
  with check (
    user_profile_id = (
      select id
      from user_profiles
      where auth_user_id = auth.uid()
    )
  );

-- teacher_word_assignments

drop policy if exists teacher_word_assignments_manage_own_teacher on teacher_word_assignments;
create policy teacher_word_assignments_manage_own_teacher
  on teacher_word_assignments
  for all
  using (
    teacher_profile_id = (
      select id
      from user_profiles
      where auth_user_id = auth.uid()
        and (
          active_role = 'teacher'
          or 'teacher' = any(coalesce(roles, array[]::text[]))
        )
    )
  )
  with check (
    teacher_profile_id = (
      select id
      from user_profiles
      where auth_user_id = auth.uid()
        and (
          active_role = 'teacher'
          or 'teacher' = any(coalesce(roles, array[]::text[]))
        )
    )
  );

