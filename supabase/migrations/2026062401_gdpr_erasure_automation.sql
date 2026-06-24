-- GDPR Art. 17 — automated erasure of soft-deleted accounts after a grace window.
--
-- Soft-delete (deleted_at) is set by the parent-facing account/child delete flows
-- (ftue-account-delete edge function + ApiClient child delete). This migration adds
-- the automated HARD purge that those flows promise but did not previously perform:
--   1. deletion_requests — auditable record of each erasure request + scheduled purge.
--   2. purge_expired_deletions() — hard-deletes records whose grace window elapsed.
--   3. A daily pg_cron schedule that runs the purge (guarded; Supabase ships pg_cron).
--
-- Grace period: 72 hours. Mirrors @pequemente/compliance ERASURE_GRACE_PERIOD_HOURS
-- and the edge function's stated window, letting a parent cancel an accidental
-- deletion before data is irreversibly removed.
--
-- NOTE: deletion_requests.auth_user_id is intentionally NOT a foreign key to
-- auth.users. The account-delete flow removes the auth user immediately, but this
-- erasure record must OUTLIVE the subject so the scheduled purge and the audit
-- trail survive. It is an append-only compliance log, not relational app data.

-- ── 1. deletion_requests ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID NOT NULL,
  profile_id UUID,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  scheduled_purge_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'purged', 'cancelled')),
  reason TEXT,
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_deletion_requests_auth_user
  ON public.deletion_requests(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_deletion_requests_status_due
  ON public.deletion_requests(status, scheduled_purge_at);

ALTER TABLE public.deletion_requests ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'deletion_requests'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.deletion_requests', pol.policyname);
  END LOOP;
END $$;

-- Data subjects may see and create their own erasure requests. Only the service
-- role (the scheduled job + server flows) may change status or delete rows, so a
-- user can never hide or tamper with the audit trail.
CREATE POLICY deletion_requests_select_own ON public.deletion_requests
  FOR SELECT USING (auth_user_id = auth.uid());
CREATE POLICY deletion_requests_insert_own ON public.deletion_requests
  FOR INSERT WITH CHECK (auth_user_id = auth.uid());

GRANT SELECT, INSERT ON public.deletion_requests TO authenticated;

COMMENT ON TABLE public.deletion_requests IS
  'GDPR Art. 17 erasure requests. Hard purge occurs after scheduled_purge_at via purge_expired_deletions(). auth_user_id is deliberately not an FK so the record outlives the deleted subject.';

-- ── 2. purge_expired_deletions() ──────────────────────────────────────────────────
-- Returns the number of profile rows (children + users) permanently removed.
-- mastery_records and age_band_history are removed automatically via ON DELETE CASCADE.
CREATE OR REPLACE FUNCTION public.purge_expired_deletions()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cutoff timestamptz := now() - INTERVAL '72 hours';
  v_children integer := 0;
  v_users integer := 0;
BEGIN
  -- Detach / remove child-linked rows that do NOT cascade. Guarded with
  -- to_regclass so the job stays safe even if a table is absent in an environment.
  IF to_regclass('public.session_answers') IS NOT NULL THEN
    UPDATE session_answers sa
    SET child_profile_id = NULL
    FROM child_profiles cp
    WHERE sa.child_profile_id = cp.id
      AND cp.deleted_at IS NOT NULL
      AND cp.deleted_at < v_cutoff;
  END IF;

  IF to_regclass('public.class_memberships') IS NOT NULL THEN
    DELETE FROM class_memberships cm
    USING child_profiles cp
    WHERE cm.child_profile_id = cp.id
      AND cp.deleted_at IS NOT NULL
      AND cp.deleted_at < v_cutoff;
  END IF;

  -- Hard-delete children whose grace window has elapsed.
  DELETE FROM child_profiles
  WHERE deleted_at IS NOT NULL AND deleted_at < v_cutoff;
  GET DIAGNOSTICS v_children = ROW_COUNT;

  -- Hard-delete user profiles whose grace window has elapsed.
  DELETE FROM user_profiles
  WHERE deleted_at IS NOT NULL AND deleted_at < v_cutoff;
  GET DIAGNOSTICS v_users = ROW_COUNT;

  -- Close out erasure requests whose grace window has elapsed.
  UPDATE deletion_requests
  SET status = 'purged', completed_at = now()
  WHERE status = 'pending' AND scheduled_purge_at <= now();

  RETURN v_children + v_users;
END;
$$;

REVOKE ALL ON FUNCTION public.purge_expired_deletions() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purge_expired_deletions() TO service_role;

COMMENT ON FUNCTION public.purge_expired_deletions() IS
  'GDPR Art. 17 automated hard purge of accounts soft-deleted more than 72h ago. Scheduled via pg_cron.';

-- ── 3. Schedule the purge daily (guarded — requires pg_cron) ──────────────────────
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'purge-expired-deletions') THEN
      PERFORM cron.unschedule('purge-expired-deletions');
    END IF;

    PERFORM cron.schedule(
      'purge-expired-deletions',
      '30 3 * * *',
      'SELECT public.purge_expired_deletions();'
    );
  END IF;
END;
$cron$;
