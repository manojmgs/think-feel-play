/**
 * session-heartbeat â€” free-tier daily session window enforcement.
 *
 * Called every 60 seconds by useSessionWindow hook while a child is playing.
 * Uses SECURITY DEFINER RPC to atomically increment the daily minute counter.
 *
 * Response shapes:
 *   { unlimited: true }                          â€” premium user, no limit
 *   { minutesUsed, limitMinutes, limitReached, minutesRemaining }  â€” free user
 */

import { verifyRequest, jsonError } from './_lib/auth';

const FREE_TIER_LIMIT_MINUTES = 30;

function failOpenHeartbeatResponse(): Response {
  return Response.json({ unlimited: true });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  let ctx;
  try {
    ctx = await verifyRequest(req);
  } catch (err) {
    const { message, status } = jsonError(err);
    return Response.json({ error: message }, { status });
  }

  const { profile, supabase } = ctx;
  if (!profile) {
    console.warn('[session-heartbeat] Missing user profile â€” failing open');
    return failOpenHeartbeatResponse();
  }

  try {
    // Read subscription_status from user_profiles
    const { data: fullProfile, error: profileError } = await supabase
      .from('user_profiles')
      .select('subscription_status')
      .eq('id', profile.id)
      .single();

    if (profileError) {
      console.error('[session-heartbeat] profile lookup error', profileError);
      return failOpenHeartbeatResponse();
    }

    const isPremium = fullProfile?.subscription_status === 'active';
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    if (isPremium) {
      // Premium: just touch last_active_at, return unlimited
      const { error: upsertError } = await supabase
        .from('session_windows')
        .upsert(
          { user_profile_id: profile.id, date: today, last_active_at: new Date().toISOString() },
          { onConflict: 'user_profile_id,date' },
        );
      if (upsertError) {
        console.error('[session-heartbeat] premium upsert error', upsertError);
      }
      return Response.json({ unlimited: true });
    }

    // Free tier: atomic increment via RPC
    const { data: rpcResult, error: rpcError } = await supabase.rpc('increment_session_minutes', {
      p_user_profile_id: profile.id,
      p_date: today,
    });

    if (rpcError) {
      console.error('[session-heartbeat] rpc error', rpcError);
      // Fail open â€” don't block the user due to a transient DB error
      return Response.json({ unlimited: false, minutesUsed: 0, limitMinutes: FREE_TIER_LIMIT_MINUTES, limitReached: false, minutesRemaining: FREE_TIER_LIMIT_MINUTES });
    }

    // rpcResult is an array of rows from RETURNS TABLE
    const minutesUsed: number = (Array.isArray(rpcResult) ? rpcResult[0]?.minutes_used : rpcResult?.minutes_used) ?? 0;
    const limitReached = minutesUsed >= FREE_TIER_LIMIT_MINUTES;

    return Response.json({
      minutesUsed,
      limitMinutes: FREE_TIER_LIMIT_MINUTES,
      limitReached,
      minutesRemaining: Math.max(0, FREE_TIER_LIMIT_MINUTES - minutesUsed),
    });
  } catch (error) {
    console.error('[session-heartbeat] unexpected error', error);
    return failOpenHeartbeatResponse();
  }
}


