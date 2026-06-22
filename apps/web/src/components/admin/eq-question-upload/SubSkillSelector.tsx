/**
 * SubSkillSelector — EQ sub-skill dropdown.
 *
 * Seeded from EQ_SUBSKILL_COVERAGE_REQUIREMENT in think-feel/data/index.ts
 * so the list is the single source of truth.
 */

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { EQ_SUB_SKILLS, type EQSubSkill } from '@pequemente/shared/schemas/eqUploadSchema';

const EQ_SUBSKILL_LABELS: Record<EQSubSkill, string> = {
  EQ_EMOTION_AWARENESS:    '🧠 Emotion Awareness',
  EQ_SELF_AWARENESS:       '🪞 Self-Awareness',
  EQ_EMOTION_UNDERSTANDING:'💡 Emotion Understanding',
  EQ_SELF_REGULATION:      '🧘 Self-Regulation',
  EQ_EMPATHY:              '❤️ Empathy',
  EQ_SOCIAL_SKILLS:        '🤝 Social Skills',
  EQ_CONFLICT_RESOLUTION:  '⚖️ Conflict Resolution',
  EQ_RELATIONSHIPS:        '👥 Relationships',
  EQ_ETHICS:               '🎓 Ethics & Values',
  EQ_RESILIENCE:           '🌱 Resilience',
};

const EQ_SUBSKILL_DESCRIPTIONS: Record<EQSubSkill, string> = {
  EQ_EMOTION_AWARENESS:    'Identifying and naming emotions in oneself',
  EQ_SELF_AWARENESS:       'Knowing your own emotional patterns',
  EQ_EMOTION_UNDERSTANDING:'Understanding why emotions arise',
  EQ_SELF_REGULATION:      'Managing strong feelings constructively',
  EQ_EMPATHY:              'Recognising and sharing others\' feelings',
  EQ_SOCIAL_SKILLS:        'Navigating group dynamics and interactions',
  EQ_CONFLICT_RESOLUTION:  'Resolving disagreements constructively',
  EQ_RELATIONSHIPS:        'Building and maintaining healthy connections',
  EQ_ETHICS:               'Moral reasoning and value-based choices',
  EQ_RESILIENCE:           'Bouncing back from setbacks and challenges',
};

interface SubSkillSelectorProps {
  value: EQSubSkill | '';
  onChange: (v: EQSubSkill) => void;
  disabled?: boolean;
}

export function SubSkillSelector({ value, onChange, disabled }: SubSkillSelectorProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold">
        EQ Sub-Skill <span className="text-destructive">*</span>
      </Label>
      <Select
        value={value}
        onValueChange={(v) => onChange(v as EQSubSkill)}
        disabled={disabled}
      >
        <SelectTrigger className="h-10" data-testid="subskill-trigger">
          <SelectValue placeholder="Select a sub-skill…" />
        </SelectTrigger>
        <SelectContent>
          {EQ_SUB_SKILLS.map((skill) => (
            <SelectItem key={skill} value={skill}>
              <div>
                <div className="font-medium">{EQ_SUBSKILL_LABELS[skill]}</div>
                <div className="text-xs text-muted-foreground">{EQ_SUBSKILL_DESCRIPTIONS[skill]}</div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {value && (
        <p className="text-xs text-muted-foreground italic">
          {EQ_SUBSKILL_DESCRIPTIONS[value]}
        </p>
      )}
    </div>
  );
}

