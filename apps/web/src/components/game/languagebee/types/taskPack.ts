// @languagebee-mode
/**
 * LanguageBee — versioned task packs (D14). Content is data, not code.
 *
 * A task is served ONLY when approved by a native-Spanish teacher (approval
 * recorded here). Drafts from build-time AI drafting stay unservable.
 * Branching dialogues (D7) get their own schema in the dialogue-engine task.
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { EvidenceQualityRank, TaskMeta } from './skillEvidence';
import type { TaskRubric } from './taskRubric';

/**
 * A consequence-based tap option (Commandment 1: no A/B/C/D labels, never
 * labelled correct/incorrect). The rank is internal scoring only.
 */
export interface TaskChoice {
  readonly id: string;
  /** Target-language text shown on the option (may be empty for picture/audio options). */
  readonly text: string;
  readonly audioAssetId?: string;
  readonly imageAssetId?: string;
  readonly qualityRank: EvidenceQualityRank;
}

export interface TaskPrompt {
  /** Instruction in the support language (all required locales). */
  readonly instruction: LocalizedString;
  /** Target-language stimulus text (reading, mediation). */
  readonly text?: string;
  /** Pre-generated build-time audio (listening, dialogue lines) — never runtime TTS AI. */
  readonly audioAssetId?: string;
  /** Options for `tap` responses. */
  readonly choices?: readonly TaskChoice[];
}

export type TaskApprovalStatus = 'draft' | 'approved';

export interface TaskApproval {
  readonly status: TaskApprovalStatus;
  /** Reviewer identifier (native-Spanish teacher) — required when approved. */
  readonly reviewerId?: string;
  readonly approvedAtIso?: string;
}

export interface TaskDefinition extends TaskMeta {
  readonly prompt: TaskPrompt;
  /** Required for `text` and `voice` responses. */
  readonly rubric?: TaskRubric;
  readonly approval: TaskApproval;
}

export interface TaskPack {
  readonly id: string;
  /** Monotonic content version; bump on any change to an approved task. */
  readonly version: number;
  /** Locale string at the module boundary. */
  readonly targetLanguage: string;
  /** Taught variety, visible to parents (D14b), e.g. 'es-ES'. */
  readonly variety: string;
  readonly tasks: readonly TaskDefinition[];
}
