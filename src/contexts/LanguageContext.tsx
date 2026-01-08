import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supportedLanguages, uiStrings } from './i18n';
import { storageService } from '@/services/storage/storageService';

export type SupportedLanguage = 'en' | 'es' | 'hi';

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
  t: (key: string) => string;
  isLanguageSelected: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>('en');
  const [isLanguageSelected, setIsLanguageSelected] = useState(false);

  // Check for stored language on mount
  useEffect(() => {
    const stored = storageService.getItem<SupportedLanguage>(LANGUAGE_STORAGE_KEY);
    if (stored && (stored === 'en' || stored === 'es' || stored === 'hi')) {
      setLanguageState(stored);
      setIsLanguageSelected(true);
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage | null) => {
    if (lang) {
      setLanguageState(lang);
      setIsLanguageSelected(true);
      storageService.setItem(LANGUAGE_STORAGE_KEY, lang);
    } else {
      setIsLanguageSelected(false);
      storageService.removeItem(LANGUAGE_STORAGE_KEY);
    }
  };

  const t = (key: string): string => {
    return uiStrings[language][key] || uiStrings['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isLanguageSelected }}>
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
