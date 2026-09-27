// @languagebee-mode
/**
 * LanguageBee — versioned task packs (D14, C3). Content is data, not code.
 *
 * One independent pack set per target language. Instructions come from shared
 * instruction templates (translated once for every support language) plus an
 * optional per-task situation line. Listening audio is scripted here and
 * generated at build time; the audio id is derived from the script.
 *
 * A task reaches children ONLY when approved by a native teacher. Drafts are
 * playable in development builds only (C5).
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { EvidenceQualityRank, TaskMeta } from './skillEvidence';
import type { AuthoredRubric } from './taskRubric';

/** One spoken line of a build-time audio script (target language). */
export interface AudioLine {
  /** Cast member id (C4). */
  readonly speakerId: string;
  readonly text: string;
}

/**
 * A consequence-based tap option (Commandment 1: no A/B/C/D labels, never
 * labelled correct/incorrect). The rank is internal scoring only.
 */
export interface TaskChoice {
  readonly id: string;
  /** Target-language text shown on the option (may be empty for picture/audio options). */
  readonly text: string;
  readonly audioScript?: readonly AudioLine[];
  readonly imageAssetId?: string;
  readonly qualityRank: EvidenceQualityRank;
}

export interface TaskPrompt {
  /** Instruction template id (see content/instructionTemplates.ts). */
  readonly instructionKey: string;
  /** Optional short situation line, in every support language except the target. */
  readonly situation?: LocalizedString;
  /** Target-language stimulus text (reading, mediation). */
  readonly text?: string;
  /** Build-time audio script (listening, dialogue lines) — never runtime AI speech. */
  readonly audioScript?: readonly AudioLine[];
  /** Options for `tap` responses. */
  readonly choices?: readonly TaskChoice[];
}

export type TaskApprovalStatus = 'draft' | 'approved';

export interface TaskApproval {
  readonly status: TaskApprovalStatus;
  /** Reviewer identifier (native teacher) — required when approved. */
  readonly reviewerId?: string;
  readonly approvedAtIso?: string;
}

export interface TaskDefinition extends TaskMeta {
  /** Topic tag for variety (≥ 4 topics per skill × level × age band, C6). */
  readonly topic: string;
  readonly prompt: TaskPrompt;
  /** Required for `text` and `voice` responses. */
  readonly rubric?: AuthoredRubric;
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
