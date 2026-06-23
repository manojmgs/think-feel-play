/**
 * Sync Handlers — Registers flush handlers for the OfflineSyncQueue.
 *
 * Each handler maps a SyncItemType to a function that calls the backend
 * via ApiClient. Called once at bootstrap (composition root).
 *
 * @module services/storage/syncHandlers
 */

import { registerSyncHandler } from './OfflineSyncQueue';
import { ApiClient } from '@/services/api/ApiClient';
import { toCloudProfilePayload } from '@/hooks/profile/cloudProfilePayload';

/**
 * Register all offline sync flush handlers.
 * Must be called once at app startup (after bootstrap).
 */
export function registerAllSyncHandlers(): void {
  // ─── profile:create ──────────────────────────────────────────────────────
  registerSyncHandler('profile:create', async (item) => {
    try {
      const payload = toCloudProfilePayload(item.payload as Record<string, unknown>);
      if (!payload) {
        console.warn('[syncHandlers] Skipping queued profile create without explicit child profile');
        return { success: true };
      }
      const response = await ApiClient.profiles.create(payload);
      if (response.error) {
        const isPermanent = response.status === 400 || response.status === 409;
        return { success: false, permanent: isPermanent };
      }
      return { success: true };
    } catch {
      return { success: false };
    }
  });

  // ─── profile:update ──────────────────────────────────────────────────────
  registerSyncHandler('profile:update', async (item) => {
    try {
      const payload = item.payload as { id: number; updates: Record<string, unknown> };
      const response = await ApiClient.profiles.update(payload.id, payload.updates);
      if (response.error) {
        const isPermanent = response.status === 400 || response.status === 404;
        return { success: false, permanent: isPermanent };
      }
      return { success: true };
    } catch {
      return { success: false };
    }
  });

  // ─── profile:delete ──────────────────────────────────────────────────────
  registerSyncHandler('profile:delete', async (item) => {
    try {
      const payload = item.payload as { id: number };
      const response = await ApiClient.profiles.delete(payload.id);
      if (response.error) {
        const isPermanent = response.status === 404;
        return { success: false, permanent: isPermanent };
      }
      return { success: true };
    } catch {
      return { success: false };
    }
  });

  // ─── session:save ────────────────────────────────────────────────────────
  registerSyncHandler('session:save', async (item) => {
    try {
      const payload = item.payload as {
        sessionId?: number;
        profileId?: number;
        gameType?: string;
        questions?: unknown[];
        [key: string]: unknown;
      };

      // If we have a sessionId, update existing session
      if (payload.sessionId) {
        const response = await ApiClient.sessions.update(payload.sessionId, payload);
        if (response.error) {
          const isPermanent = response.status === 404;
          return { success: false, permanent: isPermanent };
        }

        // Also record questions if present
        if (payload.questions && payload.questions.length > 0) {
          await ApiClient.sessions.recordQuestions(
            payload.sessionId,
            payload.questions as never[]
          );
        }
        return { success: true };
      }

      // Otherwise create new session
      const response = await ApiClient.sessions.create(payload);
      if (response.error) {
        const isPermanent = response.status === 400;
        return { success: false, permanent: isPermanent };
      }
      return { success: true };
    } catch {
      return { success: false };
    }
  });

  // ─── ftue:complete ───────────────────────────────────────────────────────
  registerSyncHandler('ftue:complete', async (item) => {
    try {
      const payload = item.payload as Parameters<typeof ApiClient.ftue.complete>[0];
      const explicitParentChildName = payload.role === 'parent'
        ? String(payload.childProfile?.name ?? '').trim()
        : '';

      if (payload.role === 'parent' && !explicitParentChildName) {
        console.warn('[syncHandlers] Skipping parent FTUE replay without explicit child profile');
        return { success: true };
      }

      const response = await ApiClient.ftue.complete(payload);
      if (response.error) {
        const isPermanent = response.status === 400 || response.status === 409;
        return { success: false, permanent: isPermanent };
      }
      return { success: true };
    } catch {
      return { success: false };
    }
  });

  // ─── question:submit ─────────────────────────────────────────────────────
  registerSyncHandler('question:submit', async (item) => {
    try {
      const payload = item.payload as Record<string, unknown>;
      const response = await ApiClient.questions.createCustom(payload);
      if (response.error) {
        const isPermanent = response.status === 400 || response.status === 422;
        return { success: false, permanent: isPermanent };
      }
      return { success: true };
    } catch {
      return { success: false };
    }
  });

  // ─── consent:save (Sprint 3 — GDPR sync, only when analytics consent given) ──
  registerSyncHandler('consent:save', async (item) => {
    try {
      const payload = item.payload as {
        email: string;
        consent: Record<string, unknown>;
        acceptedAt: string;
        consentVersion?: string;
        locale?: string;
      };

      // Direct Supabase call (migrated from ApiClient.parent.saveConsent which called /api endpoint)
      const { supabase } = await import('@/lib/supabase');
      const { error } = await supabase
        .from('parent_consents')
        .upsert({
          email: payload.email,
          consent_data: payload.consent,
          accepted_at: payload.acceptedAt,
          policy_version: payload.consentVersion,
          preferred_language: payload.locale || 'en',
        }, { onConflict: 'email' });

      if (error) {
        // Permanent failures (validation errors)
        const isPermanent = error.code?.startsWith('PGRST') || false;
        return { success: false, permanent: isPermanent };
      }
      return { success: true };
    } catch {
      return { success: false };
    }
  });

  // runtime durability records are local-only; flush prunes queue once online.
  registerSyncHandler('runtime:offline_write', async () => {
    return { success: true };
  });
}

