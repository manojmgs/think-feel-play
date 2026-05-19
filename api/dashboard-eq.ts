import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

type Row = {
  sub_skill: string | null;
  helpfulness_score: number | null;
  reflection_exit: string | null;
  answered_at: string;
};

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const profileId = url.searchParams.get('profileId');
    const days = Number(url.searchParams.get('days') ?? 7);
    if (!profileId) return Response.json({ error: 'profileId is required' }, { status: 400 });

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    const { data: child, error: childError } = await supabase
      .from('child_profiles')
      .select('id,nickname,age_band,current_bloom_level')
      .eq('id', profileId)
      .eq('owner_profile_id', profile.id)
      .is('deleted_at', null)
      .single();

    if (childError || !child) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const from = Date.now() - days * 24 * 60 * 60 * 1000;
    const { data: rows, error } = await supabase
      .from('session_answers')
      .select('sub_skill,helpfulness_score,reflection_exit,answered_at')
      .eq('child_profile_id', profileId)
      .gte('answered_at', new Date(from).toISOString());

    if (error) return Response.json({ error: error.message }, { status: 400 });

    const typed = (rows ?? []) as Row[];
    const grouped = new Map<string, Row[]>();
    for (const row of typed) {
      const key = row.sub_skill ?? 'unknown';
      const list = grouped.get(key) ?? [];
      list.push(row);
      grouped.set(key, list);
    }

    const subskillCoverage = [...grouped.entries()].map(([subSkillId, records]) => {
      const lastPracticedAt = records.length ? Math.max(...records.map((r) => new Date(r.answered_at).getTime())) : null;
      const avgQualityRank = records.length ? records.reduce((sum, r) => sum + Number(r.helpfulness_score ?? 0), 0) / records.length : 0;
      return {
        subSkillId,
        practicedThisPeriod: records.length > 0,
        lastPracticedAt,
        avgQualityRank: Number(avgQualityRank.toFixed(1)),
      };
    });

    const qualityTrend = [{ weekLabel: 'This week', avgQualityRank: Number((typed.length ? typed.reduce((sum, r) => sum + Number(r.helpfulness_score ?? 0), 0) / typed.length : 0).toFixed(1)) }];

    const reflection = typed.filter((r) => r.reflection_exit != null);
    const constructive = reflection.filter((r) => r.reflection_exit === 'micro' || r.reflection_exit === 'course');

    return Response.json({
      profileId: String(child.id),
      period: { from, to: Date.now() },
      subskillCoverage,
      qualityTrend,
      reflectionMoments: {
        count: reflection.length,
        constructiveExits: constructive.length,
        lastAt: reflection.length ? Math.max(...reflection.map((r) => new Date(r.answered_at).getTime())) : null,
      },
      bandJourney: {
        teachingBandDescription: 'growing in emotional intelligence',
        promotions: [],
        demotions: [],
      },
      wowMoments: [],
    });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

