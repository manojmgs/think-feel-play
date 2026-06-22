-- 2026062203_profile_integrity_guards.sql
-- Purpose:
-- 1. Backfill missing user profile identity fields from auth.users.
-- 2. Prevent future duplicate active child profiles per parent.
-- 3. Enforce subscription-based child limits at the database layer.

-- Backfill `auth_user_id` where the row can be matched by email.
UPDATE public.user_profiles up
SET auth_user_id = au.id
FROM auth.users au
WHERE up.auth_user_id IS NULL
  AND NULLIF(btrim(up.email), '') IS NOT NULL
  AND lower(up.email) = lower(au.email);

-- Backfill missing `email` / `display_name` from auth.users for rows that already
-- point at a valid auth user.
UPDATE public.user_profiles up
SET email = COALESCE(
      NULLIF(btrim(up.email), ''),
      NULLIF(btrim(au.email), '')
    ),
    display_name = COALESCE(
      NULLIF(btrim(up.display_name), ''),
      NULLIF(btrim(COALESCE(
        au.raw_user_meta_data ->> 'display_name',
        au.raw_user_meta_data ->> 'full_name'
      )), ''),
      CASE
        WHEN NULLIF(btrim(au.email), '') IS NOT NULL
          THEN initcap(split_part(au.email, '@', 1))
        ELSE 'Parent'
      END
    )
FROM auth.users au
WHERE au.id = up.auth_user_id
  AND (
    up.email IS NULL OR btrim(up.email) = ''
    OR up.display_name IS NULL OR btrim(up.display_name) = ''
  );

CREATE OR REPLACE FUNCTION public.fill_user_profile_identity_defaults()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_email text;
  v_display_name text;
BEGIN
  IF NEW.auth_user_id IS NULL THEN
    NEW.auth_user_id := auth.uid();
  END IF;

  IF NEW.auth_user_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT
    NULLIF(btrim(au.email), ''),
    NULLIF(
      btrim(COALESCE(
        au.raw_user_meta_data ->> 'display_name',
        au.raw_user_meta_data ->> 'full_name'
      )),
      ''
    )
  INTO v_email, v_display_name
  FROM auth.users au
  WHERE au.id = NEW.auth_user_id;

  NEW.email := COALESCE(
    NULLIF(btrim(NEW.email), ''),
    CASE WHEN TG_OP = 'UPDATE' THEN NULLIF(btrim(OLD.email), '') END,
    v_email
  );

  NEW.display_name := COALESCE(
    NULLIF(btrim(NEW.display_name), ''),
    CASE WHEN TG_OP = 'UPDATE' THEN NULLIF(btrim(OLD.display_name), '') END,
    v_display_name,
    CASE
      WHEN COALESCE(NULLIF(btrim(NEW.email), ''), v_email) IS NOT NULL
        THEN initcap(split_part(COALESCE(NULLIF(btrim(NEW.email), ''), v_email), '@', 1))
      ELSE 'Parent'
    END
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_fill_user_profile_identity_defaults ON public.user_profiles;
CREATE TRIGGER trg_fill_user_profile_identity_defaults
BEFORE INSERT OR UPDATE ON public.user_profiles
FOR EACH ROW
EXECUTE FUNCTION public.fill_user_profile_identity_defaults();

CREATE OR REPLACE FUNCTION public.get_max_children_for_subscription(p_subscription_status text)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE lower(coalesce(p_subscription_status, 'free'))
    WHEN 'active' THEN 999
    WHEN 'expired' THEN 1
    ELSE 3
  END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_child_profile_integrity()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_subscription_status text;
  v_limit integer;
  v_active_count integer;
  v_should_check_limit boolean := false;
BEGIN
  NEW.nickname := btrim(NEW.nickname);

  IF NEW.nickname = '' THEN
    RAISE EXCEPTION 'nickname is required' USING ERRCODE = '23514';
  END IF;

  IF TG_OP = 'INSERT' THEN
    v_should_check_limit := NEW.deleted_at IS NULL;
  ELSIF TG_OP = 'UPDATE' THEN
    v_should_check_limit := (
      NEW.deleted_at IS NULL
      AND (
        OLD.deleted_at IS NOT NULL
        OR OLD.owner_profile_id IS DISTINCT FROM NEW.owner_profile_id
      )
    );
  END IF;

  IF v_should_check_limit THEN
    SELECT subscription_status
    INTO v_subscription_status
    FROM public.user_profiles
    WHERE id = NEW.owner_profile_id;

    v_limit := public.get_max_children_for_subscription(v_subscription_status);

    SELECT COUNT(*)::integer
    INTO v_active_count
    FROM public.child_profiles cp
    WHERE cp.owner_profile_id = NEW.owner_profile_id
      AND cp.deleted_at IS NULL
      AND cp.id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

    IF v_active_count >= v_limit THEN
      RAISE EXCEPTION 'Maximum % profiles allowed per parent', v_limit USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_child_profile_integrity ON public.child_profiles;
CREATE TRIGGER trg_enforce_child_profile_integrity
BEFORE INSERT OR UPDATE OF owner_profile_id, nickname, deleted_at ON public.child_profiles
FOR EACH ROW
EXECUTE FUNCTION public.enforce_child_profile_integrity();

-- Soft-delete duplicate active child rows beyond the first active nickname per parent.
WITH ranked_duplicates AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY owner_profile_id, lower(btrim(nickname))
      ORDER BY COALESCE(created_at, NOW()), id
    ) AS duplicate_rank
  FROM public.child_profiles
  WHERE deleted_at IS NULL
)
UPDATE public.child_profiles cp
SET deleted_at = NOW()
FROM ranked_duplicates rd
WHERE cp.id = rd.id
  AND rd.duplicate_rank > 1;

-- For non-active subscriptions, keep only the oldest allowed active children and
-- soft-delete any leaked extras so the stored rows match the business rule.
WITH owner_limits AS (
  SELECT
    up.id AS owner_profile_id,
    public.get_max_children_for_subscription(up.subscription_status) AS max_children
  FROM public.user_profiles up
  WHERE public.get_max_children_for_subscription(up.subscription_status) < 999
),
ranked_active_children AS (
  SELECT
    cp.id,
    cp.owner_profile_id,
    ol.max_children,
    ROW_NUMBER() OVER (
      PARTITION BY cp.owner_profile_id
      ORDER BY COALESCE(cp.created_at, NOW()), cp.id
    ) AS active_rank
  FROM public.child_profiles cp
  JOIN owner_limits ol ON ol.owner_profile_id = cp.owner_profile_id
  WHERE cp.deleted_at IS NULL
)
UPDATE public.child_profiles cp
SET deleted_at = NOW()
FROM ranked_active_children rac
WHERE cp.id = rac.id
  AND rac.active_rank > rac.max_children;

CREATE UNIQUE INDEX IF NOT EXISTS uq_child_profiles_owner_nickname_active
  ON public.child_profiles (owner_profile_id, lower(btrim(nickname)))
  WHERE deleted_at IS NULL;