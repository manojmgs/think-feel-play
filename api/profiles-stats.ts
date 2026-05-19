import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id) return Response.json({ error: 'id query parameter is required' }, { status: 400 });

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    const { data: child, error: childError } = await supabase
      .from('child_profiles')
      .select('id,nickname,age_band')
      .eq('id', id)
      .eq('owner_profile_id', profile.id)
      .is('deleted_at', null)
      .single();

    if (childError || !child) return Response.json({ error: childError?.message ?? 'Profile not found' }, { status: 404 });

    const [{ count: sessionsCount }, { data: answers, error: answersError }] = await Promise.all([
      supabase.from('session_answers').select('session_id', { count: 'exact', head: true }).eq('child_profile_id', id),
      supabase.from('session_answers').select('sub_skill,helpfulness_score').eq('child_profile_id', id),
    ]);

    if (answersError) return Response.json({ error: answersError.message }, { status: 400 });

    const rows = (answers ?? []) as Array<{ sub_skill?: string; helpfulness_score?: number }>;
    const totalAnswers = rows.length;
    const avgHelpfulnessScore = totalAnswers > 0
      ? rows.reduce((sum, row) => sum + Number(row.helpfulness_score ?? 0), 0) / totalAnswers
      : 0;

    const breakdownMap: Record<string, { subSkill: string; total: number; count: number }> = {};
    for (const row of rows) {
      const key = String(row.sub_skill ?? 'unknown');
      breakdownMap[key] = breakdownMap[key] ?? { subSkill: key, total: 0, count: 0 };
      breakdownMap[key].total += Number(row.helpfulness_score ?? 0);
      breakdownMap[key].count += 1;
    }

    const subSkillBreakdown = Object.values(breakdownMap).map((item) => ({
      subSkill: item.subSkill,
      avgScore: item.count > 0 ? item.total / item.count : 0,
      count: item.count,
    }));

    return Response.json({
      profileId: child.id,
      name: child.nickname,
      age: Number(child.age_band === '3-5' ? 4 : child.age_band === '5-7' ? 6 : child.age_band === '8-10' ? 9 : child.age_band === '11-13' ? 12 : 15),
      age_band: child.age_band,
      totalAnswers,
      totalSessions: sessionsCount ?? 0,
      avgHelpfulnessScore,
      subSkillBreakdown,
    });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

