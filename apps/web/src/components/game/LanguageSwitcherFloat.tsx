/**
 * Floating Language Switcher for In-Game Use
 * Child-friendly with flag emojis and visual design
 * Per QUICK_START.md implementation guide
 *
 * @param disabled - If true, button is grayed out and shows tooltip (used during consequence playback)
 */

 import { useState } from 'react';
import { Globe, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useLanguage } from '@/contexts/LanguageContext';
import { supportedLanguages, type SupportedLanguage } from '@/contexts/i18n';
 import { useAuth } from '@/contexts/useAuth';

interface LanguageSwitcherFloatProps {
  disabled?: boolean;
  // Allow parent components to control open state (optional)
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface LanguageMenuItemsProps {
  activeLanguage: SupportedLanguage;
  isAuthenticated: boolean;
  onLanguageChange: (language: SupportedLanguage) => void;
  onLogout: () => Promise<void>;
}

function resolveCurrentLanguage(language: SupportedLanguage) {
  return supportedLanguages.find((item) => item.code === language) ?? supportedLanguages[0];
}

function buildMenuOpenSetter(
  isControlled: boolean,
  onOpenChange: ((open: boolean) => void) | undefined,
  setInternalOpen: (open: boolean) => void,
) {
  return (nextOpen: boolean) => {
    if (isControlled) {
      onOpenChange?.(nextOpen);
      return;
    }

    setInternalOpen(nextOpen);
  };
}

function LanguageMenuItems({
  activeLanguage,
  isAuthenticated,
  onLanguageChange,
  onLogout,
}: LanguageMenuItemsProps) {
  return (
    <>
      {supportedLanguages.map((lang) => (
        <DropdownMenuItem
          key={lang.code}
          onClick={() => onLanguageChange(lang.code)}
          className={`
            flex items-center gap-3 px-4 py-3.5 rounded-2xl cursor-pointer pm-text
            ${activeLanguage === lang.code ? 'bg-primary/10 font-bold shadow-sm' : 'hover:bg-[var(--color-surface-choice-hover)]'}
            transition-colors text-base
          `}
        >
          <span className="text-2xl" aria-hidden="true">{lang.flag}</span>
          <div className="flex flex-1 items-center justify-between gap-3">
            <span className="truncate text-base font-semibold">{lang.nativeName}</span>
            <DropdownMenuShortcut className="pm-text-secondary opacity-100">
              {lang.code.toUpperCase()}
            </DropdownMenuShortcut>
          </div>
          {activeLanguage === lang.code && (
            <span className="text-primary text-xl">✓</span>
          )}
        </DropdownMenuItem>
      ))}

      {isAuthenticated && (
        <>
          <DropdownMenuSeparator className="my-1 pm-border-subtle opacity-30" />
          <DropdownMenuItem
            onClick={onLogout}
            className="flex items-center gap-3 px-4 py-3.5 rounded-2xl cursor-pointer hover:bg-[var(--color-surface-choice-hover)] pm-text text-base"
          >
            <LogOut className="h-4 w-4 pm-text-secondary" />
            <span className="text-base font-semibold pm-text">Logout</span>
          </DropdownMenuItem>
        </>
      )}
    </>
  );
}

function useOptionalAuthState() {
  try {
    const authCtx = useAuth();
    return {
      logout: authCtx.logout,
      isAuthenticated: authCtx.isAuthenticated,
    };
  } catch {
    return {
      logout: undefined,
      isAuthenticated: false,
    };
  }
}

function useControllableMenu(open: boolean | undefined, onOpenChange?: (open: boolean) => void) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof open !== 'undefined';

  return {
    menuOpen: isControlled ? open : internalOpen,
    setMenuOpen: buildMenuOpenSetter(isControlled, onOpenChange, setInternalOpen),
  };
}

function buildHandleLanguageChange(
  setLanguage: (language: SupportedLanguage) => void,
  setMenuOpen: (open: boolean) => void,
) {
  return (newLang: SupportedLanguage) => {
    setLanguage(newLang);
    setMenuOpen(false);
  };
}

function buildHandleLogout(
  logout: (() => Promise<void>) | undefined,
  setMenuOpen: (open: boolean) => void,
) {
  return async () => {
    try {
      await logout?.();
    } finally {
      setMenuOpen(false);
    }
  };
}

export function LanguageSwitcherFloat({ disabled = false, open, onOpenChange }: LanguageSwitcherFloatProps) {
  const { language, setLanguage } = useLanguage();
  const { logout, isAuthenticated } = useOptionalAuthState();
  const { menuOpen, setMenuOpen } = useControllableMenu(open, onOpenChange);

  const currentLanguage = resolveCurrentLanguage(language);
  const triggerLabel = disabled ? 'Finish consequence to change language' : 'Change language';
  const handleLanguageChange = buildHandleLanguageChange(setLanguage, setMenuOpen);
  const handleLogout = buildHandleLogout(logout, setMenuOpen);

  return (
    <div
      className="fixed right-4 z-50"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' }}
    >
      <DropdownMenu open={!disabled && menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            disabled={disabled}
            className={cn(
              'h-14 w-14 rounded-full border-2 shadow-xl transition-all backdrop-blur-xl pm-surface',
              disabled
                ? 'cursor-not-allowed opacity-50'
                : 'border-[var(--color-border-subtle)] hover:scale-105 hover:border-primary hover:bg-primary/5 active:scale-95'
            )}
            title={triggerLabel}
            aria-label={triggerLabel}
          >
            <div className="flex flex-col items-center">
              <Globe className={cn('h-5 w-5', disabled ? 'pm-text-secondary' : 'text-primary')} />
              <span className="mt-0.5 text-xs leading-none pm-text">{currentLanguage.flag}</span>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          side="top"
          sideOffset={12}
          className="pm-surface shadow-2xl border-2 pm-border-default rounded-3xl p-2 backdrop-blur-xl"
          style={{ width: 'min(18rem, calc(100vw - 1.5rem))' }}
        >
          <LanguageMenuItems
            activeLanguage={language}
            isAuthenticated={isAuthenticated}
            onLanguageChange={handleLanguageChange}
            onLogout={handleLogout}
          />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

