/**
 * useLanguageSyncOnAuth - Syncs pending language preferences when user authenticates
 *
 * Purpose:
 * - When user logs in, check if there were any pending language preference syncs
 * - Retry the sync queue to push any offline language choices to the database
 */

import { useEffect } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { CloudLanguageService } from '@/services/language/cloudLanguageService';

export function useLanguageSyncOnAuth() {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    console.log('[useLanguageSyncOnAuth] User authenticated, retrying language sync queue');

    // Retry any pending language syncs
    CloudLanguageService.retrySyncQueue(true).catch(error => {
      console.warn('[useLanguageSyncOnAuth] Error retrying sync queue:', error);
    });
  }, [isAuthenticated, user?.id]);
}

