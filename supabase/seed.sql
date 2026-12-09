-- Local QA seed only. Supabase CLI runs this after local migrations.
-- It is intentionally not part of any production deployment script.

BEGIN;

INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  created_at,
  updated_at,
  last_sign_in_at
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000001',
  'authenticated',
  'authenticated',
  'qa-parent@pequemente.local',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyekQZs7fOVeHiK0OjRUupXJhcUYesHj4a',
  '2026-01-15 12:00:00+00',
  '',
  '',
  '',
  '',
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"display_name":"QA Parent","local_qa":true}'::jsonb,
  FALSE,
  '2026-01-15 12:00:00+00',
  NOW(),
  '2026-01-15 12:00:00+00'
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  encrypted_password = EXCLUDED.encrypted_password,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data,
  email_confirmed_at = EXCLUDED.email_confirmed_at,
  updated_at = NOW();

INSERT INTO auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
VALUES (
  '10000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000001',
  '{"sub":"00000000-0000-4000-8000-000000000001","email":"qa-parent@pequemente.local","email_verified":true}'::jsonb,
  'email',
  '2026-01-15 12:00:00+00',
  '2026-01-15 12:00:00+00',
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  identity_data = EXCLUDED.identity_data,
  provider = EXCLUDED.provider,
  provider_id = EXCLUDED.provider_id,
  updated_at = NOW();

INSERT INTO public.user_profiles (
  id,
  auth_user_id,
  roles,
  active_role,
  subscription_status,
  subscription_plan,
  display_name,
  email,
  preferred_language,
  ai_insights_enabled
)
VALUES (
  '10000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000001',
  ARRAY['parent']::text[],
  'parent',
  'free',
  'free',
  'QA Parent',
  'qa-parent@pequemente.local',
  'en',
  FALSE
)
ON CONFLICT (id) DO UPDATE SET
  auth_user_id = EXCLUDED.auth_user_id,
  roles = EXCLUDED.roles,
  active_role = EXCLUDED.active_role,
  display_name = EXCLUDED.display_name,
  email = EXCLUDED.email,
  deleted_at = NULL,
  updated_at = NOW();

INSERT INTO public.child_profiles (
  id,
  owner_profile_id,
  nickname,
  age_band,
  date_of_birth,
  avatar_url,
  preferred_language,
  current_bloom_level,
  created_from,
  client_action_id
)
VALUES
  (
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001',
    'Maya',
    '8-10',
    '2018-06-15',
    'maya',
    'en',
    'UNDERSTAND',
    'ftue',
    'local-qa-maya'
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000001',
    'Leo',
    '8-10',
    '2017-03-22',
    'leo',
    'es',
    'UNDERSTAND',
    'parent-dashboard',
    'local-qa-leo'
  )
ON CONFLICT (id) DO UPDATE SET
  owner_profile_id = EXCLUDED.owner_profile_id,
  nickname = EXCLUDED.nickname,
  age_band = EXCLUDED.age_band,
  date_of_birth = EXCLUDED.date_of_birth,
  avatar_url = EXCLUDED.avatar_url,
  preferred_language = EXCLUDED.preferred_language,
  current_bloom_level = EXCLUDED.current_bloom_level,
  deleted_at = NULL;

INSERT INTO public.ftue_state (
  id,
  auth_user_id,
  role,
  language,
  completed_at,
  parent_email,
  parent_name,
  parent_pin_set,
  parent_consent_version,
  sync_status
)
VALUES (
  '30000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000001',
  'parent',
  'en',
  '2026-01-15 12:00:00+00',
  'qa-parent@pequemente.local',
  'QA Parent',
  TRUE,
  '1.0',
  'synced'
)
ON CONFLICT (id) DO UPDATE SET
  completed_at = EXCLUDED.completed_at,
  parent_pin_set = TRUE,
  parent_consent_version = EXCLUDED.parent_consent_version,
  sync_status = EXCLUDED.sync_status,
  updated_at = NOW();

INSERT INTO public.consent_records (
  id,
  auth_user_id,
  persona_role,
  consent_type,
  consent_version,
  accepted,
  accepted_at,
  given_in_ftue
)
VALUES (
  '40000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000001',
  'parent',
  'essential',
  '1.0',
  TRUE,
  '2026-01-15 12:00:00+00',
  TRUE
)
ON CONFLICT (auth_user_id, consent_type, persona_role) DO UPDATE SET
  consent_version = EXCLUDED.consent_version,
  accepted = TRUE,
  rejected_at = NULL,
  accepted_at = EXCLUDED.accepted_at,
  given_in_ftue = TRUE,
  updated_at = NOW();

INSERT INTO public.consent_audit_log (
  id,
  auth_user_id,
  persona_role,
  consent_type,
  consent_version,
  accepted,
  given_in_ftue,
  locale,
  recorded_at
)
VALUES (
  '40000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000001',
  'parent',
  'essential',
  '1.0',
  TRUE,
  TRUE,
  'en',
  '2026-01-15 12:00:00+00'
)
ON CONFLICT (id) DO UPDATE SET
  consent_version = EXCLUDED.consent_version,
  accepted = TRUE,
  recorded_at = EXCLUDED.recorded_at;

INSERT INTO public.parent_pins (
  id,
  user_profile_id,
  pin_kdf
)
VALUES (
  '50000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000001',
  'pbkdf2-sha256$210000$XQ6nDi+Wx+XQC94/z1/C+Q==$U3yCBJcwDXBXaON1MALNP+aS9/IkZNk0AwLVZWtBgfs='
)
ON CONFLICT (user_profile_id) DO UPDATE SET
  pin_kdf = EXCLUDED.pin_kdf,
  updated_at = NOW();

COMMIT;
