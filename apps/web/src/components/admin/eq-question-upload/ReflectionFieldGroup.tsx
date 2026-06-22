/**
 * ReflectionFieldGroup — prompt + insightToReveal LocalizedString fields.
 *
 * Mandatory for ageBand ≥ 8-10 (PEDAGOGY_REFERENCE §5).
 * For younger bands (3-5, 5-7) it is optional but recommended.
 */

import { LocalizedStringField } from './LocalizedStringField';
import { Badge } from '@/components/ui/badge';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { AgeBand } from '@pequemente/shared/schemas/eqUploadSchema';

export interface ReflectionDraft {
  prompt: Partial<LocalizedString>;
  insightToReveal: Partial<LocalizedString>;
}

interface ReflectionFieldGroupProps {
  ageBand: AgeBand | '';
  value: ReflectionDraft;
  onChange: (v: ReflectionDraft) => void;
  disabled?: boolean;
}

const REQUIRED_BANDS: AgeBand[] = ['8-10', '11-13', '14-17'];

export function ReflectionFieldGroup({ ageBand, value, onChange, disabled }: ReflectionFieldGroupProps) {
  const isRequired = ageBand ? REQUIRED_BANDS.includes(ageBand as AgeBand) : false;

  return (
    <div className="space-y-4 p-4 rounded-xl bg-indigo-50 border border-indigo-200">
      <div className="flex items-center gap-2">
        <span className="text-xl">🪞</span>
        <div>
          <h3 className="font-semibold text-sm">Reflection Block</h3>
          <p className="text-xs text-muted-foreground">
            Guides the child to think about what they observed — never evaluates them.
          </p>
        </div>
        <Badge variant={isRequired ? 'destructive' : 'secondary'} className="ml-auto text-xs">
          {isRequired ? 'Required for ages 8+' : 'Optional (recommended)'}
        </Badge>
      </div>

      {/* Pedagogy guidance box */}
      <div className="bg-white border border-indigo-100 rounded-lg p-3 text-xs text-indigo-700 space-y-1">
        <p><strong>✍️ Reflection Prompt:</strong> Open-ended question about the consequences, e.g.
          <em> "What did you notice about how the choice changed what happened next?"</em></p>
        <p><strong>💡 Insight to Reveal:</strong> The universal principle the child can internalise, e.g.
          <em> "When we share how we feel, others can understand and help."</em></p>
        <p className="text-red-600 font-medium">
          🚫 NEVER say "great choice" or "wrong answer" — describe what happened, not judgment.
        </p>
      </div>

      <LocalizedStringField
        label="Reflection Prompt"
        value={value.prompt}
        onChange={(v) => onChange({ ...value, prompt: v })}
        rows={2}
        disabled={disabled}
        required={isRequired}
        hint='Open-ended. Start with "What did you notice…" or "How did…"'
      />

      <LocalizedStringField
        label="Insight to Reveal"
        value={value.insightToReveal}
        onChange={(v) => onChange({ ...value, insightToReveal: v })}
        rows={2}
        disabled={disabled}
        required={isRequired}
        hint='Universal principle. One sentence. No praise, no judgment.'
      />
    </div>
  );
}

