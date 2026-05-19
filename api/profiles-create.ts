import { randomUUID } from 'node:crypto';
import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

function ageBandFromAge(age?: number): string {
  if (age == null || Number.isNaN(age)) return '5-7';
  if (age <= 5) return '3-5';
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

export default async function handler(req: Request) {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    const body = (await req.json()) as Record<string, unknown>;
    const name = String(body.name ?? body.nickname ?? '').trim();
    if (!name) return Response.json({ error: 'Name is required' }, { status: 400 });

    const { count, error: countError } = await supabase
      .from('child_profiles')
      .select('id', { count: 'exact', head: true })
      .eq('owner_profile_id', profile.id)
      .is('deleted_at', null);

    if (countError) return Response.json({ error: countError.message }, { status: 400 });
    if ((count ?? 0) >= 10) return Response.json({ error: 'Maximum 10 profiles allowed per parent' }, { status: 409 });

    const { data: duplicate, error: duplicateError } = await supabase
      .from('child_profiles')
      .select('*')
      .eq('owner_profile_id', profile.id)
      .eq('nickname', name)
      .is('deleted_at', null)
      .maybeSingle();

    if (duplicateError) return Response.json({ error: duplicateError.message }, { status: 400 });
    if (duplicate) {
      return Response.json({
        ...duplicate,
        isDuplicate: true,
        message: `Profile "${name}" already exists`,
      });
    }

    const { data, error } = await supabase
      .from('child_profiles')
      .insert({
        id: randomUUID(),
        owner_profile_id: profile.id,
        nickname: name,
        age_band: String(body.age_band ?? ageBandFromAge(body.age == null ? undefined : Number(body.age))),
        avatar_url: (body.avatar_url ?? body.avatar ?? null) as string | null,
        preferred_language: String(body.language ?? 'en'),
      })
      .select('*')
      .single();

    if (error || !data) return Response.json({ error: error?.message ?? 'Failed to create profile' }, { status: 400 });
    return Response.json(data, { status: 201 });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

