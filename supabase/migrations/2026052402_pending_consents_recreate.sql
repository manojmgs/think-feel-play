-- ============================================================
-- 2026052401_parent_consent.sql
-- Parent consent capture and linking migration.
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists pending_consents (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  consent_data jsonb not null,
  created_at timestamptz default now(),
  expires_at timestamptz default now() + interval '48 hours',
  linked_user_id uuid references user_profiles(id)
);

create unique index if not exists uq_pending_consents_email
  on pending_consents(email);

alter table pending_consents enable row level security;

create policy "anon_insert_pending_consent"
  on pending_consents
  for insert to anon
  with check (true);

create policy "authenticated_read_own_pending_consent"
  on pending_consents
  for select to authenticated
  using (
    linked_user_id = (
      select id from user_profiles
      where auth_user_id = auth.uid()
    )
  );


