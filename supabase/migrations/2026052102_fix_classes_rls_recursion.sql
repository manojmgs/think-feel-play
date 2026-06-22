-- ============================================================
-- 20260521_fix_classes_rls_recursion.sql
--
-- ROOT CAUSE:
--   PostgreSQL error "infinite recursion detected in policy for relation 'classes'"
--   occurs when session_answers INSERT triggers an RLS check that queries the
--   `classes` table, and the `classes` RLS policies in turn query `session_answers`
--   (or any table whose policy queries `classes` again), creating a cycle.
--
-- SOLUTION:
--   1. Create SECURITY DEFINER helper functions that evaluate auth checks with
--      the postgres role — bypassing RLS on the inner query, breaking the cycle.
--   2. Drop all existing policies on `classes` and `session_answers`.
--   3. Recreate clean, non-recursive policies using the helper functions.
--
-- IDEMPOTENT: safe to run multiple times.
-- ============================================================

-- ── Step 1: SECURITY DEFINER helpers ────────────────────────────────────────
-- These run as the postgres/superuser role, bypassing RLS on internal queries.
-- This is the standard Supabase-recommended pattern to break RLS recursion.

CREATE OR REPLACE FUNCTION public.get_auth_user_profile_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT id
  FROM public.user_profiles
  WHERE auth_user_id = auth.uid()
  LIMIT 1;
$$;

-- Grant execute to all authenticated users and anon (needed for RLS policy evaluation)
GRANT EXECUTE ON FUNCTION public.get_auth_user_profile_id() TO authenticated, anon;

CREATE OR REPLACE FUNCTION public.get_child_profile_ids_for_current_user()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT id
  FROM public.child_profiles
  WHERE owner_profile_id = public.get_auth_user_profile_id()
    AND deleted_at IS NULL;
$$;

GRANT EXECUTE ON FUNCTION public.get_child_profile_ids_for_current_user() TO authenticated;

CREATE OR REPLACE FUNCTION public.current_user_is_teacher_of_class(p_class_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.classes
    WHERE id = p_class_id
      AND teacher_profile_id = public.get_auth_user_profile_id()
  );
$$;

GRANT EXECUTE ON FUNCTION public.current_user_is_teacher_of_class(uuid) TO authenticated;

-- ── Step 2: Fix `classes` table — drop all existing policies ────────────────
-- Dynamically drop every policy on `classes` regardless of name.
-- This handles policies created before this migration was written.

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'classes'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.classes', pol.policyname);
  END LOOP;
END;
$$;

-- Disable + re-enable RLS to clear any cached state
ALTER TABLE IF EXISTS public.classes DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.classes ENABLE ROW LEVEL SECURITY;

-- ── Step 3: Recreate `classes` policies using SECURITY DEFINER helpers ──────
-- All subqueries now go through get_auth_user_profile_id() which runs as
-- postgres role — no RLS evaluation inside the helper, no recursion.

-- Teachers can see their own classes
CREATE POLICY "classes_teacher_select"
  ON public.classes
  FOR SELECT
  USING (
    teacher_profile_id = public.get_auth_user_profile_id()
  );

-- Teachers can create classes
CREATE POLICY "classes_teacher_insert"
  ON public.classes
  FOR INSERT
  WITH CHECK (
    teacher_profile_id = public.get_auth_user_profile_id()
  );

-- Teachers can update their own classes
CREATE POLICY "classes_teacher_update"
  ON public.classes
  FOR UPDATE
  USING (teacher_profile_id = public.get_auth_user_profile_id())
  WITH CHECK (teacher_profile_id = public.get_auth_user_profile_id());

-- Teachers can delete their own classes
CREATE POLICY "classes_teacher_delete"
  ON public.classes
  FOR DELETE
  USING (teacher_profile_id = public.get_auth_user_profile_id());

-- Admins can do anything
CREATE POLICY "classes_admin_all"
  ON public.classes
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM public.user_profiles
      WHERE auth_user_id = auth.uid()
        AND (
          active_role IN ('systemAdmin', 'admin', 'orgAdmin', 'schoolAdmin')
          OR 'systemAdmin' = ANY(COALESCE(roles, ARRAY[]::text[]))
          OR 'admin' = ANY(COALESCE(roles, ARRAY[]::text[]))
        )
    )
  );

-- ── Step 4: Fix `session_answers` — drop all existing policies ──────────────
-- The existing policies may reference `classes`, creating the cycle.
-- We rebuild them to only reference `child_profiles` (which does NOT reference
-- `session_answers` or `classes` recursively).

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'session_answers'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.session_answers', pol.policyname);
  END LOOP;
END;
$$;

ALTER TABLE IF EXISTS public.session_answers DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.session_answers ENABLE ROW LEVEL SECURITY;

-- ── Step 5: Recreate `session_answers` policies ──────────────────────────────
-- INSERT: parent/teacher can insert answers for their child profiles.
--         class_id is nullable (NULL for free_play) — allowed without class check.
--         The class check is done server-side in ApiClient.sessions.answer().
CREATE POLICY "session_answers_owner_insert"
  ON public.session_answers
  FOR INSERT
  WITH CHECK (
    -- Allow NULL child_profile_id (GDPR-anonymised records from 2026051701 migration)
    child_profile_id IS NULL
    OR child_profile_id IN (
      SELECT public.get_child_profile_ids_for_current_user()
    )
  );

-- SELECT: parent/teacher can see answers for their child profiles
CREATE POLICY "session_answers_owner_select"
  ON public.session_answers
  FOR SELECT
  USING (
    child_profile_id IS NULL
    OR child_profile_id IN (
      SELECT public.get_child_profile_ids_for_current_user()
    )
  );

-- UPDATE/DELETE: restricted to server-side service_role only.
-- Service role bypasses RLS in Supabase by default — no policy needed.
-- Explicitly block client-side modifications for safety.
CREATE POLICY "session_answers_no_client_update"
  ON public.session_answers
  FOR UPDATE
  USING (false);

CREATE POLICY "session_answers_no_client_delete"
  ON public.session_answers
  FOR DELETE
  USING (false);

-- ── Step 6: Fix class_memberships policies if they also reference classes ────
-- class_memberships queries `classes` in its policies. Recreate using helpers.

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'class_memberships'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.class_memberships', pol.policyname);
  END LOOP;
END;
$$;

ALTER TABLE IF EXISTS public.class_memberships DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.class_memberships ENABLE ROW LEVEL SECURITY;

-- Parents can see memberships of their own children
CREATE POLICY "class_memberships_parent_select"
  ON public.class_memberships
  FOR SELECT
  USING (
    child_profile_id IN (
      SELECT public.get_child_profile_ids_for_current_user()
    )
  );

-- Teachers can see memberships for classes they own
CREATE POLICY "class_memberships_teacher_select"
  ON public.class_memberships
  FOR SELECT
  USING (
    class_id IN (
      SELECT id FROM public.classes
      WHERE teacher_profile_id = public.get_auth_user_profile_id()
    )
  );

-- Teachers can add/remove members from their classes
CREATE POLICY "class_memberships_teacher_insert"
  ON public.class_memberships
  FOR INSERT
  WITH CHECK (
    class_id IN (
      SELECT id FROM public.classes
      WHERE teacher_profile_id = public.get_auth_user_profile_id()
    )
  );

CREATE POLICY "class_memberships_teacher_delete"
  ON public.class_memberships
  FOR DELETE
  USING (
    class_id IN (
      SELECT id FROM public.classes
      WHERE teacher_profile_id = public.get_auth_user_profile_id()
    )
  );


