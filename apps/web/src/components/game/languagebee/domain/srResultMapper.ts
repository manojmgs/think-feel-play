// @languagebee-mode
/**
 * SR result mapper — pure bridge from a game component's LanguageGameResults
 * to the SR engine's SRConceptResult[].
 *
 * Each Learn-tab step launches one game focused on a single queued concept
 * (focusWordIds = [conceptId]), so its questionResults all describe that concept.
 * The invariant conceptId === wordId (see conceptAdapter) makes the mapping a
 * straight field copy — no id translation.
 *
 * Pure + deterministic: no React, no side effects.
 */
import type { LanguageGameResults } from '@pequemente/shared/types/languagebee';
import type { TargetLanguage } from '@pequemente/shared/types/languagebee';
import type { SRConceptResult, SRGameFormat, SRStage } from '../types/spacedRepetition';

interface StepContext {
  readonly language: TargetLanguage;
  /** Format actually played this step (drives the SR format-rotation memory). */
  readonly format: SRGameFormat;
  /** Stage the concept was in when served — analytics + lapse detection. */
  readonly stageAtTime: SRStage;
}

/** Map one game's results into SR concept results for the played step. */
export function toSRConceptResults(
  results: LanguageGameResults,
  context: StepContext,
): SRConceptResult[] {
  return results.questionResults.map(qr => ({
    conceptId: qr.wordId,
    targetLanguage: context.language,
    format: context.format,
    qualityRank: qr.qualityRank,
    timeSpentSeconds: qr.timeSpent,
    stageAtTime: context.stageAtTime,
  }));
}
