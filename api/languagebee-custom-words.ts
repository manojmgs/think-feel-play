import { verifyRequest, jsonError } from './_lib/auth';


type JsonRecord = Record<string, unknown>;

type CustomWordRow = {
  id: string;
  user_profile_id: string;
  word: string;
  language: string;
  definition: string | null;
  created_at: string;
};

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

function routeOf(url: URL): string {
  return String(url.searchParams.get('route') || '').trim();
}

function rowToResponse(row: CustomWordRow) {
  return {
    id: row.id,
    parentUserId: row.user_profile_id,
    word: row.word,
    language: row.language,
    definition: row.definition,
    createdAt: row.created_at,
    updatedAt: row.created_at,
  };
}

async function listCustomWords(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const language = String(url.searchParams.get('language') || '').trim();

  let query = supabase
    .from('parent_custom_words')
    .select('*')
    .eq('user_profile_id', profile.id)
    .order('created_at', { ascending: false });

  if (language) query = query.eq('language', language);

  const { data, error } = await query;
  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json((data ?? []).map((row) => rowToResponse(row as CustomWordRow)));
}

async function createCustomWord(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const body = (await req.json().catch(() => ({}))) as JsonRecord;
  const word = String(body.word ?? body.term ?? '').trim();
  if (!word) throw Object.assign(new Error('word is required'), { status: 400 });

  const { data, error } = await supabase
    .from('parent_custom_words')
    .insert({
      user_profile_id: profile.id,
      word,
      language: String(body.language ?? 'en') || 'en',
      definition: body.definition != null ? String(body.definition) : null,
    })
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Failed to create custom word'), { status: 400 });
  return json({ id: String((data as JsonRecord).id) }, 201);
}

async function updateCustomWord(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const id = String(url.searchParams.get('id') || '').trim();
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  const body = (await req.json().catch(() => ({}))) as JsonRecord;
  const updates: JsonRecord = {};
  if (body.word != null || body.term != null) updates.word = String(body.word ?? body.term).trim();
  if (body.language != null) updates.language = String(body.language).trim();
  if (body.definition !== undefined) updates.definition = body.definition == null ? null : String(body.definition);

  if (Object.keys(updates).length === 0) throw Object.assign(new Error('No valid fields to update'), { status: 400 });

  const { data, error } = await supabase
    .from('parent_custom_words')
    .update(updates)
    .eq('id', id)
    .eq('user_profile_id', profile.id)
    .select('*')
    .single();

  if (error || !data) throw Object.assign(new Error(error?.message || 'Custom word not found'), { status: 404 });
  return json({ ok: true, word: rowToResponse(data as CustomWordRow) });
}

async function deleteCustomWord(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw Object.assign(new Error('Forbidden'), { status: 403 });

  const url = new URL(req.url);
  const id = String(url.searchParams.get('id') || '').trim();
  if (!id) throw Object.assign(new Error('id is required'), { status: 400 });

  const { error } = await supabase
    .from('parent_custom_words')
    .delete()
    .eq('id', id)
    .eq('user_profile_id', profile.id);

  if (error) throw Object.assign(new Error(error.message), { status: 400 });
  return json({ ok: true });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    const route = routeOf(new URL(req.url));

    if (req.method === 'GET' && route === 'list-parent-custom-words') return await listCustomWords(req);
    if (req.method === 'POST' && route === 'create-parent-custom-word') return await createCustomWord(req);
    if (req.method === 'PUT' && route === 'update-parent-custom-word') return await updateCustomWord(req);
    if (req.method === 'DELETE' && route === 'delete-parent-custom-word') return await deleteCustomWord(req);

    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}

