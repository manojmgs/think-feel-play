/**
 * LanguageBee per-skill evidence API (D4/D13).
 *
 *   POST ?route=record  { records: EvidenceRecord[] }  → { saved }
 *   GET  ?route=list&profileId=&language=              → { records }
 *
 * Order: authenticate → validate → authorize (child ownership) → execute →
 * minimal response. Writes are idempotent (client-generated ids; replays ignored).
 */
import { verifyRequest, jsonError } from './_lib/auth';
import { assertChildOwnedBy } from './_lib/childOwnership';
import {
  fromEvidenceRow,
  parseEvidenceBatch,
  toEvidenceRow,
  type EvidenceRow,
} from './_lib/skillEvidencePayload';

const TABLE = 'languagebee_skill_evidence';
const MAX_LIST_ROWS = 5000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LANGUAGE_TAG = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i;

function json(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

function httpError(message: string, status: number): Error {
  return Object.assign(new Error(message), { status });
}

async function authenticate(req: Request) {
  const { profile, supabase } = await verifyRequest(req);
  if (!profile) throw httpError('Forbidden', 403);
  return { ownerProfileId: profile.id, db: supabase };
}

async function recordEvidence(req: Request): Promise<Response> {
  const { ownerProfileId, db } = await authenticate(req);
  const batch = parseEvidenceBatch(await req.json().catch(() => null));
  if (!batch.ok) throw httpError(batch.error, 400);

  await assertChildOwnedBy(db, ownerProfileId, batch.childProfileId);
  const rows = batch.records.map(toEvidenceRow);
  const { error } = await db.from(TABLE).upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
  if (error) throw error;
  return json({ saved: rows.length });
}

async function listEvidence(req: Request, url: URL): Promise<Response> {
  const { ownerProfileId, db } = await authenticate(req);
  const childProfileId = url.searchParams.get('profileId') ?? '';
  const language = url.searchParams.get('language') ?? '';
  if (!UUID.test(childProfileId) || !LANGUAGE_TAG.test(language)) throw httpError('Invalid query', 400);

  await assertChildOwnedBy(db, ownerProfileId, childProfileId);
  const { data, error } = await db
    .from(TABLE)
    .select('*')
    .eq('child_profile_id', childProfileId)
    .eq('target_language', language)
    .order('occurred_at', { ascending: true })
    .limit(MAX_LIST_ROWS);
  if (error) throw error;
  const records = ((data ?? []) as EvidenceRow[]).map(fromEvidenceRow).filter((r) => r !== null);
  return json({ records });
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  try {
    const url = new URL(req.url);
    const route = url.searchParams.get('route') ?? '';
    if (req.method === 'POST' && route === 'record') return await recordEvidence(req);
    if (req.method === 'GET' && route === 'list') return await listEvidence(req, url);
    return json({ error: 'Not Found' }, 404);
  } catch (error) {
    const { message, status } = jsonError(error);
    return json({ error: message }, status);
  }
}
