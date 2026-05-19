import { verifyRequest, jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';

export const config = { runtime: 'nodejs20.x' };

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
  const { data, error } = await supabase
    .from('ftue_state')
    .upsert({
      auth_user_id: userProfileId,
      role: 'kid',
      ...state,
      updated_at: new Date().toISOString(),
      sync_status: 'synced'
    }, {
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

export default async function handler(req: Request) {
  try {
    const { user, profile, supabase } = await verifyRequest(req);

    if (!profile?.id) {
      return jsonError('Profile not found', 404);
    }

    const userProfileId = profile.id;

    // GET: Load kid FTUE state
    if (req.method === 'GET') {
      console.log('[ftue-kid] Loading FTUE state for kid:', userProfileId);

      const state = await getFTUEState(supabase, userProfileId);

      if (!state) {
        return Response.json({
          state: null,
          message: 'No existing kid FTUE state',
          source: 'database'
        });
      }

      return Response.json({
        state,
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

      // Validate: at least one field required
      if (!body.kid_name && !body.kid_age && !body.language && !body.avatar_config) {
        return jsonError('At least one field is required', 400);
      }

      const savedState = await saveFTUEState(supabase, userProfileId, body);

      return Response.json({
        id: savedState.id,
        state: savedState,
        message: 'Kid FTUE state saved',
        source: 'database',
        saved: true
      });
    }

    return jsonError('Method not allowed', 405);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = (error as any)?.status || 500;
    console.error('[ftue-kid] Error:', message);
    return jsonError(message, status);
  }
}

