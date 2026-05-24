import { jsonError } from './_lib/auth';
import { createSupabaseAdminClient } from './_lib/supabaseAdmin';
import { methodNotAllowed, parseDemoAnalyticsEvent, readJsonBody, trackDemoAnalyticsEvent } from './_lib/demo';

/** Public demo analytics event endpoint for non-authenticated demo usage. */
export default async function handler(req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return methodNotAllowed();
    const supabase = createSupabaseAdminClient();
    const payload = parseDemoAnalyticsEvent(await readJsonBody(req));
    return Response.json(await trackDemoAnalyticsEvent(supabase, payload));
  } catch (error) {
    const { message, status } = jsonError(error);
    return Response.json({ error: message }, { status });
  }
}

export const config = { runtime: 'nodejs20.x' };

