import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const classId = url.searchParams.get('classId');
    if (!classId) return Response.json({ error: 'classId is required' }, { status: 400 });

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    const { data: cls, error: classError } = await supabase
      .from('classes')
      .select('id,name,teacher_profile_id')
      .eq('id', classId)
      .single();

    if (classError || !cls) return Response.json({ error: classError?.message ?? 'Class not found' }, { status: 404 });
    if (cls.teacher_profile_id !== profile.id) return Response.json({ error: 'Teacher access required' }, { status: 403 });

    const { data: members, error: membersError } = await supabase
      .from('class_memberships')
      .select('child_profile_id,child_profiles!inner(nickname,age_band)')
      .eq('class_id', classId)
      .is('removed_at', null);

    if (membersError) return Response.json({ error: membersError.message }, { status: 400 });
    if (!members?.length) return Response.json({ classId, className: cls.name, heatmap: [] });

    const childIds = members.map((member: any) => member.child_profile_id);
    const { data: mastery, error: masteryError } = await supabase
      .from('mastery_records')
      .select('child_profile_id,sub_skill,mastery_state,accuracy_last_3')
      .in('child_profile_id', childIds);

    if (masteryError) return Response.json({ error: masteryError.message }, { status: 400 });

    return Response.json({
      classId,
      className: cls.name,
      heatmap: members.map((member: any) => ({
        childId: member.child_profile_id,
        nickname: member.child_profiles.nickname,
        ageBand: member.child_profiles.age_band,
        skills: (mastery ?? [])
          .filter((row: any) => row.child_profile_id === member.child_profile_id)
          .map((row: any) => ({ subSkill: row.sub_skill, state: row.mastery_state, accuracy: row.accuracy_last_3 })),
      })),
    });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

