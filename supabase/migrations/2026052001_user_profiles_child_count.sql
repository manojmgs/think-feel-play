-- Migration: Add child count tracking and subscription-based limits
-- Date: 2026-05-20
-- Purpose: Track child_count per user for subscription-based child profile limits

-- Add columns to user_profiles table
ALTER TABLE user_profiles
ADD COLUMN IF NOT EXISTS child_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_child_added_at TIMESTAMP DEFAULT NULL,
ADD COLUMN IF NOT EXISTS last_child_removed_at TIMESTAMP DEFAULT NULL;

-- Create index for quick child count queries (fast limit checks)
CREATE INDEX IF NOT EXISTS idx_user_profiles_child_count
ON user_profiles(id, child_count)
WHERE subscription_status = 'free';

-- Create index for subscription-expired users (view-only mode)
CREATE INDEX IF NOT EXISTS idx_user_profiles_expired
ON user_profiles(id)
WHERE subscription_status = 'expired';

-- Create or replace function to update child count via RPC
CREATE OR REPLACE FUNCTION get_child_count_for_user(user_id UUID)
RETURNS INTEGER AS $$
  SELECT COALESCE(COUNT(*)::INTEGER, 0)
  FROM child_profiles
  WHERE owner_profile_id = user_id
    AND deleted_at IS NULL;
$$ LANGUAGE sql STABLE;

-- Sync function to update child_count column (call periodically)
CREATE OR REPLACE PROCEDURE sync_user_child_counts()
LANGUAGE sql
AS $$
  UPDATE user_profiles
  SET child_count = (
    SELECT COALESCE(COUNT(*)::INTEGER, 0)
    FROM child_profiles
    WHERE owner_profile_id = user_profiles.id
      AND deleted_at IS NULL
  ),
  updated_at = NOW()
  WHERE subscription_status IN ('free', 'trial')
    OR (subscription_status != 'active' AND child_count > 3);
$$;

-- Grant permissions for RPC
GRANT EXECUTE ON FUNCTION get_child_count_for_user(UUID) TO authenticated;
GRANT EXECUTE ON PROCEDURE sync_user_child_counts() TO authenticated;

-- Log migration completion
DO $$
BEGIN
  RAISE NOTICE 'Migration: child_count tracking added to user_profiles. Run sync_user_child_counts() periodically.';
END
$$;

