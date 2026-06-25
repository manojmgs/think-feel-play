/**
 * BloomLevelSelector — renders only Bloom levels permitted for the selected ageBand.
 *
 * Enforces BLOOM_GATING_BY_AGE at input time so no invalid question can be submitted.
 * MODULE_BIBLE §4.1 / BLOOM_TAXONOMY_LAYER.md §4
 */

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { BLOOM_GATING_BY_AGE, type BloomLevel } from '@pequemente/shared/types/bloom';
import type { AgeBand } from '@pequemente/shared/schemas/eqUploadSchema';

const BLOOM_META: Record<BloomLevel, { emoji: string; description: string; color: string }> = {
  REMEMBER:   { emoji: '📖', description: 'Recall facts and name emotions', color: 'bg-blue-100 text-blue-800' },
  UNDERSTAND: { emoji: '💬', description: 'Explain why a feeling arises', color: 'bg-cyan-100 text-cyan-800' },
  APPLY:      { emoji: '🔧', description: 'Use a coping strategy in a new situation', color: 'bg-green-100 text-green-800' },
  ANALYZE:    { emoji: '🔍', description: 'Break down social dynamics; find causes', color: 'bg-yellow-100 text-yellow-800' },
  EVALUATE:   { emoji: '⚖️', description: 'Judge the best course of action', color: 'bg-orange-100 text-orange-800' },
  CREATE:     { emoji: '🌟', description: 'Design a response strategy from scratch', color: 'bg-purple-100 text-purple-800' },
};

interface BloomLevelSelectorProps {
  ageBand: AgeBand | '';
  value: BloomLevel | '';
  onChange: (v: BloomLevel) => void;
  disabled?: boolean;
}

export function BloomLevelSelector({ ageBand, value, onChange, disabled }: BloomLevelSelectorProps) {
  const allowed: readonly BloomLevel[] = ageBand
    ? BLOOM_GATING_BY_AGE[ageBand as AgeBand]
    : [];

  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold">
        Bloom Level <span className="text-destructive">*</span>
      </Label>

      {!ageBand && (
        <p className="text-muted-foreground text-xs italic">
          Select an age band first to see allowed Bloom levels.
        </p>
      )}

      {ageBand && (
        <RadioGroup
          value={value}
          onValueChange={(v) => onChange(v as BloomLevel)}
          disabled={disabled}
          className="grid grid-cols-2 gap-2 sm:grid-cols-3"
        >
          {(Object.keys(BLOOM_META) as BloomLevel[]).map((level) => {
            const isAllowed = allowed.includes(level);
            const meta = BLOOM_META[level];
            return (
              <Label
                key={level}
                htmlFor={`bloom-${level}`}
                className={`
                  flex flex-col gap-1 p-3 rounded-xl border cursor-pointer transition-colors
                  ${isAllowed ? 'hover:border-primary' : 'opacity-40 cursor-not-allowed'}
                  ${value === level ? 'border-primary bg-primary/5' : 'border-border'}
                `}
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem
                    id={`bloom-${level}`}
                    value={level}
                    disabled={!isAllowed}
                    className="mt-0.5"
                  />
                  <span className="font-medium text-sm">
                    {meta.emoji} {level}
                  </span>
                  {!isAllowed && (
                    <Badge variant="secondary" className="text-xs ml-auto">
                      🔒 {ageBand === '3-5' ? '8+' : ageBand === '6-7' ? '8+' : '11+'} only
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground pl-6">{meta.description}</p>
              </Label>
            );
          })}
        </RadioGroup>
      )}
    </div>
  );
}

