import { jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';
import { convertDemoSession, methodNotAllowed, parseDemoSessionConvert, readJsonBody } from './_lib/demo';

/** Public demo conversion endpoint. Marks the linked demo row as migrated. */
export default async function handler(req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return methodNotAllowed();
    const supabase = createSupabaseAdminClient();
    const payload = parseDemoSessionConvert(await readJsonBody(req));
    return Response.json(await convertDemoSession(supabase, payload));
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

export const config = { runtime: 'nodejs20.x' };

