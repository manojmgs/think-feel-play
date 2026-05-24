-- ============================================================
-- 2026052201_demo_analytics.sql
-- Public demo analytics + cross-device demo restore tables
-- ============================================================

CREATE TABLE IF NOT EXISTS public.demo_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token text NOT NULL UNIQUE,
  child_nickname text NOT NULL,
  age_band text NOT NULL CHECK (age_band IN ('3-5', '5-7', '8-10', '11-13', '14-17')),
  cross_device_consent boolean NOT NULL DEFAULT false,
  marketing_consent boolean NOT NULL DEFAULT false,
  country_code text,
  device_type text NOT NULL DEFAULT 'unknown' CHECK (device_type IN ('mobile', 'tablet', 'desktop', 'unknown')),
  language text NOT NULL DEFAULT 'en',
  demo_type text NOT NULL DEFAULT 'kid' CHECK (demo_type IN ('kid', 'parent', 'teacher')),
  questions_answered integer NOT NULL DEFAULT 0,
  skills_explored text[] NOT NULL DEFAULT '{}',
  reached_insight boolean NOT NULL DEFAULT false,
  reached_conversion boolean NOT NULL DEFAULT false,
  converted boolean NOT NULL DEFAULT false,
  duration_seconds integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_demo_analytics_created_at
  ON public.demo_analytics(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_demo_analytics_demo_type
  ON public.demo_analytics(demo_type);

CREATE INDEX IF NOT EXISTS idx_demo_analytics_converted
  ON public.demo_analytics(converted);

ALTER TABLE IF EXISTS public.demo_analytics
  ADD COLUMN IF NOT EXISTS session_token text,
  ADD COLUMN IF NOT EXISTS child_nickname text,
  ADD COLUMN IF NOT EXISTS age_band text,
  ADD COLUMN IF NOT EXISTS cross_device_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS marketing_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS country_code text,
  ADD COLUMN IF NOT EXISTS device_type text NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS demo_type text NOT NULL DEFAULT 'kid',
  ADD COLUMN IF NOT EXISTS questions_answered integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS skills_explored text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS reached_insight boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS reached_conversion boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS converted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS duration_seconds integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE IF NOT EXISTS public.demo_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  analytics_id uuid REFERENCES public.demo_analytics(id) ON DELETE SET NULL,
  email text NOT NULL,
  session_token text NOT NULL UNIQUE,
  child_nickname text NOT NULL,
  age_band text NOT NULL CHECK (age_band IN ('3-5', '5-7', '8-10', '11-13', '14-17')),
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  questions_answered integer NOT NULL DEFAULT 0,
  insight_generated text,
  cross_device_consent boolean NOT NULL DEFAULT false,
  marketing_consent boolean NOT NULL DEFAULT false,
  country_code text,
  device_type text NOT NULL DEFAULT 'unknown' CHECK (device_type IN ('mobile', 'tablet', 'desktop', 'unknown')),
  language text NOT NULL DEFAULT 'en',
  demo_type text NOT NULL DEFAULT 'kid' CHECK (demo_type IN ('kid', 'parent', 'teacher')),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  migrated_to_profile_id uuid,
  migrated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_demo_sessions_email UNIQUE (email)
);

CREATE INDEX IF NOT EXISTS idx_demo_sessions_expires_at
  ON public.demo_sessions(expires_at DESC);

CREATE INDEX IF NOT EXISTS idx_demo_sessions_migrated_at
  ON public.demo_sessions(migrated_at);

ALTER TABLE IF EXISTS public.demo_sessions
  ADD COLUMN IF NOT EXISTS analytics_id uuid,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS session_token text,
  ADD COLUMN IF NOT EXISTS child_nickname text,
  ADD COLUMN IF NOT EXISTS age_band text,
  ADD COLUMN IF NOT EXISTS answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS questions_answered integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS insight_generated text,
  ADD COLUMN IF NOT EXISTS cross_device_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS marketing_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS country_code text,
  ADD COLUMN IF NOT EXISTS device_type text NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS demo_type text NOT NULL DEFAULT 'kid',
  ADD COLUMN IF NOT EXISTS expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  ADD COLUMN IF NOT EXISTS migrated_to_profile_id uuid,
  ADD COLUMN IF NOT EXISTS migrated_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_demo_sessions_email
  ON public.demo_sessions(email);

COMMENT ON TABLE public.demo_analytics IS 'Anonymous-ish public demo telemetry for unauthenticated demo flows. No IP address is stored.';
COMMENT ON TABLE public.demo_sessions IS 'Cross-device restore rows for demo users who explicitly provide an email address.';
COMMENT ON COLUMN public.demo_sessions.answers IS 'Append-only JSON array of lightweight answer payloads for demo restore and later migration.';
COMMENT ON COLUMN public.demo_sessions.migrated_to_profile_id IS 'Real child profile UUID once a demo converts into a cloud account.';

