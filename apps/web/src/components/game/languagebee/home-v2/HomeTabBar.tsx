// @languagebee-mode
/**
 * HomeTabBar — switches the home between "Today with Bee" and the "Grow" tab
 * (Mistake Map Lite, PRD §9.3). Two calm segments, growth-framed — never a
 * "mistakes" label, never a red badge (Commandment 1 & 4: errors are data, not
 * shame). The Grow count is a gentle "things to tend" hint, not a score.
 */
import { motion } from 'framer-motion';
import { Sprout, Sun } from 'lucide-react';
import { tUI } from '../i18n/i18n';

export type HomeTab = 'today' | 'grow';

export interface HomeTabBarProps {
  readonly active: HomeTab;
  readonly lang: string;
  /** Open plants to tend; shown as a soft hint on the Grow tab when > 0. */
  readonly growCount: number;
  readonly onSelect: (tab: HomeTab) => void;
}

export function HomeTabBar({ active, lang, growCount, onSelect }: HomeTabBarProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-4">
      <div
        className="flex gap-1 rounded-full p-1"
        style={{ background: 'var(--color-surface-2, #f1f5f9)' }}
        role="tablist"
      >
        <TabButton
          tab="today"
          active={active === 'today'}
          label={tUI('homeTabToday', lang)}
          icon={<Sun className="h-4 w-4" aria-hidden />}
          onSelect={onSelect}
        />
        <TabButton
          tab="grow"
          active={active === 'grow'}
          label={tUI('homeTabGrow', lang)}
          icon={<Sprout className="h-4 w-4" aria-hidden />}
          badge={growCount > 0 ? growCount : undefined}
          onSelect={onSelect}
        />
      </div>
    </div>
  );
}

interface TabButtonProps {
  readonly tab: HomeTab;
  readonly active: boolean;
  readonly label: string;
  readonly icon: React.ReactNode;
  readonly badge?: number;
  readonly onSelect: (tab: HomeTab) => void;
}

function TabButton({ tab, active, label, icon, badge, onSelect }: TabButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => onSelect(tab)}
      className="relative flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors"
      style={{
        color: active ? 'var(--color-heading, #1f2937)' : 'var(--color-text-secondary, #6b7280)',
      }}
    >
      {active && (
        <motion.span
          layoutId="homeTabPill"
          className="absolute inset-0 rounded-full"
          style={{ background: 'var(--color-card, #fff)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        />
      )}
      <span className="relative flex items-center gap-1.5">
        {icon}
        {label}
        {badge !== undefined && (
          <span
            className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold"
            style={{ background: 'var(--color-surface-2, #dcfce7)', color: 'var(--color-heading, #166534)' }}
          >
            {badge}
          </span>
        )}
      </span>
    </button>
  );
}
