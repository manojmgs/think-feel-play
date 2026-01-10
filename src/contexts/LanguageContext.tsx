import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supportedLanguages, uiStrings, SupportedLanguage } from './i18n';
import { storageService } from '@/services/storage/storageService';

export type { SupportedLanguage }; // Add this export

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
  direction: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>('en');
  const [isLanguageSelected, setIsLanguageSelected] = useState(false);

  // Get current language config
  const currentLangConfig = supportedLanguages.find(l => l.code === language) || supportedLanguages[0];
  const direction = currentLangConfig.direction;

  // Check for stored language on mount
  useEffect(() => {
    const stored = storageService.getItem<SupportedLanguage>(LANGUAGE_STORAGE_KEY);
    if (stored && ['en', 'es', 'hi', 'ar'].includes(stored)) {
      setLanguageState(stored);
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
    return uiStrings[language]?.[key] || uiStrings['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isLanguageSelected, direction }}>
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
