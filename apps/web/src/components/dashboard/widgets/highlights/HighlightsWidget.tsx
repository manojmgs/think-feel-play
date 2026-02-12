import { memo } from 'react';
import type { WeekHighlight } from '@/components/dashboard/widgets/ParentDashboardWidgets';
import { HighlightsPeriodSwitcher, type HighlightsPeriod } from './HighlightsPeriodSwitcher';
import { HighlightsStatCard } from './HighlightsStatCard';
import { HighlightsSummaryStrip } from './HighlightsSummaryStrip';

export interface HighlightsWidgetProps {
  label: string;
  range: HighlightsPeriod;
  onRangeChange: (r: HighlightsPeriod) => void;
  highlights: WeekHighlight[];
}

/**
 * Mobile-first Highlights widget.
 * - Summary strip + segmented control
 * - Stats in a 2x2 / 3 grid (we keep 3 stats for now)
 */
export const HighlightsWidget = memo(function HighlightsWidget({
  label,
  range,
  onRangeChange,
  highlights,
}: HighlightsWidgetProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <HighlightsSummaryStrip label={label} subtitle="Tap to switch week / month / year" />
        <HighlightsPeriodSwitcher value={range} onChange={onRangeChange} />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {highlights.map((item, index) => (
          <HighlightsStatCard
            key={index}
            title={item.title}
            value={item.value}
            change={item.change}
            trend={item.trend}
            icon={item.icon}
            variant={index === 0 ? 'primary' : 'default'}
          />
        ))}
      </div>
    </section>
  );
});
