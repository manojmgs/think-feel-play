/**
 * Skill ID Constants — Single Source of Truth
 *
 * Derived from the pillars defined in `runtime.ts` (SKILL_TAXONOMY v1.1).
 * These are the typed string literals used throughout all modules.
 *
 * Rules (MODULE_BIBLE §3):
 * - NEVER define sub-skill IDs in any other file.
 * - NEVER invent IDs outside this taxonomy.
 * - ALWAYS import from `@pequemente/config/skills` (or its barrel).
 *
 * @module @pequemente/config/skills
 */

// ─── PILLAR IDS ────────────────────────────────────────────────────────────────

/** Platform-level skill pillars. */
export const SKILL_PILLARS = {
  EQ:         'EQ',
  LOGIC:      'LOGIC',
  CREATIVITY: 'CREATIVITY',
  EXEC:       'EXEC',
  FIN:        'FIN',
  LIFE:       'LIFE',
  TECH:       'TECH',
  CIVIC:      'CIVIC',
} as const;

export type SkillPillarId = typeof SKILL_PILLARS[keyof typeof SKILL_PILLARS];

// ─── MAIN SKILL IDS (active game-backed pillars only) ─────────────────────────

/**
 * Pillars that currently have an active game module.
 * EQ → Think & Feel    LOGIC → Logic Detectives
 * CREATIVITY → Creative Lab    EXEC → Focus Arena
 */
export const MAIN_SKILLS = {
  EQ:         'EQ',
  LOGIC:      'LOGIC',
  CREATIVITY: 'CREATIVITY',
  EXEC:       'EXEC',
} as const;

export type MainSkillId = typeof MAIN_SKILLS[keyof typeof MAIN_SKILLS];

// ─── EQ SUB-SKILL IDS (10 canonical) ─────────────────────────────────────────

/**
 * Canonical EQ sub-skill IDs (per MODULE_BIBLE — April 2026).
 * All start at age 3. EQ_MINDFULNESS is the universal Q1 session anchor.
 */
export const EQ_SUB_SKILLS = {
  MINDFULNESS:          'EQ_MINDFULNESS',
  EMOTION_AWARENESS:    'EQ_EMOTION_AWARENESS',
  SELF_AWARENESS:       'EQ_SELF_AWARENESS',
  EMOTION_UNDERSTANDING:'EQ_EMOTION_UNDERSTANDING',
  SELF_REGULATION:      'EQ_SELF_REGULATION',
  EMPATHY:              'EQ_EMPATHY',
  SOCIAL_SKILLS:        'EQ_SOCIAL_SKILLS',
  CONFLICT_RESOLUTION:  'EQ_CONFLICT_RESOLUTION',
  RELATIONSHIPS:        'EQ_RELATIONSHIPS',
  ETHICS:               'EQ_ETHICS',
  RESILIENCE:           'EQ_RESILIENCE',
} as const;

export type EQSubSkillId = typeof EQ_SUB_SKILLS[keyof typeof EQ_SUB_SKILLS];

// ─── LOGIC SUB-SKILL IDS (17 canonical — v1.1) ───────────────────────────────

/**
 * Canonical LOGIC sub-skill IDs (v1.4 — added NEXT_PATTERNS, ODD_ONE_OUT, ANALOGIES,
 * BLOOD_RELATIONS, SYLLOGISM, SPATIAL, CODING_LOGIC, DATA_READING, DECISION_TREE).
 * Tier 1 (concrete): SORTING, PATTERNS, COMPARING, SEQUENCING, CAUSE_EFFECT, NEXT_PATTERNS, ODD_ONE_OUT
 * Tier 2 (relational): CLASSIFICATION, CONDITIONAL, PROBLEM_SOLVING, PERSPECTIVE_SHIFT, HYPOTHESIS, SYSTEMS,
 *                      ANALOGIES, BLOOD_RELATIONS, SPATIAL, CODING_LOGIC
 * Tier 3 (abstract): DEDUCTIVE, INDUCTIVE, CRITICAL, STRATEGIC, METACOGNITION, FORMAL,
 *                    SYLLOGISM, DATA_READING, DECISION_TREE, ARGUMENTATION
 */
