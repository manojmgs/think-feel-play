import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    const { data: children, error: childrenError } = await supabase
      .from('child_profiles')
      .select('id,nickname,age_band')
      .eq('owner_profile_id', profile.id)
      .is('deleted_at', null)
      .order('created_at', { ascending: true });

    if (childrenError) return Response.json({ error: childrenError.message }, { status: 400 });

    const childrenStats = await Promise.all((children ?? []).map(async (child) => {
      const { data: statsRows, error: statsError } = await supabase
        .from('session_answers')
        .select('session_id,helpfulness_score')
        .eq('child_profile_id', child.id);

      if (statsError) throw statsError;

      const rows = statsRows ?? [];
      const sessions = new Set(rows.map((row) => row.session_id)).size;
      const total = rows.length;
      const avg = total > 0 ? rows.reduce((sum, row) => sum + Number(row.helpfulness_score ?? 0), 0) / total : 0;

      return {
        profileId: child.id,
        name: child.nickname,
        age_band: child.age_band,
        totalSessions: sessions,
        totalAnswers: total,
        avgScore: Number(avg.toFixed(2)),
      };
    }));

    return Response.json({
      parentId: profile.id,
      childrenCount: children?.length ?? 0,
      children: childrenStats,
    });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

