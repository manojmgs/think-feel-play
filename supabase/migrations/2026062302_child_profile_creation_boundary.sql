-- Phase 3: child profile creation boundary and idempotency facts.

ALTER TABLE public.child_profiles
  ADD COLUMN IF NOT EXISTS created_from text NULL,
  ADD COLUMN IF NOT EXISTS client_action_id text NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_child_profiles_owner_client_action
  ON public.child_profiles(owner_profile_id, client_action_id)
  WHERE client_action_id IS NOT NULL;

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
  NEW.avatar_url := NULLIF(btrim(COALESCE(NEW.avatar_url, '')), '');
  NEW.created_from := NULLIF(btrim(COALESCE(NEW.created_from, '')), '');
  NEW.client_action_id := NULLIF(btrim(COALESCE(NEW.client_action_id, '')), '');

  IF NEW.nickname = '' THEN
    RAISE EXCEPTION 'nickname is required' USING ERRCODE = '23514';
  END IF;

  IF lower(NEW.nickname) = 'child' THEN
    RAISE EXCEPTION 'child nickname must be explicit' USING ERRCODE = '23514';
  END IF;

  IF NEW.avatar_url IS NULL THEN
    RAISE EXCEPTION 'avatar_url is required' USING ERRCODE = '23514';
  END IF;

  IF NEW.date_of_birth IS NULL THEN
    RAISE EXCEPTION 'date_of_birth is required' USING ERRCODE = '23514';
  END IF;

  IF NEW.created_from IS NOT NULL AND NEW.created_from NOT IN ('ftue', 'parent-dashboard', 'demo-conversion') THEN
    RAISE EXCEPTION 'created_from is invalid' USING ERRCODE = '23514';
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
BEFORE INSERT OR UPDATE OF owner_profile_id, nickname, deleted_at, avatar_url, date_of_birth, created_from, client_action_id
ON public.child_profiles
FOR EACH ROW
EXECUTE FUNCTION public.enforce_child_profile_integrity();
