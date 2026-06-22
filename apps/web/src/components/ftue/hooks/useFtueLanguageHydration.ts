import { useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SupportedLanguage } from '@/contexts/i18n';
import { CloudLanguageService } from '@/services/language/cloudLanguageService';
import type { FTUEState } from '../ftueFlow.types';

interface UseFtueLanguageHydrationProps {
  draftHydrated: boolean;
  isAuthenticated: boolean;
  accessToken?: string;
  state: FTUEState;
  setState: (updater: FTUEState | ((prev: FTUEState) => FTUEState)) => void;
}

/**
 * Hydrates language preference from cloud state into the active LanguageContext.
 */
export function useFtueLanguageHydration({
  draftHydrated,
  isAuthenticated,
  accessToken,
  state,
  setState,
}: UseFtueLanguageHydrationProps): void {
  const { language: contextLanguage, setLanguage } = useLanguage();

  useEffect(() => {
    if (!draftHydrated) return;

    void (async () => {
      const cloudLanguage = await CloudLanguageService.getLanguagePreference(isAuthenticated, accessToken);
      if (cloudLanguage && cloudLanguage !== contextLanguage) {
        setLanguage(cloudLanguage as SupportedLanguage);
      }
      if (state.language === '' && cloudLanguage) {
        setState((previousState) => ({ ...previousState, language: cloudLanguage }));
      }
      if (isAuthenticated) {
        await CloudLanguageService.retrySyncQueue(isAuthenticated, accessToken);
      }
    })();
  }, [accessToken, contextLanguage, draftHydrated, isAuthenticated, setLanguage, setState, state.language]);
}

