/**
 * @pq/content — Core Types
 *
 * Canonical content types. All question/scenario content
 * across static, dynamic, and AI-generated sources conform to these.
 */

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';
export type AgeBand = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
export type SkillPillar = 'EQ' | 'LOGIC' | 'FIN' | 'LIFE' | 'TECH' | 'CIVIC';
export type QuestionType = 'consequence' | 'scenario' | 'sorting' | 'matching' | 'open-ended';
export type ContentSource = 'static' | 'teacher' | 'ai-generated';

// ── Question Definition ──

export interface ChoiceConsequence {
  readonly immediate: string;
  readonly longTermHint?: string;
}

export interface QuestionChoice {
  readonly id: string;
  readonly action: string;
  readonly consequence?: ChoiceConsequence;
  /** 0 = best, higher = less optimal. NOT "correct/wrong" — per ARCHITECT.md */
  readonly qualityRank: number;
}

export interface Reflection {
  readonly prompt: string;
  readonly emotionFaces?: boolean;  // ages 3-7: tap emotion faces
  readonly voiceRecord?: boolean;   // ages 5-7: tap-to-record
}

export interface QuestionDefinition {
  readonly id: string;
  readonly version: number;
  readonly source: ContentSource;
  readonly pillar: SkillPillar;
  readonly subSkillId: string;
  readonly ageBand: AgeBand;
  readonly difficulty: DifficultyLevel;
  readonly questionType: QuestionType;
  readonly scenario: {
    readonly title: string;
    readonly description: string;
    readonly imageUrl?: string;
    readonly characterName?: string;
  };
  readonly choices: readonly QuestionChoice[];
  readonly reflection?: Reflection;
  readonly translations?: Readonly<Record<string, QuestionTranslation>>;
  readonly tags: readonly string[];
  readonly createdBy: string;
  readonly createdAt: number;
}

export interface QuestionTranslation {
  readonly scenario: { title: string; description: string };
  readonly choices: readonly { id: string; action: string; consequence?: ChoiceConsequence }[];
  readonly reflection?: { prompt: string };
  readonly translatedBy: string;
  readonly approvedAt?: number;
}

// ── Question Query ──

export interface QuestionQuery {
  readonly subSkillId?: string;
  readonly pillar?: SkillPillar;
  readonly ageBand?: AgeBand;
  readonly difficulty?: DifficultyLevel;
  readonly questionType?: QuestionType;
  readonly source?: ContentSource;
  readonly excludeIds?: readonly string[];
  readonly limit?: number;
}

// ── Question Template (for generators) ──

export interface QuestionTemplate {
  readonly id: string;
  readonly pillar: SkillPillar;
  readonly subSkillId: string;
  readonly ageBands: readonly AgeBand[];
  readonly difficulties: readonly DifficultyLevel[];
  readonly scenarioPattern: string;      // "{{character}} has {{amount}} coins..."
  readonly choicePatterns: readonly string[];
  readonly variables: readonly TemplateVariable[];
}

export interface TemplateVariable {
  readonly name: string;
  readonly type: 'name' | 'number' | 'item' | 'emotion';
  readonly range?: { min: number; max: number };
  readonly options?: readonly string[];
}

