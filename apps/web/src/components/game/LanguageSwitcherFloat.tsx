/**
 * Floating Language Switcher for In-Game Use
 * Child-friendly with flag emojis and visual design
 * Per QUICK_START.md implementation guide
 *
 * @param disabled - If true, button is grayed out and shows tooltip (used during consequence playback)
 */

import { useState, useContext } from 'react';
import { Globe, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useLanguage, type SupportedLanguage } from '@/contexts/LanguageContext';
import { AuthContext } from '@/contexts/AuthContext';

const LANGUAGES = [
  { code: 'en' as SupportedLanguage, label: 'English', flag: '🇺🇸' },
  { code: 'es' as SupportedLanguage, label: 'Español', flag: '🇪🇸' },
  { code: 'hi' as SupportedLanguage, label: 'हिंदी', flag: '🇮🇳' },
  { code: 'ar' as SupportedLanguage, label: 'العربية', flag: '🇸🇦' },
  { code: 'de' as SupportedLanguage, label: 'Deutsch', flag: '🇩🇪' },
];

interface LanguageSwitcherFloatProps {
  disabled?: boolean;
  // Allow parent components to control open state (optional)
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function LanguageSwitcherFloat({ disabled = false, open, onOpenChange }: LanguageSwitcherFloatProps) {
  const { language, setLanguage } = useLanguage();

  // Some tests/components render LanguageSwitcherFloat without AuthProvider.
  // Treat that as anonymous and simply hide logout.
  const authCtx = useContext(AuthContext);
  const logout = authCtx?.logout;
  const isAuthenticated = authCtx?.isAuthenticated ?? false;

  const [internalOpen, setInternalOpen] = useState(false);

  // If `open` prop is provided, act as a controlled component
  const isControlled = typeof open !== 'undefined';
  const menuOpen = isControlled ? open : internalOpen;
  const setMenuOpen = (v: boolean) => {
    if (isControlled) {
      onOpenChange?.(v);
    } else {
      setInternalOpen(v);
    }
  };

  const currentLanguage = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  const handleLanguageChange = (newLang: SupportedLanguage) => {
    console.log('[LanguageSwitcher] Changing language from', language, 'to', newLang);
    setLanguage(newLang);
    setMenuOpen(false);
    console.log('[LanguageSwitcher] Language changed, menu closed');
  };

  const handleLogout = async () => {
    try {
      if (logout) {
        await logout();
      }
    } finally {
      setMenuOpen(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <DropdownMenu open={!disabled && menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            disabled={disabled}
            className={`h-12 w-12 rounded-full shadow-lg border-2 transition-all ${
              disabled
                ? 'bg-gray-100 border-gray-300 cursor-not-allowed opacity-50'
                : 'bg-white border-primary/20 hover:border-primary hover:bg-primary/5'
            }`}
            title={disabled ? 'Finish consequence to change language' : 'Change Language'}
          >
            <div className="flex flex-col items-center">
              <Globe className={`h-5 w-5 ${disabled ? 'text-gray-400' : 'text-primary'}`} />
              <span className="text-xs leading-none mt-0.5">{currentLanguage.flag}</span>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          side="top"
          className="w-48 bg-white shadow-xl border-2 border-primary/20 rounded-2xl p-2"
        >
          {LANGUAGES.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer
                ${language === lang.code ? 'bg-primary/10 font-bold' : 'hover:bg-primary/5'}
                transition-colors
              `}
            >
              <span className="text-2xl">{lang.flag}</span>
              <span className="flex-1 text-base">{lang.label}</span>
              {language === lang.code && (
                <span className="text-primary text-xl">✓</span>
              )}
            </DropdownMenuItem>
          ))}
          {isAuthenticated && (
            <>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer hover:bg-primary/5"
              >
                <LogOut className="h-4 w-4" />
                <span className="text-base">Logout</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default LanguageSwitcherFloat;
