-- ============================================================
-- 2026062402_auth_sessions_and_windows.sql
-- Device session tracking + free-tier daily session window enforcement.
--
-- These objects back two Vercel serverless functions that referenced them but
-- were never created via migration, so every authed call failed with PostgREST
-- PGRST205 ("Could not find the table ... in the schema cache") and the
-- handlers silently failed-open:
--   * api/register-session.ts  -> public.auth_sessions
--   * api/session-heartbeat.ts -> public.session_windows
--                               -> public.increment_session_minutes() RPC
--
-- SINGLE SOURCE OF TRUTH:
--   * public.session_windows is the canonical cross-device daily minute counter
--     for the free-tier limit. Client localStorage (playtimeLimit) is a
--     cache/offline bridge only, never authoritative.
--   * public.auth_sessions is the canonical device-session registry used to
--     enforce the free-tier single-device rule (invalidated_at).
--
-- DAY BOUNDARY: UTC date (matches api/session-heartbeat.ts which derives
-- `today` from new Date().toISOString().split('T')[0]).
--
-- ACCESS MODEL: WRITES happen ONLY through Vercel serverless functions using
-- the Supabase service_role key (createSupabaseAdminClient), which bypasses
-- RLS. Clients (authenticated anon-key) get a read-only "see own rows" policy
-- so they can render remaining time and detect session invalidation. No client
-- INSERT/UPDATE/DELETE policy is defined, so client writes are denied.
-- ============================================================

-- ── auth_sessions (device tracking) ─────────────────────────
-- One row per login/device. For free users, register-session.ts sets
-- invalidated_at on all prior active rows (single-device rule). The client
-- watches its own rows and signs itself out when its session is invalidated.
CREATE TABLE IF NOT EXISTS public.auth_sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_profile_id UUID NOT NULL
    REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  device_hint     TEXT,
  last_active_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  invalidated_at  TIMESTAMPTZ
);

-- Fast lookup of a profile's currently-active sessions (the set invalidated on
-- a new free-tier login, and polled by the client for self-sign-out).
CREATE INDEX IF NOT EXISTS idx_auth_sessions_active
  ON public.auth_sessions(user_profile_id)
  WHERE invalidated_at IS NULL;

-- ── session_windows (free-tier daily minutes) ───────────────
-- One row per (profile, UTC date). Free users: minutes_used is incremented
-- atomically by the increment_session_minutes RPC. Premium users: the row is
-- only touched (last_active_at) and the limit is not enforced.
CREATE TABLE IF NOT EXISTS public.session_windows (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_profile_id UUID NOT NULL
    REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  date            DATE NOT NULL DEFAULT CURRENT_DATE,
  minutes_used    INT NOT NULL DEFAULT 0,
  last_active_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_profile_id, date)
);

CREATE INDEX IF NOT EXISTS idx_session_windows_profile_date
  ON public.session_windows(user_profile_id, date);

-- ── increment_session_minutes RPC (atomic) ──────────────────
-- Atomically upsert today's window and increment minutes_used by 1 (one call
-- per heartbeat == one minute). SECURITY DEFINER so it can write under RLS;
-- callable only by service_role (see REVOKE/GRANT below). Returns the new
-- minutes_used so the handler can compute limitReached without a second read.
CREATE OR REPLACE FUNCTION public.increment_session_minutes(
  p_user_profile_id UUID,
  p_date DATE
)
RETURNS TABLE (minutes_used INT)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  INSERT INTO public.session_windows (user_profile_id, date, minutes_used, last_active_at)
  VALUES (p_user_profile_id, p_date, 1, NOW())
  ON CONFLICT (user_profile_id, date)
  DO UPDATE SET
    minutes_used   = public.session_windows.minutes_used + 1,
    last_active_at = NOW()
  RETURNING public.session_windows.minutes_used;
$$;

-- ── RLS ─────────────────────────────────────────────────────
ALTER TABLE public.auth_sessions   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_windows ENABLE ROW LEVEL SECURITY;

-- Idempotent: drop any pre-existing policies before recreating so re-running
-- the migration cannot leave stale/duplicate policies behind.
DO $$
DECLARE
  policy_record record;
  target_table text;
BEGIN
  FOREACH target_table IN ARRAY ARRAY['auth_sessions', 'session_windows']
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

-- Read-only "see own rows" for the authenticated owner. Writes have no policy
-- and therefore go only through the service_role key in the serverless layer.
CREATE POLICY "auth_sessions_select_own"
  ON public.auth_sessions FOR SELECT
  USING (
    user_profile_id = (
      SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()
    )
  );

CREATE POLICY "session_windows_select_own"
  ON public.session_windows FOR SELECT
  USING (
    user_profile_id = (
      SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()
    )
  );

-- Defence in depth: deny client write privileges at the GRANT layer too, and
-- lock the SECURITY DEFINER RPC to service_role only (it would otherwise be
-- EXECUTE-able by PUBLIC by default).
REVOKE INSERT, UPDATE, DELETE ON public.auth_sessions, public.session_windows
  FROM anon, authenticated;

REVOKE ALL ON FUNCTION public.increment_session_minutes(UUID, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_session_minutes(UUID, DATE) TO service_role;

COMMENT ON TABLE public.auth_sessions IS 'Device session registry. Canonical source for the free-tier single-device rule (invalidated_at). Writes service-role only; owner read-only via RLS.';
COMMENT ON TABLE public.session_windows IS 'Canonical cross-device free-tier daily minute counter (UTC date). localStorage playtime is a cache only. Writes service-role only; owner read-only via RLS.';
COMMENT ON FUNCTION public.increment_session_minutes(UUID, DATE) IS 'Atomic upsert+increment of today''s session window. SECURITY DEFINER, service_role only. Returns new minutes_used.';
