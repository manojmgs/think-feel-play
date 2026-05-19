import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    const view = url.searchParams.get('view') ?? 'detail';
    if (!id) return Response.json({ error: 'id is required' }, { status: 400 });

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    const { data: cls, error: classError } = await supabase
      .from('classes')
      .select('id,name,age_band,join_code,school_id,teacher_profile_id,created_at')
      .eq('id', id)
      .single();

    if (classError || !cls) return Response.json({ error: classError?.message ?? 'Class not found' }, { status: 404 });
    if (cls.teacher_profile_id !== profile.id) return Response.json({ error: 'Teacher access required' }, { status: 403 });

    if (view === 'roster') {
      const { data, error } = await supabase
        .from('class_memberships')
        .select('id as membership_id,child_profile_id,child_profiles!inner(nickname,age_band,current_bloom_level),share_full_history,joined_at')
        .eq('class_id', id)
        .is('removed_at', null);
      if (error) return Response.json({ error: error.message }, { status: 400 });
      return Response.json({ roster: data ?? [] });
    }

    if (view === 'join-requests') {
      const status = url.searchParams.get('status') ?? 'pending';
      const { data, error } = await supabase
        .from('class_join_requests')
        .select('id,status,created_at,teacher_note,child_profile_id,parent_profile_id,child_profiles!inner(nickname,age_band),user_profiles!parent_profile_id(display_name,email)')
        .eq('class_id', id)
        .eq('status', status)
        .order('created_at', { ascending: true });
      if (error) return Response.json({ error: error.message }, { status: 400 });
      return Response.json({ requests: data ?? [] });
    }

    return Response.json(cls);
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

