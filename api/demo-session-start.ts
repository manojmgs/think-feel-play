import { jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';
import { methodNotAllowed, parseDemoSessionStart, readJsonBody, startDemoSession } from './_lib/demo';

/** Public demo start endpoint. Creates analytics row and optional restore row. */
export default async function handler(req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return methodNotAllowed();
    const supabase = createSupabaseAdminClient();
    const payload = parseDemoSessionStart(await readJsonBody(req));
    const result = await startDemoSession(supabase, payload);
    return Response.json(result, { status: 201 });
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

export const config = { runtime: 'nodejs20.x' };

