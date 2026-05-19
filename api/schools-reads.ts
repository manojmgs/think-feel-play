import { verifyRequest, jsonError, requireRole } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const view = url.searchParams.get('view') ?? 'me';
    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    if (view === 'dashboard') {
      requireRole(profile, 'schoolAdmin', 'orgAdmin', 'systemAdmin');
      const { data: profileRow } = await supabase.from('user_profiles').select('school_id').eq('id', profile.id).single();
      const schoolId = profileRow?.school_id as string | null;
      if (!schoolId) return Response.json({ error: 'No school associated with this account' }, { status: 404 });

      const { data: schoolRow, error: schoolError } = await supabase
        .from('schools')
        .select('id,name')
        .eq('id', schoolId)
        .single();

      if (schoolError || !schoolRow) return Response.json({ error: schoolError?.message ?? 'School not found' }, { status: 404 });

      const { data: teachers, error: teachersError } = await supabase
        .from('school_memberships')
        .select('teacher_profile_id')
        .eq('school_id', schoolRow.id)
        .eq('status', 'active');

      if (teachersError) return Response.json({ error: teachersError.message }, { status: 400 });

      const classes = await Promise.all((teachers ?? []).map(async (teacher: any) => {
        const [{ count: studentCount }, { data: teacherProfile }] = await Promise.all([
          supabase
            .from('classes')
            .select('id', { count: 'exact', head: true })
            .eq('teacher_profile_id', teacher.teacher_profile_id)
            .eq('school_id', schoolRow.id)
            .eq('is_active', true),
          supabase
            .from('user_profiles')
            .select('display_name')
            .eq('id', teacher.teacher_profile_id)
            .single(),
        ]);

        const teacherName = teacherProfile?.display_name ?? 'Unknown';

        return {
          teacherId: teacher.teacher_profile_id,
          teacherName,
          studentCount: studentCount ?? 0,
          avgQualityRank: 0,
          skills: [],
        };
      }));

      return Response.json({ schoolId: schoolRow.id, schoolName: schoolRow.name, classes });
    }

    const { data: profileRow } = await supabase.from('user_profiles').select('school_id').eq('id', profile.id).single();
    const schoolId = profileRow?.school_id as string | null;
    const { data: school, error: schoolError } = await supabase
      .from('schools')
      .select('id,name,invite_code,staff_parent_benefit_enabled')
      .eq('id', schoolId)
      .single();

    if (schoolError || !school) return Response.json({ error: schoolError?.message ?? 'School not found' }, { status: 404 });

    const [{ count: memberCount }, { data: schoolClasses }] = await Promise.all([
      supabase.from('school_memberships').select('id', { count: 'exact', head: true }).eq('school_id', school.id).eq('status', 'active'),
      supabase.from('classes').select('id').eq('school_id', school.id).eq('is_active', true),
    ]);

    const classIds = (schoolClasses ?? []).map((row) => row.id);
    const { count: studentCount, error: studentError } = await supabase
      .from('class_memberships')
      .select('id', { count: 'exact', head: true })
      .eq('removed_at', null)
      .in('class_id', classIds);

    if (studentError) return Response.json({ error: studentError.message }, { status: 400 });

    return Response.json({
      id: school.id,
      name: school.name,
      inviteCode: school.invite_code,
      staffParentBenefitEnabled: school.staff_parent_benefit_enabled,
      teacherCount: memberCount ?? 0,
      studentCount: studentCount ?? 0,
    });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

