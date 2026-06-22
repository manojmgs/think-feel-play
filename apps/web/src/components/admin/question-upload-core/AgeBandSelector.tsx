/**
 * AgeBandSelector — Shared age-band picker for all module upload wizards.
 *
 * Renders 5 age bands with cognitive profile hints.
 * Reusable across EQ, Logic, LanguageBee, Creative Lab upload flows.
 */

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

/** Canonical age bands used across all modules (single source of truth) */
import { AGE_BAND_ORDER as AGE_BANDS, type AgeBand } from '@pequemente/config/ageBands';
export type { AgeBand } from '@pequemente/config/ageBands';

const AGE_BAND_LABELS: Record<AgeBand, { label: string; hint: string }> = {
  '3-5': { label: '🧒 Tiny Explorers (3–5)', hint: 'Concrete, 2-3 choices max, TTS required' },
  '5-7': { label: '🌱 Early Explorers (5–7)', hint: '3-4 choices, arrange-before-go' },
  '8-10': { label: '🌿 Growing Minds (8–10)', hint: '4-5 choices, ANALYZE unlocked' },
  '11-13': { label: '🌳 Rising Thinkers (11–13)', hint: '4-6 choices, EVALUATE unlocked' },
  '14-17': { label: '🎓 Young Strategists (14–17)', hint: '4-6 choices, CREATE unlocked' },
};

interface AgeBandSelectorProps {
  value: AgeBand | '';
  onChange: (v: AgeBand) => void;
  disabled?: boolean;
}

export function AgeBandSelector({ value, onChange, disabled }: AgeBandSelectorProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold">
        Age Band <span className="text-destructive">*</span>
      </Label>
      <Select
        value={value}
        onValueChange={(v) => onChange(v as AgeBand)}
        disabled={disabled}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select age band" />
        </SelectTrigger>
        <SelectContent>
          {AGE_BANDS.map((band) => (
            <SelectItem key={band} value={band}>
              <div className="flex flex-col">
                <span>{AGE_BAND_LABELS[band].label}</span>
                <span className="text-xs text-muted-foreground">
                  {AGE_BAND_LABELS[band].hint}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

