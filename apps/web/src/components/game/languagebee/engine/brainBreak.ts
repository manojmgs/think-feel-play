// @languagebee-mode
/**
 * LanguageBee — Brain-Break trigger (pure, Emotional-Safety wiring).
 *
 * Decides whether to offer a shame-free regulation break ("breathing buddy")
 * after a session, BEFORE the child reviews results. Implements the platform
 * "repeated qualityRank 3 → micro-break / breathing buddy" disengagement
 * response (MODULE_BIBLE §19; Platform Overview Pillar 8) using the only signal
 * the session actually carries: per-question `qualityRank`.
 *
 * Pure + deterministic (no React, no storage). The break itself is rendered by
 * the platform `RegulationAnchor`; this module only owns the *when*.
 *
 * Design notes:
 *   - qualityRank 3 = "needs scaffolding" (the hardest band). A break is offered
 *     only when the child genuinely struggled — never after a smooth session.
 *   - An absolute floor (not just a ratio) avoids over-triggering on the tiny
 *     3-question sessions of the youngest band.
 *   - Offered, gentle, once per session — never framed around failure.
 */

/** Minimum number of qualityRank-3 (needs-scaffolding) answers to consider a break. */
export const BRAIN_BREAK_MIN_STRUGGLES = 3;

/** Share of the session that must be qualityRank 3 before a break is offered. */
export const BRAIN_BREAK_STRUGGLE_RATIO = 0.5;

/**
 * Should we offer a shame-free brain-break after this session?
 *
 * @param qualityRanks per-question qualityRank for the just-finished session
 *                     (0 = best … 3 = needs scaffolding).
 * @returns true only when the child clearly struggled (≥ floor AND ≥ ratio).
 */
export function shouldOfferBrainBreak(qualityRanks: readonly number[]): boolean {
  if (qualityRanks.length === 0) return false;
  const struggles = qualityRanks.filter((rank) => rank === 3).length;
  if (struggles < BRAIN_BREAK_MIN_STRUGGLES) return false;
  return struggles / qualityRanks.length >= BRAIN_BREAK_STRUGGLE_RATIO;
}
