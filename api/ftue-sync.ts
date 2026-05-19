import { verifyRequest, jsonError } from './_lib/auth';

export const config = { runtime: 'nodejs20.x' };

/**
 * FTUE Sync Endpoint
 *
 * POST /api/ftue-sync - Retry pending offline syncs
 * GET /api/ftue-sync-status - Check sync queue status
 *
 * Purpose: Handles retry logic for changes that failed to sync when offline
 * Note: Actual sync queue is managed client-side via FTUECloudSync service
 * This endpoint is for future server-side queue management if needed
 */

export default async function handler(req: Request) {
  try {
    const { user, profile, supabase } = await verifyRequest(req);

    if (!profile?.id) {
      return jsonError('Profile not found', 404);
    }

    const userProfileId = profile.id;

    // GET: Check sync queue status (for monitoring)
    if (req.method === 'GET') {
      const url = new URL(req.url);
      const route = url.searchParams.get('route');

      if (route === 'status') {
        console.log('[ftue-sync] Checking sync queue status for user:', userProfileId);

        // In future: query ftue_sync_queue table for pending items
        // For now: return placeholder saying client manages queue

        return Response.json({
          message: 'Sync queue status (client-side queue)',
          note: 'Queue is managed via FTUECloudSync service on client',
          hint: 'Check browser localStorage: ftue_sync_queue_v1',
          user: userProfileId
        });
      }

      return Response.json({
        message: 'Use ?route=status for queue status'
      });
    }

    // POST: Retry pending syncs
    // In future: Server-side queue retry logic
    if (req.method === 'POST') {
      const bodyText = await req.text();
      let body: Record<string, any> = {};

      if (bodyText) {
        body = JSON.parse(bodyText);
      }

      console.log('[ftue-sync] Retry sync triggered for user:', userProfileId, {
        entity_type: body.entity_type,
        entity_id: body.entity_id
      });

      // Future: Implement server-side retry logic here
      // For now: acknowledge receipt

      return Response.json({
        message: 'Sync retry received',
        note: 'Client-side queue is automatically retried via FTUECloudSync',
        received: {
          user: userProfileId,
          entity_type: body.entity_type || 'unknown',
          timestamp: new Date().toISOString()
        }
      });
    }

    return jsonError('Method not allowed', 405);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status = (error as any)?.status || 500;
    console.error('[ftue-sync] Error:', message);
    return jsonError(message, status);
  }
}

