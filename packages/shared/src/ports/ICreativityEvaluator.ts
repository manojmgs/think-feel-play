// packages/shared/src/ports/ICreativityEvaluator.ts
// Port: Creativity Evaluator — DIP / Hexagonal architecture
// Concrete adapters: LLMCreativityEvaluator (apps/api), DeterministicFloorEvaluator (offline)
// Per THINKING_OS_BLUEPRINT_V1 §5: open-ended creativity scoring

/** Single response captured from a Creative Lab session. */
export interface CreativityEvaluationInput {
  /** Sub-skill ID, e.g. 'CREATE_DIVERGENT'. */
  readonly subSkillId: string;
  /** Age band of the player ('3-5', '6-7', ...). Drives age-banded LLM rubric. */
  readonly ageBand: string;
  /** Player language for the rubric ('en' | 'hi' | 'es'). */
  readonly language: string;
  /** Raw response text (or transcribed voice for ages 8+). */
  readonly rawText: string;
  /** Already-parsed individual ideas (engine pre-tokenises). */
  readonly ideas: readonly string[];
}

/** Score returned by the evaluator. Compatible with `CreativityScore` in creative-lab. */
export interface CreativityEvaluationResult {
  readonly fluency: number;     // count(ideas)
  readonly flexibility: number; // distinct categories
  readonly originality: number; // 0..1, novelty vs corpus mean
  readonly elaboration: number; // 0..3, detail level
  /** Quality rank (MODULE_BIBLE §7) — 0=excellent..3=needs scaffolding. */
  readonly qualityRank: 0 | 1 | 2 | 3;
  /** Optional human-readable rationale (for parent dashboard / debugging). */
  readonly reasoning?: string;
  /** True if any banned word was detected in the response. */
  readonly bannedWordDetected?: boolean;
}

/**
 * Port interface for evaluating open-ended creative responses.
 *
 * SRP: only scores responses. No persistence. No I/O orchestration.
 * DIP: domain code (creative-lab engine) depends on this interface, never on LLM SDK.
 *
 * Implementations:
 *  - `apps/api/src/infra/LLMCreativityEvaluator.ts` — production (LLM-backed)
 *  - `apps/web/src/infra/DeterministicCreativityEvaluator.ts` — offline / fallback
 *
 * Resolution token: `TOKENS.CREATIVITY_EVALUATOR` (see DI ServiceContainer).
 */
export interface ICreativityEvaluator {
  /**
   * Evaluate one creative response. Must always resolve — adapters degrade
   * gracefully (LLM failure → deterministic floor) rather than throwing.
   */
  evaluate(input: CreativityEvaluationInput): Promise<CreativityEvaluationResult>;
}

