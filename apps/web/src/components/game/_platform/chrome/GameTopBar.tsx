/**
 * GameTopBar — Universal top-right controls for ALL game modules.
 *
 * Always-visible Quit + Sound + (optional) Language buttons that
 * work across every kid theme (Candy Land → Cyber Core).
 *
 * Visibility strategy:
 *   - Uses CSS bridge variables (`--color-card`, `--color-text`, `--color-primary`)
 *     so light backgrounds get dark icons and dark themes get light icons —
 *     automatically.
 *   - High z-index (z-50) keeps it above modals, scrims, mascots.
 *   - Backdrop blur + ring keeps icons readable on busy themed backgrounds.
 *
 * Pedagogy:
 *   - Quit is large (≥48px) and clearly labeled.
 *   - Sound icon swaps Volume2 ↔ VolumeX based on global state.
 *   - No "X" red close glyph — uses Home icon (informational, not punitive).
 *
 * @module components/game
 * @compliant MODULE_BIBLE §4 (touch ≥48px), DESIGN_SYSTEM §13 (bridge vars only)
 */

import { Home, Volume2, VolumeX, Globe } from 'lucide-react';
import { useGlobalSound } from '@/contexts/GlobalSoundContext';
import { useLanguage } from '@/contexts/LanguageContext';

export interface GameTopBarProps {
  /** Called when the kid taps "Quit / Home". */
  onQuit: () => void;
  /** Optional: tap handler for the language picker. Hides the button if omitted. */
  onPickLanguage?: () => void;
  /** Optional aria/tooltip override for Quit. */
  quitLabel?: string;
}

/** Shared button class — uses bridge vars so it works in EVERY theme. */
const BTN_CLASS = [
  'inline-flex items-center justify-center',
  'min-w-[48px] min-h-[48px] w-12 h-12',
  'rounded-full',
  'border-2',
  'transition-all duration-150',
  'hover:scale-105 active:scale-95',
  'focus-visible:outline-none focus-visible:ring-4',
  // Bridge-var driven colors — automatically light/dark per theme
  'bg-[var(--color-card,#ffffff)]',
  'text-[var(--color-text,#212121)]',
  'border-[var(--color-border-default,rgba(0,0,0,0.14))]',
  'shadow-lg backdrop-blur-md',
  'hover:border-[var(--color-primary,hsl(var(--primary)))]',
  'hover:text-[var(--color-primary,hsl(var(--primary)))]',
  'focus-visible:ring-[var(--color-primary,hsl(var(--primary)))]/40',
].join(' ');

export function GameTopBar({
  onQuit,
  onPickLanguage,
  quitLabel = 'Quit to home',
}: GameTopBarProps) {
  const { soundEnabled, toggleSound } = useGlobalSound();
  const { t } = useLanguage();

  return (
    <div
      data-pm-control="top-bar"
      className="fixed top-3 right-3 sm:top-4 sm:right-4 z-50 flex items-center gap-2"
      style={{ pointerEvents: 'auto' }}
    >
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundEnabled ? 'Mute all sounds' : 'Turn on sounds'}
        title={soundEnabled ? 'Mute' : 'Sound on'}
        className={BTN_CLASS}
      >
        {soundEnabled
          ? <Volume2 className="w-5 h-5" />
          : <VolumeX className="w-5 h-5" />}
      </button>

      {onPickLanguage && (
        <button
          type="button"
          onClick={onPickLanguage}
          aria-label={t('common.changeLanguage')}
          title={t('common.changeLanguage')}
          className={BTN_CLASS}
        >
          <Globe className="w-5 h-5" />
        </button>
      )}

      <button
        type="button"
        onClick={onQuit}
        aria-label={quitLabel}
        title={quitLabel}
        className={BTN_CLASS}
      >
        <Home className="w-5 h-5" />
      </button>
    </div>
  );
}


