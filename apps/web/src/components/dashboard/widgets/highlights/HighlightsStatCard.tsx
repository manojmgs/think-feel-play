import { memo, type ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingDown, TrendingUp } from 'lucide-react';

export interface HighlightsStatCardProps {
  title: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon?: ReactNode;
  /** Optional: highlight style */
  variant?: 'default' | 'primary';
}

export const HighlightsStatCard = memo(function HighlightsStatCard({
  title,
  value,
  change,
  trend,
  icon,
  variant = 'default',
}: HighlightsStatCardProps) {
  const trendColor = trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-amber-600' : 'text-slate-500';

  return (
    <Card className={variant === 'primary' ? 'border-primary/20 bg-primary/5' : 'hover:shadow-md transition-shadow'}>
      <CardContent className="pt-4 pb-3 text-center">
        <div className="text-primary mb-1">{icon}</div>
        <p className="text-2xl font-black text-foreground tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">{title}</p>
        <p className={`text-xs mt-1 flex items-center justify-center gap-1 ${trendColor}`}>
          {trend === 'up' && <TrendingUp className="w-3 h-3" />}
          {trend === 'down' && <TrendingDown className="w-3 h-3" />}
          {change}
        </p>
      </CardContent>
    </Card>
  );
});
