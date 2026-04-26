/**
 * Creative Lab — Core Types.
 *
 * Question shape uses LocalizedString (en/hi/es required by policy).
 * Quality is captured via `qualityRank` (0=best..3=lowest), NEVER `isCorrect`.
 *
 * @module creative-lab/types/core
 */

import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { AgeBand } from '@pequemente/pedagogy';

/** Internal level — 0=concrete, 1=relational, 2=abstract. */
export type CreativeLevel = 0 | 1 | 2;

/** Allowed creative-lab sub-skill ids (mirror of CREATIVITY_SUB_SKILLS values). */
export type CreativeSubSkillId =
  | 'CREATE_DIVERGENT'
  | 'CREATE_REFRAMING'
  | 'CREATE_COMBINATION'
  | 'CREATE_QUESTIONING'
  | 'CREATE_NARRATIVE'
  | 'CREATE_AESTHETIC';

/** A single open-ended creative prompt. */
export interface CreativePrompt {
  readonly id: string;
  readonly subSkill: CreativeSubSkillId;
  readonly ageBand: AgeBand;
  readonly setId: string;        // e.g. 'cl-divergent-3-5-set1'
  readonly setIndex: 1 | 2 | 3 | 4 | 5;
  readonly prompt: LocalizedString;
  /** Optional age-banded scaffold/hint shown after 30s of no input. */
  readonly scaffold?: LocalizedString;
  /** Optional minimum-idea expectation for fluency scoring. */
  readonly minIdeas?: number;
  /** Mode tag for the 3-mode integration system. */
  readonly mode: 'creative' | 'creative+logic' | 'creative+execution' | 'hybrid';
  /** Visual tappable idea chips — emoji + short label for game-like interaction. */
  readonly ideaChips?: readonly { readonly emoji: string; readonly label: string }[];
}

/** A single child response — open-ended text/voice + parsed ideas. */
export interface CreativeResponse {
  readonly promptId: string;
  readonly rawText: string;
  /** Ideas split from rawText by newline / comma (parsed by engine). */
  readonly ideas: string[];
  readonly submittedAtMs: number;
  readonly latencyToFirstActionMs: number;
}

/** Score returned by the creativity evaluator. */
export interface CreativityScore {
  readonly fluency: number;     // count(ideas)
  readonly flexibility: number; // distinct categories
  readonly originality: number; // 0-1, novelty vs corpus
  readonly elaboration: number; // avg detail level 0-3
  /** Quality rank (MODULE_BIBLE §7) — 0=excellent..3=needs scaffolding. */
  readonly qualityRank: 0 | 1 | 2 | 3;
}

