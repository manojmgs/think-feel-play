-- ============================================================
-- 2026092701_languagebee_skill_evidence.sql
-- LanguageBee per-skill CEFR evidence (decisions D3/D4/D13).
--
-- Append-only proof records; NO free child text (data minimisation).
-- Writes go only through the authenticated Vercel function
-- /api/languagebee-evidence (service role, ownership-checked);
-- parents may read their own children's rows via RLS.
-- Region: EU Frankfurt. Child deletion cascades (GDPR erasure).
-- ============================================================

create table if not exists languagebee_skill_evidence (
  id uuid primary key,
  child_profile_id uuid not null references child_profiles(id) on delete cascade,
  target_language text not null,
  skill text not null check (skill in (
    'listening', 'reading',
    'spokenProduction', 'writtenProduction',
    'spokenInteraction', 'writtenInteraction',
    'mediatingTexts', 'mediatingCommunication'
  )),
  cefr_level text not null check (cefr_level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  task_id text not null,
  content_id text not null,
  session_id text not null,
  purpose text not null check (purpose in ('practice', 'placement', 'retentionCheck')),
  quality_rank smallint not null check (quality_rank between 0 and 3),
  assisted boolean not null,
  scorer text not null check (scorer in ('rules', 'meaningCheck', 'adult')),
  age_band text not null check (age_band in ('3-5', '6-7', '8-10', '11-13', '14-18')),
  bloom_level text not null check (bloom_level in (
    'REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'
  )),
  task_length text not null check (task_length in ('standard', 'extended')),
  occurred_at timestamptz not null,
  local_day date not null,
  created_at timestamptz not null default now()
);

create index if not exists languagebee_skill_evidence_child_lang_time_idx
  on languagebee_skill_evidence (child_profile_id, target_language, occurred_at);

alter table if exists languagebee_skill_evidence enable row level security;

-- Parents read their own children's evidence. No client insert/update/delete
-- policy: writes are server-only (service role) after ownership checks.
drop policy if exists languagebee_skill_evidence_read_own_children on languagebee_skill_evidence;
create policy languagebee_skill_evidence_read_own_children
  on languagebee_skill_evidence
  for select
  using (
    exists (
      select 1
      from child_profiles cp
      join user_profiles up on up.id = cp.owner_profile_id
      where cp.id = languagebee_skill_evidence.child_profile_id
        and up.auth_user_id = auth.uid()
    )
  );
