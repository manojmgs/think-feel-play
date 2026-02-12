import { memo } from 'react';

export interface HighlightsSummaryStripProps {
  label: string;
  subtitle?: string;
}

/**
 * Mobile-first summary strip shown above highlight cards.
 * Gives context at a glance (time range + what it means).
 */
export const HighlightsSummaryStrip = memo(function HighlightsSummaryStrip({
  label,
  subtitle,
}: HighlightsSummaryStripProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Highlights</p>
          <p className="text-base font-black text-slate-800 truncate">{label}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className="shrink-0 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">
          📊
        </div>
      </div>
    </div>
  );
});
