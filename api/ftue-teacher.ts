import { verifyRequest, jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';

export const config = { runtime: 'nodejs20.x' };

/**
 * Teacher FTUE Endpoint
 *
 * GET /api/ftue-teacher - Load teacher FTUE state
 * POST /api/ftue-teacher - Save teacher FTUE state
 *
 * Handles: teacher_name, teacher_email, teacher_institution, teacher_path, school_code, language
 * Database: ftue_state table, role='teacher'
 */

async function getFTUEState(supabase: any, userProfileId: string) {
  const { data, error } = await supabase
    .from('ftue_state')
    .select('*')
    .eq('auth_user_id', userProfileId)
    .eq('role', 'teacher')
    .maybeSingle();

  if (error) {
    console.error('[ftue-teacher] Error fetching FTUE state:', error);
    throw error;
  }

  return data ?? null;
}

async function saveFTUEState(supabase: any, userProfileId: string, state: Record<string, any>) {
  // Validate teacher_path if provided
  if (state.teacher_path && !['school', 'independent'].includes(state.teacher_path)) {
    throw Object.assign(new Error('Invalid teacher_path. Must be "school" or "independent"'), { status: 400 });
  }

  const { data, error } = await supabase
    .from('ftue_state')
    .upsert({
      auth_user_id: userProfileId,
      role: 'teacher',
      ...state,
      updated_at: new Date().toISOString(),
      sync_status: 'synced'
    }, {
      onConflict: 'auth_user_id,role'
    })
    .select()
    .single();

  if (error) {
    console.error('[ftue-teacher] Error saving FTUE state:', error);
    throw error;
  }

  console.log('[ftue-teacher] Saved teacher FTUE state for user:', userProfileId);
  return data;
}

export default async function handler(req: Request) {
  try {
    const { user, profile, supabase } = await verifyRequest(req);

    if (!profile?.id) {
      return jsonError('Profile not found', 404);
    }

    const userProfileId = profile.id;

    // GET: Load teacher FTUE state
    if (req.method === 'GET') {
      console.log('[ftue-teacher] Loading FTUE state for teacher:', userProfileId);

      const state = await getFTUEState(supabase, userProfileId);

      if (!state) {
        return Response.json({
          state: null,
          message: 'No existing teacher FTUE state',
          source: 'database'
        });
      }

      return Response.json({
        state,
        message: 'Loaded teacher FTUE state',
        source: 'database'
      });
    }

    // POST: Save teacher FTUE state
    if (req.method === 'POST') {
      const bodyText = await req.text();
      const body = JSON.parse(bodyText) as Record<string, any>;

      console.log('[ftue-teacher] Saving FTUE state for teacher:', userProfileId, {
        has_name: !!body.teacher_name,
        has_email: !!body.teacher_email,
        has_institution: !!body.teacher_institution,
        teacher_path: body.teacher_path,
        has_school_code: !!body.school_code,
        language: body.language
      });

      // Validate: at least one field required
      if (!body.teacher_name && !body.teacher_email && !body.teacher_institution && !body.teacher_path && !body.school_code && !body.language) {
        return jsonError('At least one field is required', 400);
      }

      const savedState = await saveFTUEState(supabase, userProfileId, body);

      return Response.json({
        id: savedState.id,
        state: savedState,
        message: 'Teacher FTUE state saved',
        source: 'database',
        saved: true
      });
    }

    return jsonError('Method not allowed', 405);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = (error as any)?.status || 500;
    console.error('[ftue-teacher] Error:', message);
    return jsonError(message, status);
  }
}