export const LOGIC_SUB_SKILLS = {
  SORTING:           'LOGIC_SORTING',
  PATTERNS:          'LOGIC_PATTERNS',
  COMPARING:         'LOGIC_COMPARING',
  SEQUENCING:        'LOGIC_SEQUENCING',
  CAUSE_EFFECT:      'LOGIC_CAUSE_EFFECT',
  CLASSIFICATION:    'LOGIC_CLASSIFICATION',
  CONDITIONAL:       'LOGIC_CONDITIONAL',
  PROBLEM_SOLVING:   'LOGIC_PROBLEM_SOLVING',
  PERSPECTIVE_SHIFT: 'LOGIC_PERSPECTIVE_SHIFT',
  HYPOTHESIS:        'LOGIC_HYPOTHESIS',
  SYSTEMS:           'LOGIC_SYSTEMS',
  DEDUCTIVE:         'LOGIC_DEDUCTIVE',
  INDUCTIVE:         'LOGIC_INDUCTIVE',
  CRITICAL:          'LOGIC_CRITICAL',
  STRATEGIC:         'LOGIC_STRATEGIC',
  METACOGNITION:     'LOGIC_METACOGNITION',
  FORMAL:            'LOGIC_FORMAL',
  ARGUMENTATION:     'LOGIC_ARGUMENTATION',
  // v1.4 additions — per user feedback May 2026
  NEXT_PATTERNS:     'LOGIC_NEXT_PATTERNS',
  ODD_ONE_OUT:       'LOGIC_ODD_ONE_OUT',
  ANALOGIES:         'LOGIC_ANALOGIES',
  BLOOD_RELATIONS:   'LOGIC_BLOOD_RELATIONS',
  SYLLOGISM:         'LOGIC_SYLLOGISM',
  SPATIAL:           'LOGIC_SPATIAL',
  CODING_LOGIC:      'LOGIC_CODING_LOGIC',
  DATA_READING:      'LOGIC_DATA_READING',
  DECISION_TREE:     'LOGIC_DECISION_TREE',
} as const;

export type LogicSubSkillId = typeof LOGIC_SUB_SKILLS[keyof typeof LOGIC_SUB_SKILLS];

// ─── CREATIVITY SUB-SKILL IDS (6 canonical — v1.2) ───────────────────────────

/**
 * Canonical CREATIVITY sub-skill IDs (v1.2 — added April 2026).
 * Pillar: Explore & Generate. The "asks better questions" brain.
 */
export const CREATIVITY_SUB_SKILLS = {
  DIVERGENT:    'CREATE_DIVERGENT',
  REFRAMING:    'CREATE_REFRAMING',
  COMBINATION:  'CREATE_COMBINATION',
  QUESTIONING:  'CREATE_QUESTIONING',
  NARRATIVE:    'CREATE_NARRATIVE',
  AESTHETIC:    'CREATE_AESTHETIC',
} as const;

export type CreativitySubSkillId = typeof CREATIVITY_SUB_SKILLS[keyof typeof CREATIVITY_SUB_SKILLS];

// ─── EXECUTION SUB-SKILL IDS (8 canonical — v1.2) ────────────────────────────

/**
 * Canonical EXEC (Executive Function) sub-skill IDs (v1.2 — added April 2026).
 * Pillar: Plan & Finish. The "finishes things" brain.
 */
export const EXEC_SUB_SKILLS = {
  INITIATION:   'EXEC_INITIATION',
  PLANNING:     'EXEC_PLANNING',
  FOCUS:        'EXEC_FOCUS',
  INHIBITION:   'EXEC_INHIBITION',
  FLEXIBILITY:  'EXEC_FLEXIBILITY',
  COMPLETION:   'EXEC_COMPLETION',
  TIME_MGMT:    'EXEC_TIME_MGMT',
  PRESENTATION: 'EXEC_PRESENTATION',
} as const;

export type ExecSubSkillId = typeof EXEC_SUB_SKILLS[keyof typeof EXEC_SUB_SKILLS];

// ─── COMBINED TYPE ─────────────────────────────────────────────────────────────

/** Union of all active sub-skill IDs (EQ + LOGIC + CREATIVITY + EXEC). */
export type SubSkillId = EQSubSkillId | LogicSubSkillId | CreativitySubSkillId | ExecSubSkillId;

// ─── CONVENIENCE ARRAYS ────────────────────────────────────────────────────────

/** All EQ sub-skill ID values. */
export const ALL_EQ_SUB_SKILLS: EQSubSkillId[] = Object.values(EQ_SUB_SKILLS);

/** All LOGIC sub-skill ID values. */
export const ALL_LOGIC_SUB_SKILLS: LogicSubSkillId[] = Object.values(LOGIC_SUB_SKILLS);

/** All CREATIVITY sub-skill ID values. */
export const ALL_CREATIVITY_SUB_SKILLS: CreativitySubSkillId[] = Object.values(CREATIVITY_SUB_SKILLS);

/** All EXEC sub-skill ID values. */
export const ALL_EXEC_SUB_SKILLS: ExecSubSkillId[] = Object.values(EXEC_SUB_SKILLS);

/** All active sub-skill ID values. */
export const ALL_SUB_SKILLS: SubSkillId[] = [
  ...ALL_EQ_SUB_SKILLS,
  ...ALL_LOGIC_SUB_SKILLS,
  ...ALL_CREATIVITY_SUB_SKILLS,
  ...ALL_EXEC_SUB_SKILLS,
];

// ─── BLOOM LAYER POINTER ──────────────────────────────────────────────────────
//
// Bloom level constants and age-gating helpers live in
// `@pequemente/shared/types/bloom` (alongside LocalizedString) — NOT here.
//
//   import { BLOOM_LEVELS, BLOOM_GATING_BY_AGE, isBloomAllowedForAge,
//            type BloomLevel, type Competency }
//     from '@pequemente/shared/types/bloom';
//
// Full contract: doc/BLOOM_TAXONOMY_LAYER.md (P0 binding).


