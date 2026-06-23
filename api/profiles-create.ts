import { verifyRequest, jsonError } from './_lib/auth';
import { jsonNoStore } from './_lib/httpCache';

type SupabaseAdminClient = Awaited<ReturnType<typeof verifyRequest>>['supabase'];
type JsonRecord = Record<string, unknown>;
type ChildCreateSource = 'ftue' | 'parent-dashboard';

interface ValidChildCreateBody {
  name: string;
  avatar: string;
  dob: string;
  language: string;
  source: ChildCreateSource;
  clientActionId: string;
  age?: number;
  currentBloomLevel: string;
}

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

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function readSource(value: unknown): ChildCreateSource | null {
  return value === 'ftue' || value === 'parent-dashboard' ? value : null;
}

function parseChildCreateBody(body: JsonRecord): ValidChildCreateBody | Response {
  const name = readString(body.name ?? body.nickname);
  const avatar = readString(body.avatar_url ?? body.avatar);
  const dob = readString(body.date_of_birth ?? body.dob);
  const source = readSource(body.source ?? body.created_from);
  const clientActionId = readString(body.clientActionId ?? body.client_action_id);
  const age = body.age == null ? undefined : Number(body.age);

  if (!name || name.toLowerCase() === 'child') return jsonNoStore({ error: 'Explicit child name is required' }, { status: 400 });
  if (!avatar) return jsonNoStore({ error: 'Avatar is required' }, { status: 400 });
  if (!dob) return jsonNoStore({ error: 'Date of birth is required' }, { status: 400 });
  if (!source) return jsonNoStore({ error: 'Valid creation source is required' }, { status: 400 });
  if (!clientActionId) return jsonNoStore({ error: 'clientActionId is required' }, { status: 400 });

  return {
    name,
    avatar,
    dob,
    source,
    clientActionId,
    age: Number.isFinite(age) ? age : undefined,
    language: readString(body.language) || 'en',
    currentBloomLevel: readString(body.current_bloom_level) || 'REMEMBER',
  };
}

async function hasParentPin(supabase: SupabaseAdminClient, userProfileId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('parent_pins')
    .select('pin_kdf')
    .eq('user_profile_id', userProfileId)
    .maybeSingle();
  if (error) throw error;
  return typeof (data as JsonRecord | null)?.pin_kdf === 'string';
}

async function getOwnerProfile(supabase: SupabaseAdminClient, profileId: string): Promise<JsonRecord | Response> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('subscription_status')
    .eq('id', profileId)
    .maybeSingle();

  if (error) return jsonNoStore({ error: error.message }, { status: 400 });
  return (data ?? {}) as JsonRecord;
}

async function findByClientAction(supabase: SupabaseAdminClient, profileId: string, clientActionId: string) {
  const { data, error } = await supabase
    .from('child_profiles')
    .select('*')
    .eq('owner_profile_id', profileId)
    .eq('client_action_id', clientActionId)
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw error;
  return data as JsonRecord | null;
}

async function countActiveChildren(supabase: SupabaseAdminClient, profileId: string): Promise<number | Response> {
  const { count, error } = await supabase
    .from('child_profiles')
    .select('id', { count: 'exact', head: true })
    .eq('owner_profile_id', profileId)
    .is('deleted_at', null);
  if (error) return jsonNoStore({ error: error.message }, { status: 400 });
  return count ?? 0;
}

async function findDuplicateName(supabase: SupabaseAdminClient, profileId: string, name: string) {
  const { data, error } = await supabase
    .from('child_profiles')
    .select('*')
    .eq('owner_profile_id', profileId)
    .eq('nickname', name)
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw error;
  return data as JsonRecord | null;
}

async function validateCreationWindow(
  supabase: SupabaseAdminClient,
  profileId: string,
  body: ValidChildCreateBody,
): Promise<Response | null> {
  const ownerProfile = await getOwnerProfile(supabase, profileId);
  if (ownerProfile instanceof Response) return ownerProfile;

  const existingByAction = await findByClientAction(supabase, profileId, body.clientActionId);
  if (existingByAction) return jsonNoStore(existingByAction);

  const count = await countActiveChildren(supabase, profileId);
  if (count instanceof Response) return count;

  const maxChildren = getMaxChildrenForSubscription(
    typeof ownerProfile.subscription_status === 'string' ? ownerProfile.subscription_status : null,
  );
  if (count >= maxChildren) return jsonNoStore({ error: `Maximum ${maxChildren} profiles allowed per parent` }, { status: 409 });

  const duplicate = await findDuplicateName(supabase, profileId, body.name);
  if (!duplicate) return null;
  return jsonNoStore({ ...duplicate, isDuplicate: true, message: `Profile "${body.name}" already exists` });
}

async function insertChildProfile(supabase: SupabaseAdminClient, profileId: string, body: ValidChildCreateBody) {
  const resolvedAge = ageFromDob(body.dob) ?? body.age;
  return supabase
    .from('child_profiles')
    .insert({
      id: crypto.randomUUID(),
      owner_profile_id: profileId,
      nickname: body.name,
      age_band: ageBandFromAge(resolvedAge),
      date_of_birth: body.dob,
      avatar_url: body.avatar,
      preferred_language: body.language,
      current_bloom_level: body.currentBloomLevel,
      created_from: body.source,
      client_action_id: body.clientActionId,
    })
    .select('*')
    .single();
}

export default async function handler(req: Request) {
  try {
    if (req.method !== 'POST') return jsonNoStore({ error: 'Method Not Allowed' }, { status: 405 });

    const { profile, supabase } = await verifyRequest(req);
    if (!profile?.id) return jsonNoStore({ error: 'Profile not resolved' }, { status: 400 });

    const body = parseChildCreateBody((await req.json()) as JsonRecord);
    if (body instanceof Response) return body;

    if (!(await hasParentPin(supabase, profile.id))) {
      return jsonNoStore({ error: 'Parent PIN is required before creating child profiles.' }, { status: 403 });
    }

    const blocked = await validateCreationWindow(supabase, profile.id, body);
    if (blocked) return blocked;

    const { data, error } = await insertChildProfile(supabase, profile.id, body);

    if (error || !data) return jsonNoStore({ error: error?.message ?? 'Failed to create profile' }, { status: 400 });
    return jsonNoStore(data, { status: 201 });
  } catch (error) {
    const { message, status } = jsonError(error);
    return jsonNoStore({ error: message }, { status });
  }
}


