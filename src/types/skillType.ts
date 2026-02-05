// Centralized Skill types

/**
 * Known skill literals used across gameplay and content templates.
 * Keep this list in sync with content templates and question data.
 */
export type SkillLiteral = 'emotion' | 'logic' | 'empathy' | 'problem-solving';

/**
 * SkillType is the flexible type used in question data. It accepts known
 * literals but remains open to arbitrary strings (for future extensibility
 * or dynamic sub-skill identifiers).
 */
export type SkillType = SkillLiteral | string;
