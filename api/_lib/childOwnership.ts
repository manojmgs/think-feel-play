import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Authorization guard: the child profile must belong to the authenticated
 * owner profile and must not be soft-deleted. Throws 404 (no existence leak).
 */
export async function assertChildOwnedBy(
  db: SupabaseClient,
  ownerProfileId: string,
  childProfileId: string,
): Promise<void> {
  const { data, error } = await db
    .from('child_profiles')
    .select('id')
    .eq('id', childProfileId)
    .eq('owner_profile_id', ownerProfileId)
    .is('deleted_at', null)
    .maybeSingle();

  if (error || !data) {
    throw Object.assign(new Error('Child profile not found or access denied'), { status: 404 });
  }
}
