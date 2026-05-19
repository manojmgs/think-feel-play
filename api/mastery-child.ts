import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

async function assertCanViewChild(supabase: ReturnType<typeof import('@supabase/supabase-js').createClient>, profileId: string, childId: string): Promise<void> {
  const { data: owned } = await supabase
    .from('child_profiles')
    .select('id')
    .eq('id', childId)
    .eq('owner_profile_id', profileId)
    .maybeSingle();
  if (owned) return;

  const { data: inClass } = await supabase
    .from('class_memberships')
    .select('class_id')
    .eq('child_profile_id', childId)
    .limit(50);

  const classIds = (inClass ?? []).map((row: any) => row.class_id);
  if (classIds.length > 0) {
    const { data: classRows } = await supabase
      .from('classes')
      .select('id')
      .eq('teacher_profile_id', profileId)
      .in('id', classIds);
    if (classRows?.length) return;
  }

  throw Object.assign(new Error('Forbidden'), { status: 403 });
}

export default async function handler(req: Request) {
  try {
    if (req.method !== 'GET') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const url = new URL(req.url);
    const childId = url.searchParams.get('childId');
    const view = url.searchParams.get('view') ?? 'full';
    if (!childId) return Response.json({ error: 'childId is required' }, { status: 400 });

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    await assertCanViewChild(supabase, profile.id, childId);

    const { data: child, error: childError } = await supabase
      .from('child_profiles')
      .select('id,nickname,age_band,current_bloom_level')
      .eq('id', childId)
      .single();

    if (childError || !child) return Response.json({ error: childError?.message ?? 'Child not found' }, { status: 404 });

    if (view === 'skills') {
      const { data, error } = await supabase
        .from('mastery_records')
        .select('sub_skill,bloom_level,mastery_state,accuracy_last_3,session_count')
        .eq('child_profile_id', childId);
      if (error) return Response.json({ error: error.message }, { status: 400 });
      return Response.json({ skills: data ?? [] });
    }

    if (view === 'due-review') {
      const { data, error } = await supabase
        .from('mastery_records')
        .select('sub_skill,bloom_level,mastery_state,next_review_at')
        .eq('child_profile_id', childId)
        .lte('next_review_at', new Date().toISOString())
        .neq('mastery_state', 'mastered')
        .order('next_review_at', { ascending: true })
        .limit(10);
      if (error) return Response.json({ error: error.message }, { status: 400 });
      return Response.json({ dueItems: data ?? [] });
    }

    const { data: mastery, error } = await supabase
      .from('mastery_records')
      .select('sub_skill,bloom_level,mastery_state,accuracy_last_3,session_count,last_seen_at,next_review_at')
      .eq('child_profile_id', childId)
      .order('last_seen_at', { ascending: false, nullsFirst: false });

    if (error) return Response.json({ error: error.message }, { status: 400 });

    const masteryBySkill = ((mastery ?? []) as Array<{ sub_skill: string }>).reduce((acc: Record<string, unknown[]>, row: any) => {
      acc[row.sub_skill] = acc[row.sub_skill] ?? [];
      acc[row.sub_skill].push(row);
      return acc;
    }, {});

    return Response.json({
      child: {
        id: child.id,
        nickname: child.nickname,
        ageBand: child.age_band,
        bloomLevel: child.current_bloom_level,
      },
      masteryBySkill,
      totalRecords: mastery?.length ?? 0,
    });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

