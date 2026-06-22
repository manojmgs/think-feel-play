/**
 * Quest Builder — Core Types.
 * A Quest = Creative phase → Logic phase → Execution phase.
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { AgeBand } from '@pequemente/pedagogy';

export type QuestPhase = 'creative' | 'logic' | 'execution';

export interface QuestPhaseStep {
  readonly phase: QuestPhase;
  readonly prompt: LocalizedString;
  readonly timeBoxMs: number;
  readonly minOutputs?: number; // creative phase fluency target
}

export interface Quest {
  readonly id: string;
  readonly title: LocalizedString;
  readonly ageBand: AgeBand;
  readonly setId: string;
  readonly setIndex: 1 | 2 | 3 | 4 | 5;
  readonly phases: readonly [QuestPhaseStep, QuestPhaseStep, QuestPhaseStep];
  /** Sub-skills exercised across the 3 phases (used by analytics). */
  readonly subSkills: readonly string[];
}

