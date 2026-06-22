/**
 * Logic Question Upload — Types
 *
 * Defines the form data shape for Logic Detectives question creation.
 * All user-facing text must be LocalizedString (en + hi + es required).
 */

import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { AgeBand } from '../question-upload-core/AgeBandSelector';

/** Logic scenario types supported by the module */
export type LogicScenarioType = 'puzzle' | 'deduction' | 'pattern' | 'argumentation' | 'sorting' | 'sequencing';

/** Bloom levels (subset allowed by age) */
export type BloomLevel = 'REMEMBER' | 'UNDERSTAND' | 'APPLY' | 'ANALYZE' | 'EVALUATE' | 'CREATE';

/** Logic sub-skills from the taxonomy */
export type LogicSubSkill =
  | 'LOGIC_SORTING'
  | 'LOGIC_SEQUENCING'
  | 'LOGIC_PATTERN_RECOGNITION'
  | 'LOGIC_CLASSIFICATION'
  | 'LOGIC_COMPARISON'
  | 'LOGIC_CAUSE_EFFECT'
  | 'LOGIC_DEDUCTION'
  | 'LOGIC_INDUCTION'
  | 'LOGIC_SPATIAL_REASONING'
  | 'LOGIC_NUMBER_LOGIC'
  | 'LOGIC_PROBABILISTIC'
  | 'LOGIC_ANALOGICAL'
  | 'LOGIC_SYSTEMS_THINKING'
  | 'LOGIC_CRITICAL_EVALUATION'
  | 'LOGIC_HYPOTHESIS_TESTING'
  | 'LOGIC_CONSTRAINT_SATISFACTION'
  | 'LOGIC_GAME_THEORY'
  | 'LOGIC_ARGUMENTATION';

/** A single clue in a multi-step puzzle */
export interface LogicClue {
  id: string;
  text: LocalizedString;
  /** Whether this clue is revealed at start or after certain actions */
  revealOrder: number;
  /** Optional visual hint (emoji or image reference) */
  visualHint?: string;
}

/** A choice in a Logic question */
export interface LogicChoice {
  id: string;
  label: LocalizedString;
  /** 0 = optimal, 1 = good, 2 = suboptimal, 3 = risky */
  qualityRank: 0 | 1 | 2 | 3;
  /** Consequence-based feedback shown to child */
  consequence: LocalizedString;
  /** Optional longer explanation for teacher review */
  explanation?: LocalizedString;
}

/** Full form data for a Logic Detectives question */
export interface LogicUploadFormData {
  /** Module-specific */
  scenarioType: LogicScenarioType;
  /** Taxonomy fields */
  subSkill: LogicSubSkill | '';
  bloomLevel: BloomLevel | '';
  ageBand: AgeBand | '';
  competencyId: string;
  /** Content */
  title: Partial<LocalizedString>;
  scenario: Partial<LocalizedString>;
  clues: LogicClue[];
  choices: LogicChoice[];
  /** Reflection (ages 8+) */
  reflection?: {
    prompt: Partial<LocalizedString>;
    insightToReveal: Partial<LocalizedString>;
  };
  /** Metadata */
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
}

/** Initial empty form state */
export const EMPTY_LOGIC_FORM: LogicUploadFormData = {
  scenarioType: 'puzzle',
  subSkill: '',
  bloomLevel: '',
  ageBand: '',
  competencyId: '',
  title: { en: '', hi: '', es: '' },
  scenario: { en: '', hi: '', es: '' },
  clues: [],
  choices: [],
  reflection: undefined,
  difficulty: 'medium',
  tags: [],
};

