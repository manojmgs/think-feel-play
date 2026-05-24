import { jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';
import { methodNotAllowed, parseDemoSessionUpdate, readJsonBody, updateDemoSession } from './_lib/demo';

/** Public demo update endpoint. Appends answers and milestone progress. */
export default async function handler(req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return methodNotAllowed();
    const supabase = createSupabaseAdminClient();
    const payload = parseDemoSessionUpdate(await readJsonBody(req));
    return Response.json(await updateDemoSession(supabase, payload));
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

export const config = { runtime: 'nodejs20.x' };

