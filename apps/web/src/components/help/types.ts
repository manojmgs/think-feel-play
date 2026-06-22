/**
 * Module Insight System — Types
 *
 * Defines the shape of child-facing and parent-facing in-app help content.
 * Content is localized (en + hi + es required).
 *
 * PRIVACY NOTE: This content is intentionally surface-level.
 * Do NOT expose: scoring algorithms, adaptive engine logic, band thresholds,
 * session internals, or any proprietary progression system details.
 */

import type { SupportedLanguage } from '@/contexts/i18n';

// ── Localized string (en + hi + es required) ──────────────────────────────────

export interface LS {
  en: string;
  hi: string;
  es: string;
}

export function tLS(field: LS, lang: SupportedLanguage): string {
  const v = (field as unknown as Record<string, string>)[lang];
  return v ?? field.en;
}

// ── Age band label ─────────────────────────────────────────────────────────────

export type InsightAgeBand = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

// ── Child-facing: how to play, per age band ────────────────────────────────────

export interface ChildHowToPlay {
  /** One-line tagline shown as the section header */
  tagline: LS;
  /** 2-4 short steps / tips (emoji-prefixed) */
  steps: LS[];
  /** A playful encouragement shown at the bottom */
  cheer: LS;
}

// ── Parent-facing: why it matters + how to support ────────────────────────────

export interface ParentInsightSection {
  /** What skill this module develops (1-2 sentences, no jargon) */
  whatItDevelops: LS;
  /** Age-appropriate benefit framing */
  whyItMatters: LS;
  /** 2-3 practical "how to support" tips */
  howToSupport: LS[];
  /** One conversation starter to use TODAY */
  conversationStarter: LS;
  /** What to expect (patterns parents will notice) — no internal algorithm language */
  whatToExpect: LS;
}

// ── Module insight bundle ──────────────────────────────────────────────────────

export interface ModuleInsight {
  moduleId: string;
  /** Shown in the insight drawer header */
  title: LS;
  emoji: string;
  /** Single tagline for card previews */
  oneLiner: LS;
  /**
   * Child "how to play" — keyed by age band.
   * The UI picks the nearest appropriate band for the child's age.
   */
  childContent: Partial<Record<InsightAgeBand, ChildHowToPlay>>;
  /** Parent insight — single section (not age-split, parent is adult) */
  parentContent: ParentInsightSection;
}

// ── Age band resolver ─────────────────────────────────────────────────────────

const BAND_ORDER: InsightAgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];

export function resolveInsightBand(age: number): InsightAgeBand {
  if (age <= 5) return '3-5';
  if (age <= 7) return '5-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

/** Find the best matching band from available keys (falls back to nearest lower) */
export function getBestBand(
  age: number,
  available: readonly InsightAgeBand[],
): InsightAgeBand | null {
  const target = resolveInsightBand(age);
  const targetIdx = BAND_ORDER.indexOf(target);
  // Search from target downward
  for (let i = targetIdx; i >= 0; i--) {
    if (available.includes(BAND_ORDER[i])) return BAND_ORDER[i];
  }
  // Fallback: first available above
  for (let i = targetIdx + 1; i < BAND_ORDER.length; i++) {
    if (available.includes(BAND_ORDER[i])) return BAND_ORDER[i];
  }
  return null;
}

