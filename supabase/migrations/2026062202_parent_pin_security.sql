-- ============================================================
-- 2026062202_parent_pin_security.sql
-- Parent PIN gate + security-question recovery storage.
--
-- These tables back api/parent-pin.ts. They were referenced by the API but
-- never created via migration, so every authed parent-pin call (status/set/
-- verify/recovery) failed with PostgREST PGRST205 ("Could not find the table
-- 'public.parent_pins' in the schema cache") -> opaque HTTP 500.
--
-- ACCESS MODEL: these tables are written/read ONLY by Vercel serverless
-- functions using the Supabase service_role key (createSupabaseAdminClient).
-- service_role bypasses RLS. We therefore ENABLE RLS with NO policies, which
-- denies every anon/authenticated client by default (defence in depth: even if
-- the anon key leaked, PIN hashes stay unreadable). This satisfies the
-- "RLS enabled on every table" rule while keeping secrets server-only.
-- ============================================================

-- ── parent_pins ─────────────────────────────────────────────
-- One row per parent profile. Stores the bcrypt-peppered PIN KDF and an
-- optional security question (id + bcrypt-peppered answer hash) for recovery.
CREATE TABLE IF NOT EXISTS public.parent_pins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_profile_id UUID NOT NULL UNIQUE
    REFERENCES public.user_profiles(id) ON DELETE CASCADE,

  -- bcrypt(pin + PARENT_PIN_PEPPER). Never the raw PIN.
  pin_kdf TEXT,

  -- Optional security-question recovery (nullable until configured).
  security_question_id INT,
  security_question_hash TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── pin_verify_attempts ─────────────────────────────────────
-- Append-only rate-limit log. countRecentAttempts() counts rows in the last
-- 15 minutes; >= 20 triggers a 429. One row per verify attempt.
CREATE TABLE IF NOT EXISTS public.pin_verify_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_profile_id UUID NOT NULL
    REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pin_verify_attempts_profile_time
  ON public.pin_verify_attempts(user_profile_id, attempt_at);

-- ── pin_recovery_sessions ───────────────────────────────────
-- Short-lived (15 min) recovery flow. `id` is supplied by the API
-- (crypto.randomUUID()). proof_token_hash is set after the security answer is
-- verified; consumed_at marks single use.
CREATE TABLE IF NOT EXISTS public.pin_recovery_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_profile_id UUID NOT NULL
    REFERENCES public.user_profiles(id) ON DELETE CASCADE,

  method VARCHAR(20) NOT NULL CHECK (method IN ('security_qa', 'email_link')),

  proof_token_hash TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  verified_at TIMESTAMPTZ,
  consumed_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pin_recovery_sessions_profile
  ON public.pin_recovery_sessions(user_profile_id);
CREATE INDEX IF NOT EXISTS idx_pin_recovery_sessions_active
  ON public.pin_recovery_sessions(user_profile_id, expires_at)
  WHERE consumed_at IS NULL;

-- ── RLS: enable, deny-by-default (service_role only) ────────
ALTER TABLE public.parent_pins            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pin_verify_attempts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pin_recovery_sessions  ENABLE ROW LEVEL SECURITY;

-- Drop any pre-existing policies so re-running this migration is idempotent and
-- the deny-by-default posture cannot be weakened by stale policies.
DO $$
DECLARE
  policy_record record;
  target_table text;
BEGIN
  FOREACH target_table IN ARRAY ARRAY['parent_pins', 'pin_verify_attempts', 'pin_recovery_sessions']
  LOOP
    FOR policy_record IN
      SELECT policyname
      FROM pg_policies
      WHERE schemaname = 'public' AND tablename = target_table
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', policy_record.policyname, target_table);
    END LOOP;
  END LOOP;
END $$;

-- Explicitly revoke direct table access from client roles. With RLS on and no
-- policies, these tables are reachable only through the service_role key used
-- by the serverless PIN handler.
REVOKE ALL ON public.parent_pins,
              public.pin_verify_attempts,
              public.pin_recovery_sessions
  FROM anon, authenticated;

COMMENT ON TABLE public.parent_pins IS 'Parent PIN gate: bcrypt-peppered PIN KDF + optional security-question recovery. Service-role access only (RLS on, no policies).';
COMMENT ON TABLE public.pin_verify_attempts IS 'Append-only PIN verify attempt log for rate limiting (15 min / 20 attempts). Service-role access only.';
COMMENT ON TABLE public.pin_recovery_sessions IS 'Short-lived PIN recovery sessions (15 min, single-use proof token). Service-role access only.';
COMMENT ON COLUMN public.parent_pins.pin_kdf IS 'bcrypt(pin + PARENT_PIN_PEPPER). Never store the raw PIN.';
COMMENT ON COLUMN public.parent_pins.security_question_hash IS 'bcrypt(answer + PARENT_PIN_PEPPER). Nullable until configured.';
