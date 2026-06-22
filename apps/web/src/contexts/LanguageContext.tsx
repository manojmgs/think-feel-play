import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supportedLanguages, uiStrings, SupportedLanguage } from './i18n';
import { resolveSupportedLanguage } from '@/i18n/languageRegistry';
import { storageService } from '@/services/storage/storageService';
import { CloudLanguageService } from '@/services/language/cloudLanguageService';
import { useLanguageSyncOnAuth } from '@/hooks/useLanguageSyncOnAuth';
import { AuthContext } from './AuthCore';

// Compatibility re-export only. New non-context imports should use '@/contexts/i18n'.
export type { SupportedLanguage };

export interface LanguageConfig {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
}

const LANGUAGE_STORAGE_KEY = 'thinkfeel_language';

export interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage | null) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  isLanguageSelected: boolean;
  direction: 'ltr' | 'rtl';
  isAuthenticated?: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
   const [language, setLanguageState] = useState<SupportedLanguage>('en');
   const [isLanguageSelected, setIsLanguageSelected] = useState(false);
  const auth = useContext(AuthContext);

   // Sync pending language changes when user authenticates
   useLanguageSyncOnAuth();

   console.log('[LanguageProvider] Current language state:', language);

  // Get current language config
  const currentLangConfig = supportedLanguages.find(l => l.code === language) || supportedLanguages[0];
  const direction = currentLangConfig.direction;

  // Check for stored language on mount
  useEffect(() => {
    const stored = storageService.getItem<string>(LANGUAGE_STORAGE_KEY);
    if (stored) {
      setLanguageState(resolveSupportedLanguage(stored));
      setIsLanguageSelected(true);
    }
  }, []);

  // Update document direction and font class when language changes
  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = language;

    // Manage dynamic font classes for different scripts
    const html = document.documentElement;
    html.classList.remove('font-arabic', 'font-hindi', 'font-latin');

    if (language === 'ar') html.classList.add('font-arabic');
    else if (language === 'hi') html.classList.add('font-hindi');
    else html.classList.add('font-latin');

  }, [language, direction]);

   const setLanguage = (lang: SupportedLanguage | null) => {
     console.log('[LanguageContext] setLanguage called with:', lang);
     if (lang) {
       const resolvedLanguage = resolveSupportedLanguage(lang);
       console.log('[LanguageContext] Setting language to:', lang);
       setLanguageState(resolvedLanguage);
       setIsLanguageSelected(true);
       storageService.setItem(LANGUAGE_STORAGE_KEY, resolvedLanguage);
       console.log('[LanguageContext] Language saved to storage:', resolvedLanguage);

       // Async: Try to sync to cloud (DB first, fallback to localStorage)
       // Don't await - let this happen in the background
       CloudLanguageService.setLanguagePreference(
         resolvedLanguage,
         !!auth?.isAuthenticated,
         auth?.session?.access_token,
       ).then(synced => {
         if (synced) {
           console.log('[LanguageContext] Language synced to database');
         } else {
           console.log('[LanguageContext] Language saved locally (will sync when authenticated)');
         }
       }).catch(err => {
         console.warn('[LanguageContext] Error syncing language to cloud:', err);
       });
     } else {
       console.log('[LanguageContext] Clearing language selection');
       setIsLanguageSelected(false);
       storageService.removeItem(LANGUAGE_STORAGE_KEY);
     }
   };

  // Enhanced translation function with nested key support (e.g., 'game.score')
  const t = (key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let value: any = uiStrings[language];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let enValue: any = uiStrings['en'];

    for (const k of keys) {
      value = value?.[k];
      enValue = enValue?.[k];
    }

    let result = value || enValue || key;

    // Replace parameters if any (e.g., {count})
    if (params && typeof result === 'string') {
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        result = result.replace(`{${paramKey}}`, String(paramValue));
      });
    }

    return result as string;
  };

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage, // Use the proper function defined above that handles both set and reset
      t,
      isLanguageSelected,
      direction
    }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
