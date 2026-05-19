// @ts-nocheck
// @ts-ignore - Deno runtime import
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// @ts-ignore - Deno runtime local import
import { createSupabaseAdminClient } from '../_shared/supabaseAdmin.ts';

serve(async (req) => {
  try {
    if (req.method !== 'POST' && req.method !== 'PATCH') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const supabase = createSupabaseAdminClient();
    const token = req.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('auth_user_id', user.id)
      .maybeSingle();

    if (profileError) return Response.json({ error: profileError.message }, { status: 400 });
    if (!profile?.id) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const body = await req.json() as {
      classId?: string;
      childProfileId?: string;
      joinRequestId?: string;
      action?: 'approve' | 'reject';
      teacherNote?: string;
    };
    const classId = body.classId;
    if (!classId) return Response.json({ error: 'classId is required' }, { status: 400 });

    const { data: cls, error: classError } = await supabase
      .from('classes')
      .select('id,name,teacher_profile_id,is_active')
      .eq('id', classId)
      .maybeSingle();

    if (classError) return Response.json({ error: classError.message }, { status: 400 });
    if (!cls?.is_active) return Response.json({ error: 'Class not found' }, { status: 404 });

    if (req.method === 'POST') {
      if (!body.childProfileId) return Response.json({ error: 'childProfileId is required' }, { status: 400 });

      const { data: child, error: childError } = await supabase
        .from('child_profiles')
        .select('owner_profile_id')
        .eq('id', body.childProfileId)
        .maybeSingle();

      if (childError) return Response.json({ error: childError.message }, { status: 400 });
      if (!child || child.owner_profile_id !== profile.id) return Response.json({ error: 'You do not own this child profile' }, { status: 403 });

      const existingRequestId = body.joinRequestId ?? crypto.randomUUID();
      const { data: existingRequest, error: requestLookupError } = await supabase
        .from('class_join_requests')
        .select('id,status')
        .eq('class_id', classId)
        .eq('child_profile_id', body.childProfileId)
        .maybeSingle();

      if (requestLookupError) return Response.json({ error: requestLookupError.message }, { status: 400 });

      const requestPayload = {
        id: existingRequest?.id ?? existingRequestId,
        class_id: classId,
        child_profile_id: body.childProfileId,
        parent_profile_id: profile.id,
        status: 'pending',
        teacher_note: null,
        resolved_at: null,
        created_at: new Date().toISOString(),
      };

      const { error: upsertError } = await supabase.from('class_join_requests').upsert(requestPayload, { onConflict: 'class_id,child_profile_id' });
      if (upsertError) return Response.json({ error: upsertError.message }, { status: 400 });

      const { error: notifyError } = await supabase.from('notifications').insert({
        profile_id: cls.teacher_profile_id,
        type: 'class_join_request',
        title_key: 'notif.class_join_request',
        payload: { className: cls.name, joinRequestId: requestPayload.id },
      });
      if (notifyError) return Response.json({ error: notifyError.message }, { status: 400 });

      return Response.json({ joinRequestId: requestPayload.id, status: 'pending' }, { status: 201 });
    }

    const action = body.action;
    if (profile.id !== cls.teacher_profile_id) return Response.json({ error: 'Teacher access required' }, { status: 403 });
    if (!body.joinRequestId) return Response.json({ error: 'joinRequestId is required' }, { status: 400 });
    if (action !== 'approve' && action !== 'reject') return Response.json({ error: 'action must be approve or reject' }, { status: 400 });

    const { data: joinReq, error: joinReqError } = await supabase
      .from('class_join_requests')
      .select('id,child_profile_id,parent_profile_id,status')
      .eq('id', body.joinRequestId)
      .eq('class_id', classId)
      .maybeSingle();

    if (joinReqError) return Response.json({ error: joinReqError.message }, { status: 400 });
    if (!joinReq) return Response.json({ error: 'Join request not found' }, { status: 404 });
    if (joinReq.status !== 'pending') return Response.json({ error: `Request already ${joinReq.status}` }, { status: 400 });

    const status = action === 'approve' ? 'approved' : 'rejected';
    const { error: updateError } = await supabase.from('class_join_requests').update({
      status,
      teacher_note: body.teacherNote ?? null,
      resolved_at: new Date().toISOString(),
    }).eq('id', joinReq.id);

    if (updateError) return Response.json({ error: updateError.message }, { status: 400 });

    if (action === 'approve') {
      const { error: membershipError } = await supabase.from('class_memberships').upsert({
        class_id: classId,
        child_profile_id: joinReq.child_profile_id,
      }, { onConflict: 'class_id,child_profile_id' });
      if (membershipError) return Response.json({ error: membershipError.message }, { status: 400 });
    }

    const { error: notifyError } = await supabase.from('notifications').insert({
      profile_id: joinReq.parent_profile_id,
      type: 'class_join_request',
      title_key: action === 'approve' ? 'notif.class_join_approved' : 'notif.class_join_rejected',
      payload: { classId },
    });
    if (notifyError) return Response.json({ error: notifyError.message }, { status: 400 });

    return Response.json({ status });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return Response.json({ error: message }, { status: 500 });
  }
});

