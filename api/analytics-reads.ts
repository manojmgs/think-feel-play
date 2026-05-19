import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

type SessionAnswerRow = {
  child_profile_id: string;
  session_id: string | number | null;
  skill: string | null;
  sub_skill: string | null;
  helpfulness_score: number | null;
  time_spent_ms: number | null;
  answered_at: string;
};

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const view = url.searchParams.get('view') ?? 'summary';
    const days = Number(url.searchParams.get('days') ?? 30);
    const since = new Date();
    since.setDate(since.getDate() - (Number.isNaN(days) ? 30 : days));

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    const { data: childProfiles, error: childError } = await supabase
      .from('child_profiles')
      .select('id,nickname,age_band')
      .eq('owner_profile_id', profile.id)
      .is('deleted_at', null);

    if (childError) return Response.json({ error: childError.message }, { status: 400 });
    const profileIds = (childProfiles ?? []).map((child) => child.id);
    if (!profileIds.length) {
      return Response.json(view === 'summary'
        ? { period: `Last ${days} days`, profiles: [], sessionStats: [], dailyActivity: [], eventCounts: [] }
        : { profile: null, period: `Last ${days} days`, totalSessions: 0, totalTimeMinutes: 0, avgScore: 0, skillAnalytics: [], recentSessions: [] });
    }

    const { data: sessionRows, error: sessionError } = await supabase
      .from('session_answers')
      .select('child_profile_id,session_id,skill,sub_skill,helpfulness_score,time_spent_ms,answered_at')
      .in('child_profile_id', profileIds)
      .gte('answered_at', since.toISOString());

    if (sessionError) return Response.json({ error: sessionError.message }, { status: 400 });

    const rows = (sessionRows ?? []) as SessionAnswerRow[];
    const completed = rows;

    if (view === 'profile') {
      const profileId = url.searchParams.get('id');
      if (!profileId) return Response.json({ error: 'id is required' }, { status: 400 });

      const child = childProfiles?.find((entry) => entry.id === profileId);
      if (!child) return Response.json({ error: 'Profile not found' }, { status: 404 });

      const childRows = rows.filter((row) => row.child_profile_id === profileId);
      const totalTimeMinutes = Math.round(childRows.reduce((sum, row) => sum + Number(row.time_spent_ms ?? 0), 0) / 60000);
      const avgScore = childRows.length ? Math.round(childRows.reduce((sum, row) => sum + Number(row.helpfulness_score ?? 0), 0) / childRows.length) : 0;

      const skillAnalytics = Object.entries(
        childRows.reduce<Record<string, number[]>>((acc, row) => {
          const key = row.sub_skill ?? row.skill ?? 'unknown';
          acc[key] = acc[key] ?? [];
          acc[key].push(Number(row.helpfulness_score ?? 0));
          return acc;
        }, {}),
      ).map(([skill, scores]) => ({
        skill,
        average: scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0,
        trend: 'stable' as const,
        dataPoints: scores.length,
      }));

      return Response.json({
        profile: { id: Number(profileId), name: child.nickname, age: Number(child.age_band === '3-5' ? 4 : child.age_band === '5-7' ? 6 : child.age_band === '8-10' ? 9 : child.age_band === '11-13' ? 12 : 15), ageGroup: child.age_band },
        period: `Last ${days} days`,
        totalSessions: new Set(childRows.map((row) => row.session_id)).size,
        totalTimeMinutes,
        avgScore,
        skillAnalytics,
        recentSessions: childRows.slice(0, 10),
      });
    }

    const sessionStats = childProfiles.flatMap((child) => {
      const perChild = completed.filter((row) => row.child_profile_id === child.id);
      const byGameType = new Map<string, SessionAnswerRow[]>();
      for (const row of perChild) {
        const key = String(row.skill ?? 'unknown');
        const list = byGameType.get(key) ?? [];
        list.push(row);
        byGameType.set(key, list);
      }
      return [...byGameType.entries()].map(([gameType, list]) => ({
        profileId: Number(child.id),
        gameType,
        totalGames: list.length,
        avgScore: list.length ? Math.round(list.reduce((sum, row) => sum + Number(row.helpfulness_score ?? 0), 0) / list.length) : 0,
        totalTimeSeconds: Math.round(list.reduce((sum, row) => sum + Number(row.time_spent_ms ?? 0), 0) / 1000),
      }));
    });

    const dailyMap = new Map<string, { games: number; timeSeconds: number }>();
    for (const row of completed) {
      const date = new Date(row.answered_at).toISOString().slice(0, 10);
      const entry = dailyMap.get(date) ?? { games: 0, timeSeconds: 0 };
      entry.games += 1;
      entry.timeSeconds += Math.round(Number(row.time_spent_ms ?? 0) / 1000);
      dailyMap.set(date, entry);
    }

    const eventCounts = [{ eventType: 'session_answer', count: completed.length }];

    return Response.json({
      period: `Last ${days} days`,
      profiles: childProfiles.map((child) => ({ id: Number(child.id), name: child.nickname })),
      sessionStats,
      dailyActivity: [...dailyMap.entries()].map(([date, value]) => ({ date, games: value.games, timeSeconds: value.timeSeconds })),
      eventCounts,
    });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

