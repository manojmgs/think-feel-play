import { verifyRequest, jsonError, requireRole } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const view = url.searchParams.get('view') ?? 'me';
    const schoolId = url.searchParams.get('schoolId');
    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    requireRole(profile, 'orgAdmin', 'systemAdmin');

    const { data: profileRow } = await supabase
      .from('user_profiles')
      .select('org_id,subscription_status,subscription_plan,subscription_expires_at')
      .eq('id', profile.id)
      .single();

    if (!profileRow?.org_id) return Response.json({ error: 'No organisation associated with this account' }, { status: 404 });

    const { data: org, error: orgError } = await supabase
      .from('organisations')
      .select('id,name,slug,plan,country_code,is_active')
      .eq('id', profileRow.org_id)
      .eq('is_active', true)
      .single();

    if (orgError || !org) return Response.json({ error: orgError?.message ?? 'Organisation not found' }, { status: 404 });

    if (view === 'schools') {
      const { data: schools, error } = await supabase
        .from('schools')
        .select('id,name,plan,student_count,teacher_count,created_at')
        .eq('org_id', org.id)
        .eq('is_active', true)
        .order('name', { ascending: true });
      if (error) return Response.json({ error: error.message }, { status: 400 });
      return Response.json({ orgId: org.id, schools: schools ?? [] });
    }

    if (view === 'school') {
      if (!schoolId) return Response.json({ error: 'schoolId is required' }, { status: 400 });
      const { data: school, error } = await supabase
        .from('schools')
        .select('id,name,plan,student_count,teacher_count,created_at')
        .eq('id', schoolId)
        .eq('org_id', org.id)
        .single();
      if (error || !school) return Response.json({ error: error?.message ?? 'School not found in this organisation' }, { status: 404 });
      return Response.json(school);
    }

    if (view === 'billing') {
      return Response.json({
        orgId: org.id,
        orgName: org.name,
        plan: org.plan,
        subscriptionStatus: profileRow.subscription_status ?? 'free',
        subscriptionPlan: profileRow.subscription_plan ?? 'free',
        subscriptionExpiresAt: profileRow.subscription_expires_at ?? null,
      });
    }

    const { data: schools, error: schoolsError } = await supabase
      .from('schools')
      .select('id,name')
      .eq('org_id', org.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (schoolsError) return Response.json({ error: schoolsError.message }, { status: 400 });

    const { count: schoolCount } = await supabase.from('schools').select('id', { count: 'exact', head: true }).eq('org_id', org.id).eq('is_active', true);
    const { count: totalTeachers } = await supabase
      .from('user_profiles')
      .select('id', { count: 'exact', head: true })
      .eq('org_id', org.id)
      .contains('roles', ['teacher']);
    const { count: totalStudents } = await supabase
      .from('child_profiles')
      .select('id', { count: 'exact', head: true })
      .in('owner_profile_id', (await supabase.from('user_profiles').select('id').eq('org_id', org.id)).data?.map((row: any) => row.id) ?? []);

    return Response.json({
      id: org.id,
      name: org.name,
      schoolCount: schoolCount ?? 0,
      totalTeachers: totalTeachers ?? 0,
      totalStudents: totalStudents ?? 0,
      thresholdAlertSent: false,
      schools: schools ?? [],
    });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

