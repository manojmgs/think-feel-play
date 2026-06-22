import { verifyRequest, jsonError } from './_lib/auth';

function ageBandFromAge(age?: number): string {
  if (age == null || Number.isNaN(age)) return '5-7';
  if (age <= 5) return '3-5';
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

/** Whole-year age from a `YYYY-MM-DD` date of birth, or undefined when unparseable. */
function ageFromDob(dob?: string | null): number | undefined {
  if (typeof dob !== 'string') return undefined;
  const match = /^(\d{4})-(\d{2})/.exec(dob);
  if (!match) return undefined;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const now = new Date();
  let age = now.getFullYear() - year;
  if (now.getMonth() + 1 < month) age -= 1;
  return age >= 0 && age <= 120 ? age : undefined;
}

function getMaxChildrenForSubscription(subscriptionStatus?: string | null): number {
  switch ((subscriptionStatus ?? 'free').toLowerCase()) {
    case 'active':
      return 999;
    case 'expired':
      return 1;
    case 'trial':
    case 'free':
    default:
      return 3;
  }
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method Not Allowed' }, { status: 405 });

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return Response.json({ error: 'Profile not resolved' }, { status: 400 });

    const { data: ownerProfile, error: ownerProfileError } = await supabase
      .from('user_profiles')
      .select('subscription_status')
      .eq('id', profile.id)
      .maybeSingle();

    if (ownerProfileError) {
      return Response.json({ error: ownerProfileError.message }, { status: 400 });
    }

    const body = (await req.json()) as Record<string, unknown>;
    const name = String(body.name ?? body.nickname ?? '').trim();
    if (!name) return Response.json({ error: 'Name is required' }, { status: 400 });

    const { count, error: countError } = await supabase
      .from('child_profiles')
      .select('id', { count: 'exact', head: true })
      .eq('owner_profile_id', profile.id)
      .is('deleted_at', null);

    if (countError) return Response.json({ error: countError.message }, { status: 400 });
    const maxChildren = getMaxChildrenForSubscription(
      (ownerProfile as { subscription_status?: string | null } | null)?.subscription_status,
    );
    if ((count ?? 0) >= maxChildren) {
      return Response.json({ error: `Maximum ${maxChildren} profiles allowed per parent` }, { status: 409 });
    }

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

    const dob = (body.date_of_birth ?? body.dob ?? null) as string | null;
    const dobAge = ageFromDob(dob);
    const resolvedAge = dobAge ?? (body.age == null ? undefined : Number(body.age));

    const { data, error } = await supabase
      .from('child_profiles')
      .insert({
        id: crypto.randomUUID(),
        owner_profile_id: profile.id,
        nickname: name,
        age_band: String(body.age_band ?? ageBandFromAge(resolvedAge)),
        date_of_birth: dob,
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


