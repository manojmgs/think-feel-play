import { verifyRequest, jsonError } from './_lib/auth';
import { jsonNoStore } from './_lib/httpCache';

type FtueRole = 'parent' | 'teacher' | 'kid';
type SupabaseAdminClient = Awaited<ReturnType<typeof verifyRequest>>['supabase'];

interface ParentCompletionFacts {
  hasConsent: boolean;
  hasPin: boolean;
  hasChild: boolean;
  firstChildDeferred: boolean;
  userProfileId: string | null;
}

interface FtueCompleteBody {
  role: FtueRole;
  parentName: string;
  childProfile: FtueChildProfile | null;
  language: string;
}

interface FtueChildProfile {
  name: string;
  avatar: string | null;
  age: number;
  dob: string | null;
  language: string;
  ageBand: string;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? value as Record<string, unknown> : {};
}

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function readAge(value: unknown): number | null {
  const age = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(age) && age >= 3 && age <= 17 ? age : null;
}

function getAgeBand(age: number): string {
  if (age <= 5) return '3-5';
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

function readRole(value: unknown): FtueRole | null {
  return value === 'parent' || value === 'teacher' || value === 'kid' ? value : null;
}

function readChildProfile(value: unknown, fallbackLanguage: string): FtueChildProfile | null {
  const child = asRecord(value);
  const name = readString(child.name);
  const avatar = readString(child.avatar);
  const dob = readString(child.dob ?? child.date_of_birth ?? child.dateOfBirth);
  const age = readAge(child.age);
  if (!name || name.toLowerCase() === 'child' || !avatar || !dob || age === null) return null;
  return {
    name,
    avatar,
    age,
    dob,
    language: readString(child.language) || fallbackLanguage,
    ageBand: getAgeBand(age),
  };
}

async function hasFirstChildDeferred(supabase: SupabaseAdminClient, authUserId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('ftue_state')
    .select('first_child_deferred_at')
    .eq('auth_user_id', authUserId)
    .eq('role', 'parent')
    .maybeSingle();

  if (error) throw error;
  return typeof (data as Record<string, unknown> | null)?.first_child_deferred_at === 'string';
}

async function hasAcceptedParentConsent(supabase: SupabaseAdminClient, authUserId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('consent_records')
    .select('id')
    .eq('auth_user_id', authUserId)
    .eq('persona_role', 'parent')
    .eq('accepted', true)
    .limit(1);
  if (error) throw error;
  return Array.isArray(data) && data.length > 0;
}

async function hasParentPin(supabase: SupabaseAdminClient, userProfileId: string | null): Promise<boolean> {
  if (!userProfileId) return false;
  const { data, error } = await supabase
    .from('parent_pins')
    .select('pin_kdf')
    .eq('user_profile_id', userProfileId)
    .maybeSingle();
  if (error) throw error;
  return typeof (data as Record<string, unknown> | null)?.pin_kdf === 'string';
}

async function hasChildProfile(supabase: SupabaseAdminClient, userProfileId: string | null): Promise<boolean> {
  if (!userProfileId) return false;
  const { count, error } = await supabase
    .from('child_profiles')
    .select('id', { count: 'exact', head: true })
    .eq('owner_profile_id', userProfileId)
    .is('deleted_at', null);
  if (error) throw error;
  return (count ?? 0) > 0;
}

async function getParentCompletionFacts(
  supabase: SupabaseAdminClient,
  authUserId: string,
  userProfileId: string | null,
): Promise<ParentCompletionFacts> {
  const [hasConsent, hasPin, hasChild, firstChildDeferred] = await Promise.all([
    hasAcceptedParentConsent(supabase, authUserId),
    hasParentPin(supabase, userProfileId),
    hasChildProfile(supabase, userProfileId),
    hasFirstChildDeferred(supabase, authUserId),
  ]);
  return { hasConsent, hasPin, hasChild, firstChildDeferred, userProfileId };
}

async function validateParentCompletion(
  supabase: SupabaseAdminClient,
  authUserId: string,
  userProfileId: string | null,
  body: FtueCompleteBody,
): Promise<Response | null> {
  if (body.role !== 'parent') return null;

  const facts = await getParentCompletionFacts(supabase, authUserId, userProfileId);
  console.info('[ftue-complete] Parent completion facts resolved', {
    authUserId,
    hasChildPayload: body.childProfile !== null,
    facts,
  });

  if (!facts.hasConsent) return jsonNoStore({ error: 'Parent consent must be saved before completion.' }, { status: 409 });
  if (!facts.hasPin) return jsonNoStore({ error: 'Parent PIN must be set before completion.' }, { status: 409 });
  if (body.childProfile || facts.hasChild || facts.firstChildDeferred) return null;
  return jsonNoStore({ error: 'Parent FTUE requires a child profile or deferred child setup.' }, { status: 400 });
}

function parseBody(rawBody: unknown): FtueCompleteBody | Response {
  const body = asRecord(rawBody);
  const role = readRole(body.role);
  const parentName = readString(body.parentName);
  const language = readString(body.language) || 'en';
  if (!role) return jsonNoStore({ error: 'Valid role is required (parent, teacher, or kid)' }, { status: 400 });
  if (!parentName) return jsonNoStore({ error: 'Name is required' }, { status: 400 });
  const childProfile = readChildProfile(body.childProfile, language);
  return { role, parentName, language, childProfile };
}

function buildRpcChildData(body: FtueCompleteBody, email: string | null | undefined): Record<string, unknown> {
  return {
    role: body.role === 'kid' ? 'parent' : body.role,
    language: body.language,
    email: email ?? null,
    childProfile: body.childProfile
      ? { ...body.childProfile, dateOfBirth: body.childProfile.dob, date_of_birth: body.childProfile.dob }
      : null,
  };
}

async function completeFtue(supabase: SupabaseAdminClient, authUserId: string, email: string | null | undefined, body: FtueCompleteBody) {
  return supabase.rpc('ftue_complete_atomic', {
    p_auth_user_id: authUserId,
    p_display_name: body.parentName,
    p_child_data: buildRpcChildData(body, email),
  });
}

function successResponse(data: unknown, body: FtueCompleteBody, email: string | null | undefined): Response {
  const result = Array.isArray(data) ? data[0] : asRecord(data);
  const userProfileId = result.user_profile_id ?? result.userId ?? null;
  const childProfileId = result.child_profile_id ?? result.childId ?? null;
  return jsonNoStore({
    success: true,
    user: {
      id: userProfileId,
      displayName: body.parentName,
      role: body.role === 'kid' ? 'parent' : body.role,
      email: email ?? null,
    },
    profile: childProfileId ? { id: childProfileId } : null,
    message: 'FTUE completed successfully',
  }, { status: 201 });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    if (req.method !== 'POST') return jsonNoStore({ error: 'Method Not Allowed' }, { status: 405 });
    const { user, profile, supabase } = await verifyRequest(req);
    const parsed = parseBody(await req.json());
    if (parsed instanceof Response) return parsed;

    const validationError = await validateParentCompletion(supabase, user.id, profile?.id ?? null, parsed);
    if (validationError) return validationError;

    const { data, error } = await completeFtue(supabase, user.id, user.email, parsed);
    if (error) return jsonNoStore({ error: error.message }, { status: 400 });
    return successResponse(data, parsed, user.email);
  } catch (error: unknown) {
    const { message, status } = jsonError(error);
    return jsonNoStore({ error: message }, { status });
  }
}