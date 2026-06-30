// @languagebee-mode
/**
 * Cloze (fill-the-blank) text helpers — pure, shared by the Fill-the-Blank and
 * Word Challenge worlds so the gap looks and *sounds* identical in both.
 *
 * STRICTLY pure: no React, no browser APIs.
 */

/** Canonical cloze gap inserted by prompt builders. */
export const CLOZE_BLANK = '____';

/**
 * Matches a cloze gap, tolerant of the 4-underscore (CEFR) and 5-underscore
 * (legacy template) variants — one source of truth for rendering and speech.
 */
export const BLANK_PATTERN = /_{2,}/g;
