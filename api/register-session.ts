/**
 * register-session — device session registration on login.
 *
 * Called by AuthCallbackPage after a successful Supabase sign-in.
 *
 * Free users:  all existing active sessions are invalidated first (single-device rule).
 * Premium users: new session registered, existing sessions kept (multi-device allowed).
 *
 * Invalidated sessions are not immediately signed out — the client polls
 * auth_sessions on SIGNED_IN and signs itself out when it detects invalidation
 * (see useAuthSessionLifecycle / useAuth for the polling logic).
 */

import { verifyRequest, jsonError } from './_lib/auth';

interface RegisterSessionBody {
  deviceHint?: string;
}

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
    return Response.json({ error: 'Profile not found' }, { status: 404 });
  }

  let body: RegisterSessionBody = {};
  try {
    body = await req.json() as RegisterSessionBody;
  } catch {
    // body is optional
  }

  const deviceHint = body.deviceHint ?? null;

  // Read subscription_status
  const { data: fullProfile } = await supabase
    .from('user_profiles')
    .select('subscription_status')
    .eq('id', profile.id)
    .single();

  const isPremium = fullProfile?.subscription_status === 'active';

  if (!isPremium) {
    // Free: invalidate all existing active sessions (single-device rule)
    await supabase
      .from('auth_sessions')
      .update({ invalidated_at: new Date().toISOString() })
      .eq('user_profile_id', profile.id)
      .is('invalidated_at', null);
  }

  // Register the new session
  const { error: insertError } = await supabase.from('auth_sessions').insert({
    user_profile_id: profile.id,
    device_hint: deviceHint,
    last_active_at: new Date().toISOString(),
  });

  if (insertError) {
    console.error('[register-session] insert error', insertError);
    return Response.json({ error: 'Failed to register session' }, { status: 500 });
  }

  return Response.json({ registered: true, multiDevice: isPremium });
}

export const config = { runtime: 'nodejs20.x' };

