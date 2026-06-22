/**
 * GenericSubSkillSelector — Pillar-agnostic sub-skill dropdown.
 *
 * Unlike the EQ-specific SubSkillSelector, this accepts a generic skill list
 * so it can be used for LOGIC, CREATIVITY, EXEC, etc.
 */

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export interface SubSkillOption {
  id: string;
  label: string;
  description?: string;
}

interface GenericSubSkillSelectorProps {
  label?: string;
  skills: SubSkillOption[];
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function GenericSubSkillSelector({
  label = 'Sub-Skill',
  skills,
  value,
  onChange,
  disabled,
  placeholder = 'Select sub-skill',
}: GenericSubSkillSelectorProps) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold">
        {label} <span className="text-destructive">*</span>
      </Label>
      <Select
        value={value}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {skills.map((skill) => (
            <SelectItem key={skill.id} value={skill.id}>
              <div className="flex flex-col">
                <span>{skill.label}</span>
                {skill.description && (
                  <span className="text-xs text-muted-foreground">{skill.description}</span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

