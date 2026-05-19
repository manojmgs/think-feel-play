/**
 * useConsentSync - Unified consent tracking hook
 *
 * Works for all personas (parent, kid, teacher)
 *
 * Features:
 * - Load pending consents from DB (with localStorage fallback)
 * - Record consent acceptance/rejection
 * - Automatic retry queue on auth
 * - Audit trail via timestamps
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { ConsentCloudSync, ConsentRecord } from '@/services/consent/ConsentCloudSync';

interface UseConsentSyncReturn {
  consents: ConsentRecord[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  recordConsent: (
    consentType: string,
    accepted: boolean,
    persona: 'parent' | 'kid' | 'teacher',
    documentUrl?: string
  ) => Promise<void>;
  getConsent: (consentType: string) => ConsentRecord | undefined;
  isConsentAccepted: (consentType: string) => boolean;
}

export function useConsentSync(): UseConsentSyncReturn {
  const { isAuthenticated } = useAuth();

  const [consents, setConsents] = useState<ConsentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load pending consents on mount and when auth changes
  useEffect(() => {
    const loadConsents = async () => {
      try {
        setIsLoading(true);
        console.log('[useConsentSync] Loading pending consents. Auth:', isAuthenticated);

        const loaded = await ConsentCloudSync.getPendingConsents(isAuthenticated);
        setConsents(loaded);
        setError(null);

        console.log('[useConsentSync] Loaded', loaded.length, 'consents');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error loading consents';
        console.warn('[useConsentSync] Error loading consents:', message);
        setError(message);
        setConsents([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadConsents();
  }, [isAuthenticated]);

  // Retry sync queue when user authenticates
  useEffect(() => {
    if (!isAuthenticated) return;

    const retrySyncQueue = async () => {
      try {
        console.log('[useConsentSync] User authenticated, retrying consent sync queue');
        await ConsentCloudSync.retrySyncQueue(true);
        console.log('[useConsentSync] Sync queue retry completed');
      } catch (err) {
        console.warn('[useConsentSync] Error retrying sync queue:', err);
      }
    };

    retrySyncQueue();
  }, [isAuthenticated]);

  // Record a consent (accept or reject)
  const recordConsent = useCallback(
    async (
      consentType: string,
      accepted: boolean,
      persona: 'parent' | 'kid' | 'teacher',
      documentUrl?: string
    ) => {
      try {
        setIsSaving(true);
        console.log('[useConsentSync] Recording consent:', consentType, '=', accepted);

        const result = await ConsentCloudSync.recordConsent(
          consentType,
          accepted,
          persona,
          isAuthenticated,
          documentUrl
        );

        // Update local state immediately
        setConsents(prevConsents => {
          const filtered = prevConsents.filter(
            c => c.consent_type !== consentType || c.persona_role !== persona
          );

          if (!result.success && result.queued) {
            // Add to local state even if queued
            return [...filtered, {
              id: `${consentType}_${persona}_${Date.now()}`,
              consent_type: consentType,
              persona_role: persona,
              accepted,
              given_in_ftue: true,
              [accepted ? 'accepted_at' : 'rejected_at']: new Date().toISOString()
            }];
          }

          return filtered; // Remove from pending if recorded
        });

        console.log('[useConsentSync] Consent recorded:', { consentType, accepted, source: result.source });
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error recording consent';
        console.error('[useConsentSync] Error recording consent:', message);
        setError(message);
      } finally {
        setIsSaving(false);
      }
    },
    [isAuthenticated]
  );

  // Get a specific consent record
  const getConsent = useCallback((consentType: string): ConsentRecord | undefined => {
    return consents.find(c => c.consent_type === consentType);
  }, [consents]);

  // Check if specific consent was accepted
  const isConsentAccepted = useCallback((consentType: string): boolean => {
    const consent = consents.find(c => c.consent_type === consentType);
    return consent ? consent.accepted : false;
  }, [consents]);

  return {
    consents,
    isLoading,
    isSaving,
    error,
    recordConsent,
    getConsent,
    isConsentAccepted
  };
}

