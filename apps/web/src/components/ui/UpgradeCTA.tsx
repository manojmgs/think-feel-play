/**
 * UpgradeCTA — shown whenever a free-tier limit is hit.
 *
 * NEVER show points/XP/badges. NEVER say "earn more". Identity-safe language.
 * NEVER accept `isCorrect` — not relevant here; this is a billing gate.
 */

import React from 'react';
import { Lock, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';

type UpgradeTrigger =
  | 'child_limit'
  | 'daily_limit'
  | 'history_cap'
  | 'ai_insights'
  | 'weekly_reports'
  | 'export_data'
  | 'school_plan';

interface UpgradeCTAProps {
  trigger: UpgradeTrigger;
  /** Optionally override the description text. */
  description?: string;
  /** Compact mode for inline placement (no card wrapper). */
  compact?: boolean;
  className?: string;
}

const TRIGGER_COPY: Record<UpgradeTrigger, { title: string; description: string }> = {
  child_limit:    { title: 'More children, more growth',  description: 'The Family plan lets you support up to 5 children.' },
  daily_limit:    { title: 'Keep exploring today',        description: 'The daily limit helps keep balance. Upgrade to remove it.' },
  history_cap:    { title: 'See the full picture',        description: 'Access the complete thinking history for your child.' },
  ai_insights:    { title: 'Deeper thinking insights',    description: 'AI-powered patterns reveal how your child learns best.' },
  weekly_reports: { title: 'Weekly progress summaries',   description: 'A weekly digest of your child\'s thinking growth.' },
  export_data:    { title: 'Take your data with you',     description: 'Export all session data at any time.' },
  school_plan:    { title: 'Bring it to your school',     description: 'A school plan covers all your teachers and students.' },
};

/**
 * Upgrade call-to-action component.
 * Routes user to `/billing` when clicked.
 */
export const UpgradeCTA: React.FC<UpgradeCTAProps> = ({
  trigger,
  description,
  compact = false,
  className = '',
}) => {
  const navigate = useNavigate();
  const copy = TRIGGER_COPY[trigger];
  const desc = description ?? copy.description;

  if (compact) {
    return (
      <div className={`flex items-center gap-2 text-sm text-muted-foreground ${className}`}>
        <Lock className="w-3.5 h-3.5 shrink-0 text-amber-500" />
        <span>{desc}</span>
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0 text-amber-600 hover:text-amber-700"
          onClick={() => navigate('/billing')}
        >
          Explore plans <ArrowRight className="ml-1 w-3 h-3" />
        </Button>
      </div>
    );
  }

  return (
    <Card className={`border-amber-200 bg-amber-50/60 dark:bg-amber-950/20 ${className}`}>
      <CardContent className="flex items-start gap-4 py-4">
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-amber-600" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground text-sm">{copy.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 border-amber-300 text-amber-700 hover:bg-amber-100"
          onClick={() => navigate('/billing')}
        >
          See plans
        </Button>
      </CardContent>
    </Card>
  );
};

