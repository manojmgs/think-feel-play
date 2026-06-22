import { verifyRequest, jsonError } from './_lib/auth';
import {
  hasFtueDraftPayload,
  mapFtueDraftToRow,
  mapFtueRowToDraft,
} from './_lib/ftueStatePayload';

/**
 * Kid FTUE Endpoint
 *
 * GET /api/ftue-kid - Load kid FTUE state
 * POST /api/ftue-kid - Save kid FTUE state
 *
 * Handles: kid_name, kid_age, avatar_config, language, age_group
 * Database: ftue_state table, role='kid'
 */

async function getFTUEState(supabase: any, userProfileId: string) {
  const { data, error } = await supabase
    .from('ftue_state')
    .select('*')
    .eq('auth_user_id', userProfileId)
    .eq('role', 'kid')
    .maybeSingle();

  if (error) {
    console.error('[ftue-kid] Error fetching FTUE state:', error);
    throw error;
  }

  return data ?? null;
}

async function saveFTUEState(supabase: any, userProfileId: string, state: Record<string, any>) {
  const row = mapFtueDraftToRow('kid', userProfileId, state);

  const { data, error } = await supabase
    .from('ftue_state')
    .upsert(row, {
      onConflict: 'auth_user_id,role'
    })
    .select()
    .single();

  if (error) {
    console.error('[ftue-kid] Error saving FTUE state:', error);
    throw error;
  }

  console.log('[ftue-kid] Saved kid FTUE state for user:', userProfileId);
  return data;
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    const { user, supabase } = await verifyRequest(req);
    const userProfileId = user.id;

    // GET: Load kid FTUE state
    if (req.method === 'GET') {
      console.log('[ftue-kid] Loading FTUE state for kid:', userProfileId);

      const state = await getFTUEState(supabase, userProfileId);

      if (!state) {
        return Response.json({ state: null, message: 'No existing kid FTUE state', source: 'database' });
      }

      return Response.json({
        state: mapFtueRowToDraft('kid', state as Record<string, unknown>),
        message: 'Loaded kid FTUE state',
        source: 'database'
      });
    }

    // POST: Save kid FTUE state
    if (req.method === 'POST') {
      const bodyText = await req.text();
      const body = JSON.parse(bodyText) as Record<string, any>;

      console.log('[ftue-kid] Saving FTUE state for kid:', userProfileId, {
        has_name: !!body.kid_name,
        age: body.kid_age,
        language: body.language,
        has_avatar: !!body.avatar_config
      });

      if (!hasFtueDraftPayload(body)) {
        return Response.json({ error: 'At least one field is required' }, { status: 400 });
      }

      const savedState = await saveFTUEState(supabase, userProfileId, body);

      return Response.json({
        id: savedState.id,
        state: mapFtueRowToDraft('kid', savedState as Record<string, unknown>),
        message: 'Kid FTUE state saved',
        source: 'database',
        saved: true
      });
    }

    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = (error as any)?.status || 500;
    console.error('[ftue-kid] Error:', message);
    return Response.json({ error: message }, { status });
  }
}


