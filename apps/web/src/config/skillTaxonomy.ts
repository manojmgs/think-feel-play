/**
 * Skill Taxonomy (Canonical)
 *
 * Governance source of truth:
 * - `doc/SKILL_TAXONOMY_MASTER_CONFIG.ts`
 *
 * IMPORTANT:
 * - That doc file is used for product governance but is not imported into the app build.
 * - The runtime taxonomy currently lives in `src/config/skillsConfig.ts`.
 *
 * Next step (planned):
 * - Generate a build-safe runtime taxonomy from the doc source (or migrate the doc to a
 *   pure-data TS/JSON format) and have `skillsConfig.ts` consume it.
 */

export {};
