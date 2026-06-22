/**
 * api/session-end.ts — Session End Handler
 *
 * Called by the client after every session completes.
 * NEVER blocks the child experience — client fires and forgets.
 *
 * Runs mastery update + age band progression in parallel via Promise.allSettled.
 * Neither failure blocks the response.
 *
 * Auth: Bearer JWT — verified against Supabase.
 * Uses: service_role key (server-side only, never in browser).
 *
 * Sprint K2 — Task 4
 */

import { verifyRequest, jsonError } from './_lib/auth';
import { updateMasteryAfterSession } from '../apps/web/src/services/mastery/masteryRecordsService';
import { checkAndUpdateAgeBand } from '../apps/web/src/services/progression/ageBandProgressionService';

interface SessionEndBody {
  sessionId: string;
  childProfileId: string;
  ageBand: string;
}

export const config = { runtime: 'edge' };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  // 1. Auth verification
  // If SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY are missing (e.g. local dev without .env.local),
  // return 503 with a clear message rather than a generic 500.
  let ctx;
  try {
    ctx = await verifyRequest(req);
  } catch (err) {
    const { message, status } = jsonError(err);
    console.error('[session-end] Auth failed:', message, { status });
    return Response.json({ error: message }, { status });
  }

  void ctx; // auth verified — user identity available if needed for audit

  // 2. Parse payload
  let body: SessionEndBody;
  try {
    body = await req.json() as SessionEndBody;
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { sessionId, childProfileId, ageBand } = body;

  if (!sessionId || !childProfileId || !ageBand) {
    return Response.json(
      { error: 'Missing required fields: sessionId, childProfileId, ageBand' },
      { status: 400 },
    );
  }

  // 3. Run mastery + progression in parallel
  // Neither should block the child experience.
  // allSettled: both run regardless of individual failure.
  const results = await Promise.allSettled([
    updateMasteryAfterSession(childProfileId, sessionId),
    checkAndUpdateAgeBand(childProfileId, ageBand),
  ]);

  // Log any failures (non-blocking)
  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      const label = i === 0 ? 'masteryUpdate' : 'ageBandProgression';
      console.error(`[session-end] ${label} failed`, {
        sessionId,
        childProfileId,
        error: result.reason instanceof Error ? result.reason.message : String(result.reason),
      });
    }
  });

  return Response.json({ updated: true });
}

