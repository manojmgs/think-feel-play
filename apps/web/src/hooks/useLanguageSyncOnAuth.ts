/**
 * useLanguageSyncOnAuth - Syncs pending language preferences when user authenticates
 *
 * Purpose:
 * - When user logs in, check if there were any pending language preference syncs
 * - Retry the sync queue to push any offline language choices to the database
 */

import { useEffect } from 'react';
import { CloudLanguageService } from '@/services/language/cloudLanguageService';
import { useAuth } from '@/contexts/useAuth';

export function useLanguageSyncOnAuth() {
  // useAuth throws when no AuthProvider is present — make this hook tolerant so
  // components that render LanguageProvider in isolation (tests) don't fail.
  let isAuthenticated = false;
  let userId: string | undefined;
  let accessToken: string | undefined;

  try {
    const auth = useAuth();
    isAuthenticated = !!auth.isAuthenticated;
    userId = auth.user?.id;
    accessToken = auth.session?.access_token;
  } catch (e) {
    // No AuthProvider in the tree — skip background sync.
    return;
  }

  useEffect(() => {
    if (!isAuthenticated || !userId || !accessToken) return;

    console.log('[useLanguageSyncOnAuth] User authenticated, retrying language sync queue');

    CloudLanguageService.retrySyncQueue(true, accessToken).catch(error => {
      console.warn('[useLanguageSyncOnAuth] Error retrying sync queue:', error);
    });
  }, [accessToken, isAuthenticated, userId]);
}

