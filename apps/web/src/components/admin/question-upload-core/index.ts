/**
 * Question Upload Core — Shared components reusable across all module upload wizards.
 *
 * Extracted from EQ upload wizard (Phase 3.1 — PRODUCTION_ROADMAP.md).
 *
 * Components:
 * - LocalizedStringField: Three-tab textarea (en/hi/es) with completion badges
 * - BloomLevelSelector: Bloom-level radio group gated by age band
 * - SubSkillSelector: Generic sub-skill dropdown (accepts skill list as prop)
 * - AgeBandSelector: Age band picker with cognitive profile hints
 * - QuestionPreviewCard: Generic question preview for all modules
 *
 * @module admin/question-upload-core
 */

// Re-export shared components from their canonical locations
// Phase 3.1: for now re-export from EQ wizard until full extraction
export { LocalizedStringField } from '../eq-question-upload/LocalizedStringField';
export type { LocalizedStringFieldProps } from '../eq-question-upload/LocalizedStringField';

export { BloomLevelSelector } from '../eq-question-upload/BloomLevelSelector';
export { SubSkillSelector } from '../eq-question-upload/SubSkillSelector';

// ── New shared components ─────────────────────────────────────────────────────
export { AgeBandSelector } from './AgeBandSelector';
export { GenericSubSkillSelector } from './GenericSubSkillSelector';
export { QuestionPreviewCard } from './QuestionPreviewCard';

