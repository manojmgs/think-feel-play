import { jsonError, verifyRequest } from './_lib/auth';
import { convertDemoSession, methodNotAllowed, parseDemoSessionConvert, readJsonBody } from './_lib/demo';

function normalizeEmail(value: string | null | undefined): string {
  return value?.trim().toLowerCase() ?? '';
}

/** Secured demo conversion endpoint. Marks the linked demo row as migrated. */
export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return methodNotAllowed();

    const { user, supabase } = await verifyRequest(req);
    if (!user) return new Response('Unauthorized', { status: 401 });

    const payload = parseDemoSessionConvert(await readJsonBody(req));

    const { data: demoSession, error: demoSessionError } = await supabase
      .from('demo_sessions')
      .select('id, email')
      .eq('id', payload.sessionId)
      .maybeSingle();

    if (demoSessionError) {
      throw Object.assign(new Error(demoSessionError.message), { status: 400 });
    }
    if (!demoSession) {
      throw Object.assign(new Error('Demo session not found'), { status: 404 });
    }
    if (normalizeEmail(demoSession.email) !== normalizeEmail(user.email)) {
      return new Response('Forbidden', { status: 403 });
    }

    const { data: realProfile, error: realProfileError } = await supabase
      .from('user_profiles')
      .select('id, auth_user_id')
      .eq('id', payload.realProfileId)
      .maybeSingle();

    if (realProfileError) {
      throw Object.assign(new Error(realProfileError.message), { status: 400 });
    }
    if (!realProfile || realProfile.auth_user_id !== user.id) {
      return new Response('Forbidden', { status: 403 });
    }

    return Response.json(await convertDemoSession(supabase, payload));
  } catch (error) {
    const { message, status } = jsonError(error);
    if (status === 401) return new Response('Unauthorized', { status: 401 });
    return Response.json({ error: message }, { status });
  }
}


