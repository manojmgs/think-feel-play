import type { AgeBand } from '@/config/appConfig';
import type { MainSkillId } from '@/config/skillRegistry';

export interface ChoiceConsequence {
  immediate?: string;
  longTermHint?: string;
}

export interface QuestionChoice {
  id: string;
  action: string;
  consequence?: ChoiceConsequence;
}

export interface QuestionTranslation {
  scenario?: Record<string, any>;
  choices?: QuestionChoice[];
  reflection?: { prompt?: string };
  translatedBy?: string;
  translatedAt?: number;
  approvedBy?: string;
}

export interface QuestionSchema {
  id: string;
  version?: number;
  contentHash?: string;
  ageBand: AgeBand | string;
  mainSkill: MainSkillId | string;
  subSkills?: string[];
  presentationType: string;
  scenario: Record<string, any>;
  choices: QuestionChoice[];
  translations?: Record<string, QuestionTranslation>;
  translationStatus?: 'original-only' | 'pending-review' | 'approved';
  createdBy: string;
  createdAt: number;
}

export default QuestionSchema;
