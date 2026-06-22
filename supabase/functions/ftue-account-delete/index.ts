// @ts-nocheck
// @ts-ignore - Deno runtime import
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// @ts-ignore - Deno runtime local import
import { createSupabaseAdminClient } from '../_shared/supabaseAdmin.ts';

serve(async (req) => {
  try {
    if (req.method !== 'DELETE') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const supabase = createSupabaseAdminClient();
    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const now = new Date().toISOString();
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (profileError) return Response.json({ error: profileError.message }, { status: 400 });
    if (!profile?.id) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const { data: children, error: childrenError } = await supabase
      .from('child_profiles')
      .select('id')
      .eq('owner_profile_id', profile.id)
      .is('deleted_at', null);

    if (childrenError) return Response.json({ error: childrenError.message }, { status: 400 });

    const childIds = (children ?? []).map((child) => child.id);

    if (childIds.length > 0) {
      const { error: answersError } = await supabase
        .from('session_answers')
        .update({ child_profile_id: null })
        .in('child_profile_id', childIds);
      if (answersError) return Response.json({ error: answersError.message }, { status: 400 });

      const { error: masteryError } = await supabase
        .from('mastery_records')
        .delete()
        .in('child_profile_id', childIds);
      if (masteryError) return Response.json({ error: masteryError.message }, { status: 400 });

      const { error: childError } = await supabase
        .from('child_profiles')
        .update({ deleted_at: now })
        .in('id', childIds);
      if (childError) return Response.json({ error: childError.message }, { status: 400 });
    }

    const { error: profileUpdateError } = await supabase
      .from('user_profiles')
      .update({
        deleted_at: now,
        email: `deleted_${user.id}@redacted.invalid`,
        display_name: '[Deleted User]',
      })
      .eq('auth_user_id', user.id);

    if (profileUpdateError) return Response.json({ error: profileUpdateError.message }, { status: 400 });

    const { error: auditError } = await supabase.from('audit_logs').insert({
      actor_id: profile.id,
      action: 'gdpr_erasure',
      target_type: 'user',
      target_id: profile.id,
      payload: { action: 'gdpr_erasure', actor_id: user.id, timestamp: now, childProfileIds: childIds },
      created_at: now,
    });

    if (auditError) return Response.json({ error: auditError.message }, { status: 400 });

    const { error: deleteUserError } = await supabase.auth.admin.deleteUser(user.id);
    if (deleteUserError) return Response.json({ error: deleteUserError.message }, { status: 400 });

    return Response.json({
      success: true,
      message: 'Account scheduled for deletion within 72 hours.',
      scheduledAt: now,
      gracePeriodHours: 72,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return Response.json({ error: message }, { status: 500 });
  }
});

