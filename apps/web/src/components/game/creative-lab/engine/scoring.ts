/**
 * Creative Lab — Pure Scoring Engine.
 *
 * SRP: each function does one thing. KISS: no LLM calls here.
 * LLM-based originality/elaboration is performed in the API adapter layer
 * (apps/api) behind the ICreativityEvaluator port — this module remains
 * deterministic and unit-testable.
 *
 * @module creative-lab/engine/scoring
 */

import type { CreativityScore } from '../types/core';

/**
 * Parse raw response text into discrete ideas.
 * Splits on newlines, semicolons, or commas; trims; filters empties.
 */
export function parseIdeas(rawText: string): string[] {
  if (!rawText) return [];
  return rawText
    .split(/[\n;,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** Deterministic floor score — used when LLM eval is unavailable. */
export function scoreDeterministicFloor(ideas: string[]): CreativityScore {
  const fluency = ideas.length;
  // Flexibility heuristic: distinct first-words proxy categories.
  const flexibility = new Set(ideas.map((i) => i.split(/\s+/)[0].toLowerCase())).size;
  // Elaboration heuristic: average word count per idea, clipped 0-3.
  const avgWords = fluency === 0 ? 0 : ideas.reduce((s, i) => s + i.split(/\s+/).length, 0) / fluency;
  const elaboration = Math.max(0, Math.min(3, Math.round(avgWords / 3)));

  return {
    fluency,
    flexibility,
    originality: 0,            // LLM-only — floor returns 0
    elaboration,
    qualityRank: rankFromFluency(fluency),
  };
}

/**
 * Convert raw fluency to qualityRank (MODULE_BIBLE §7).
 * 0 = excellent (5+ ideas), 3 = needs scaffolding (0-1 ideas).
 */
function rankFromFluency(fluency: number): 0 | 1 | 2 | 3 {
  if (fluency >= 5) return 0;
  if (fluency >= 3) return 1;
  if (fluency >= 2) return 2;
  return 3;
}

