-- ============================================================
-- 2026061302_ftue_ensure_objects.sql
-- Ensure email_exists_for_ftue RPC and pending_consents table exist.
-- (Idempotent: safe to run multiple times)
-- ============================================================

-- ============================================================
-- 1. Ensure pending_consents table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.pending_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  consent_data jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '48 hours'),
  linked_user_id uuid REFERENCES public.user_profiles(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_pending_consents_email
  ON public.pending_consents(email);

ALTER TABLE public.pending_consents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS anon_insert_pending_consent ON public.pending_consents;
CREATE POLICY anon_insert_pending_consent
  ON public.pending_consents
  FOR INSERT TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS authenticated_read_own_pending_consent ON public.pending_consents;
CREATE POLICY authenticated_read_own_pending_consent
  ON public.pending_consents
  FOR SELECT TO authenticated
  USING (
    linked_user_id = (
      SELECT id FROM public.user_profiles
      WHERE auth_user_id = auth.uid()
    )
  );

-- ============================================================
-- 2. Ensure email_exists_for_ftue RPC
-- ============================================================
CREATE OR REPLACE FUNCTION public.email_exists_for_ftue(p_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_email text := lower(trim(coalesce(p_email, '')));
BEGIN
  IF v_email = '' THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM auth.users au
    WHERE lower(coalesce(au.email, '')) = v_email
  )
  OR EXISTS (
    SELECT 1
    FROM public.user_profiles up
    WHERE lower(coalesce(up.email, '')) = v_email
  );
END;
$$;

REVOKE ALL ON FUNCTION public.email_exists_for_ftue(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.email_exists_for_ftue(text) TO anon;
GRANT EXECUTE ON FUNCTION public.email_exists_for_ftue(text) TO authenticated;

