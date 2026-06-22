-- ============================================================
-- 2026051903_user_profiles_preferred_language.sql
-- Adds language preference persistence for online-first sync
-- ============================================================

ALTER TABLE IF EXISTS public.user_profiles
  ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(10) DEFAULT 'en';

CREATE INDEX IF NOT EXISTS idx_user_profiles_preferred_language
  ON public.user_profiles (preferred_language);

-- Add comment for documentation
COMMENT ON COLUMN public.user_profiles.preferred_language IS 'User preferred UI language (en, es, fr, ar, hi, de). Synced from client during FTUE.';

