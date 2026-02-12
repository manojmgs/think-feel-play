import { memo } from 'react';

export type HighlightsPeriod = 'week' | 'month' | 'year';

export interface HighlightsPeriodSwitcherProps {
  value: HighlightsPeriod;
  onChange: (v: HighlightsPeriod) => void;
}

const OPTIONS: Array<{ id: HighlightsPeriod; label: string }> = [
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year' },
];

/**
 * Mobile-first segmented control.
 * - Big tap targets
 * - Minimal visual noise
 */
export const HighlightsPeriodSwitcher = memo(function HighlightsPeriodSwitcher({
  value,
  onChange,
}: HighlightsPeriodSwitcherProps) {
  return (
    <div
      className="inline-flex items-center gap-1 bg-white rounded-2xl border border-slate-200 p-1 shadow-sm"
      role="tablist"
      aria-label="Highlights time range"
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          role="tab"
          aria-selected={value === opt.id}
          onClick={() => onChange(opt.id)}
          className={
            `px-3 py-2 text-xs font-bold rounded-xl transition-all min-w-[64px] ` +
            (value === opt.id
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-slate-600 hover:bg-slate-50')
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
});
