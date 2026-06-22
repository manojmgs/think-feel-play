/**
 * App-level compatibility re-export for the canonical age-band config.
 *
 * Keep this file as a thin alias so existing `@/config/ageBands` imports
 * continue to work while the shared package remains the single source of truth.
 */

export * from '@pequemente/config/ageBands';
