// @ts-nocheck
// @ts-ignore - Deno runtime import
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// @ts-ignore - Deno runtime local import
import { createSupabaseAdminClient } from '../_shared/supabaseAdmin.ts';

function hasRole(roles: string[] | null | undefined, ...allowed: string[]): boolean {
  const list = Array.isArray(roles) ? roles : [];
  return allowed.some((role) => list.includes(role));
}

serve(async (req) => {
  try {
    if (req.method !== 'PATCH') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const supabase = createSupabaseAdminClient();
    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('id, roles, active_role')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (profileError) return Response.json({ error: profileError.message }, { status: 400 });
    if (!profile?.id) return Response.json({ error: 'Profile not found' }, { status: 404 });
    if (!hasRole(profile.roles, 'systemAdmin')) return Response.json({ error: 'SystemAdmin role required' }, { status: 403 });

    const body = await req.json() as { action?: 'suspend' | 'reactivate'; uid?: string; reason?: string };
    const action = body.action;
    const targetId = body.uid;
    if (!action || !targetId) return Response.json({ error: 'action and uid are required' }, { status: 400 });

    const update = action === 'suspend'
      ? { deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() }
      : action === 'reactivate'
        ? { deleted_at: null, updated_at: new Date().toISOString() }
        : null;

    if (!update) return Response.json({ error: 'Unsupported action' }, { status: 400 });

    const { error: updateError } = await supabase.from('user_profiles').update(update).eq('id', targetId);
    if (updateError) return Response.json({ error: updateError.message }, { status: 400 });

    const { error: auditError } = await supabase.from('audit_logs').insert({
      actor_id: profile.id,
      action: action === 'suspend' ? 'USER_SUSPEND' : 'USER_REACTIVATE',
      target_type: 'user',
      target_id: targetId,
      payload: { targetId, reason: body.reason ?? null, action },
      created_at: new Date().toISOString(),
    });
    if (auditError) return Response.json({ error: auditError.message }, { status: 400 });

    return Response.json({ success: true, userId: targetId, status: action === 'suspend' ? 'suspended' : 'active' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return Response.json({ error: message }, { status: 500 });
  }
});

