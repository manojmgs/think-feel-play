import { verifyRequest, jsonError } from './_lib/auth';
import {
  hasFtueDraftPayload,
  mapFtueDraftToRow,
  mapFtueRowToDraft,
} from './_lib/ftueStatePayload';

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
  const teacherPath = state.teacherPath ?? state.teacher_path;
  if (teacherPath && !['school', 'independent'].includes(String(teacherPath))) {
    throw Object.assign(new Error('Invalid teacher_path. Must be "school" or "independent"'), { status: 400 });
  }

  const row = mapFtueDraftToRow('teacher', userProfileId, state);

  const { data, error } = await supabase
    .from('ftue_state')
    .upsert(row, {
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

export const config = { runtime: 'edge' };

export default async function handler(req: Request) {
  try {
    const { user, supabase } = await verifyRequest(req);
    const userProfileId = user.id;

    // GET: Load teacher FTUE state
    if (req.method === 'GET') {
      console.log('[ftue-teacher] Loading FTUE state for teacher:', userProfileId);

      const state = await getFTUEState(supabase, userProfileId);

      if (!state) {
        return Response.json({ state: null, message: 'No existing teacher FTUE state', source: 'database' });
      }

      return Response.json({
        state: mapFtueRowToDraft('teacher', state as Record<string, unknown>),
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

      if (!hasFtueDraftPayload(body)) {
        return Response.json({ error: 'At least one field is required' }, { status: 400 });
      }

      const savedState = await saveFTUEState(supabase, userProfileId, body);

      return Response.json({
        id: savedState.id,
        state: mapFtueRowToDraft('teacher', savedState as Record<string, unknown>),
        message: 'Teacher FTUE state saved',
        source: 'database',
        saved: true
      });
    }

    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = (error as any)?.status || 500;
    console.error('[ftue-teacher] Error:', message);
    return Response.json({ error: message }, { status });
  }
}


