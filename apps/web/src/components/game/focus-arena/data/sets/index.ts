/**
 * Focus Arena — Question Set Definitions
 *
 * **GOLDEN RULE (v1.1): 6 sets minimum per sub-skill per eligible age band.**
 *
 * Status: April 2026 — Set 1 per sub-skill fully authored in the lowest eligible band.
 * Sets registered here map to challenges in sibling data files.
 *
 * @see UNIVERSAL_QUESTION_SET_STRUCTURE.md
 * @see AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md
 */

import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';
import { generateSetId } from '@pequemente/pedagogy/question-set/types';

const MODULE_ID = 'focus-arena';

// ─────────────────────────────────────────────────────────────────────────────
// EXEC_INITIATION — Ages 4+
// ─────────────────────────────────────────────────────────────────────────────
export const initiationSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'EXEC_INITIATION', '3-5', 0),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_INITIATION',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 0,
    theme: { en: 'Just Begin!' },
    cognitiveObjective: { en: 'Start a task within 60 seconds by choosing the smallest first action' },
    questionIds: [
      'fa-init-3-5-s1-q1', 'fa-init-3-5-s1-q2', 'fa-init-3-5-s1-q3',
      'fa-init-3-5-s1-q4', 'fa-init-3-5-s1-q5',
    ],
    pedagogyTags: ['task-initiation', 'smallest-first-step', 'concrete'],
  },
  {
    id: generateSetId(MODULE_ID, 'EXEC_INITIATION', '3-5', 1),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_INITIATION',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 1,
    theme: { en: 'Kitchen Helper Start' },
    cognitiveObjective: { en: 'Start a familiar daily task by choosing the one smallest action' },
    questionIds: [
      'fa-init-3-5-s2-q1', 'fa-init-3-5-s2-q2', 'fa-init-3-5-s2-q3',
      'fa-init-3-5-s2-q4', 'fa-init-3-5-s2-q5',
    ],
    pedagogyTags: ['task-initiation', 'daily-routines', 'concrete'],
  },
  // TODO: Sets 2-5 for 3-5, sets 0-5 for 5-7, 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// EXEC_INHIBITION — Ages 4+
// ─────────────────────────────────────────────────────────────────────────────
export const inhibitionSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'EXEC_INHIBITION', '3-5', 0),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_INHIBITION',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 0,
    theme: { en: 'Stop & Think' },
    cognitiveObjective: { en: 'Override automatic response and wait for the correct cue' },
    questionIds: [
      'fa-inh-3-5-s1-q1', 'fa-inh-3-5-s1-q2', 'fa-inh-3-5-s1-q3',
      'fa-inh-3-5-s1-q4', 'fa-inh-3-5-s1-q5',
    ],
    pedagogyTags: ['impulse-control', 'stroop-variant', 'delay'],
  },
  {
    id: generateSetId(MODULE_ID, 'EXEC_INHIBITION', '3-5', 1),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_INHIBITION',
    ageBand: '3-5',
    difficulty: 'easy',
    setIndex: 1,
    theme: { en: 'Patience Games' },
    cognitiveObjective: { en: 'Wait for the correct cue and resist impulsive actions' },
    questionIds: [
      'fa-inh-3-5-s2-q1', 'fa-inh-3-5-s2-q2', 'fa-inh-3-5-s2-q3',
      'fa-inh-3-5-s2-q4', 'fa-inh-3-5-s2-q5',
    ],
    pedagogyTags: ['impulse-control', 'waiting', 'simon-says'],
  },
  // TODO: Sets 2-5 for 3-5, sets 0-5 for 5-7, 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// EXEC_FOCUS — Ages 5+
// ─────────────────────────────────────────────────────────────────────────────
export const focusSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'EXEC_FOCUS', '6-7', 0),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_FOCUS',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 0,
    theme: { en: 'Attention Trainer' },
    cognitiveObjective: { en: 'Sustain attention for an age-appropriate window while ignoring distractors' },
    questionIds: [
      'fa-foc-5-7-s1-q1', 'fa-foc-5-7-s1-q2', 'fa-foc-5-7-s1-q3',
      'fa-foc-5-7-s1-q4', 'fa-foc-5-7-s1-q5',
    ],
    pedagogyTags: ['sustained-attention', 'distractor-resistance'],
  },
  {
    id: generateSetId(MODULE_ID, 'EXEC_FOCUS', '6-7', 1),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_FOCUS',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 1,
    theme: { en: 'Listen & Spot' },
    cognitiveObjective: { en: 'Sustain attention on a counting or tracking task while filtering distractors' },
    questionIds: [
      'fa-foc-5-7-s2-q1', 'fa-foc-5-7-s2-q2', 'fa-foc-5-7-s2-q3',
      'fa-foc-5-7-s2-q4', 'fa-foc-5-7-s2-q5',
    ],
    pedagogyTags: ['sustained-attention', 'counting', 'observation'],
  },
  // TODO: Sets 2-5 for 5-7, sets 0-5 for 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// EXEC_COMPLETION — Ages 5+
// ─────────────────────────────────────────────────────────────────────────────
export const completionSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'EXEC_COMPLETION', '6-7', 0),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_COMPLETION',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 0,
    theme: { en: 'Finish Line' },
    cognitiveObjective: { en: 'Complete a multi-step task before switching to something new' },
    questionIds: [
      'fa-com-5-7-s1-q1', 'fa-com-5-7-s1-q2', 'fa-com-5-7-s1-q3',
      'fa-com-5-7-s1-q4', 'fa-com-5-7-s1-q5',
    ],
    pedagogyTags: ['follow-through', 'task-closure', 'boring-middle'],
  },
  {
    id: generateSetId(MODULE_ID, 'EXEC_COMPLETION', '6-7', 1),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_COMPLETION',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 1,
    theme: { en: 'Finish What You Started' },
    cognitiveObjective: { en: 'Complete all steps of a multi-part task without giving up midway' },
    questionIds: [
      'fa-com-5-7-s2-q1', 'fa-com-5-7-s2-q2', 'fa-com-5-7-s2-q3',
      'fa-com-5-7-s2-q4', 'fa-com-5-7-s2-q5',
    ],
    pedagogyTags: ['follow-through', 'persistence', 'multi-step'],
  },
  // TODO: Sets 2-5 for 5-7, sets 0-5 for 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// EXEC_PLANNING — Ages 6+
// ─────────────────────────────────────────────────────────────────────────────
export const planningSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'EXEC_PLANNING', '6-7', 0),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_PLANNING',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 0,
    theme: { en: 'Step by Step' },
    cognitiveObjective: { en: 'Break a goal into 3 ordered steps' },
    questionIds: [
      'fa-pln-5-7-s1-q1', 'fa-pln-5-7-s1-q2', 'fa-pln-5-7-s1-q3',
      'fa-pln-5-7-s1-q4', 'fa-pln-5-7-s1-q5',
    ],
    pedagogyTags: ['planning', 'sequencing', 'goal-decomposition'],
  },
  {
    id: generateSetId(MODULE_ID, 'EXEC_PLANNING', '6-7', 1),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_PLANNING',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 1,
    theme: { en: 'Adventure Planner' },
    cognitiveObjective: { en: 'Sequence 3 steps for a familiar activity in the correct order' },
    questionIds: [
      'fa-pln-5-7-s2-q1', 'fa-pln-5-7-s2-q2', 'fa-pln-5-7-s2-q3',
      'fa-pln-5-7-s2-q4', 'fa-pln-5-7-s2-q5',
    ],
    pedagogyTags: ['planning', 'ordering', 'real-world'],
  },
  // TODO: Sets 2-5 for 5-7, sets 0-5 for 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// EXEC_FLEXIBILITY — Ages 6+
// ─────────────────────────────────────────────────────────────────────────────
export const flexibilitySets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'EXEC_FLEXIBILITY', '6-7', 0),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_FLEXIBILITY',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 0,
    theme: { en: 'Switch!' },
    cognitiveObjective: { en: 'Switch sorting rules or strategies when the situation changes' },
    questionIds: [
      'fa-flx-5-7-s1-q1', 'fa-flx-5-7-s1-q2', 'fa-flx-5-7-s1-q3',
      'fa-flx-5-7-s1-q4', 'fa-flx-5-7-s1-q5',
    ],
    pedagogyTags: ['cognitive-flexibility', 'rule-switching', 'plan-B'],
  },
  {
    id: generateSetId(MODULE_ID, 'EXEC_FLEXIBILITY', '6-7', 1),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_FLEXIBILITY',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 1,
    theme: { en: 'Change the Rules' },
    cognitiveObjective: { en: 'Switch from one sorting/action rule to a different one on command' },
    questionIds: [
      'fa-flx-5-7-s2-q1', 'fa-flx-5-7-s2-q2', 'fa-flx-5-7-s2-q3',
      'fa-flx-5-7-s2-q4', 'fa-flx-5-7-s2-q5',
    ],
    pedagogyTags: ['cognitive-flexibility', 'reversal', 'anti-perseveration'],
  },
  // TODO: Sets 2-5 for 5-7, sets 0-5 for 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// EXEC_TIME_MGMT — Ages 8+
// ─────────────────────────────────────────────────────────────────────────────
export const timeMgmtSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'EXEC_TIME_MGMT', '8-10', 0),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_TIME_MGMT',
    ageBand: '8-10',
    difficulty: 'medium',
    setIndex: 0,
    theme: { en: 'Time Slicer' },
    cognitiveObjective: { en: 'Allocate time across multiple tasks and compare estimate vs actual' },
    questionIds: [
      'fa-tim-8-10-s1-q1', 'fa-tim-8-10-s1-q2', 'fa-tim-8-10-s1-q3',
      'fa-tim-8-10-s1-q4', 'fa-tim-8-10-s1-q5',
    ],
    pedagogyTags: ['time-awareness', 'estimation', 'pacing'],
  },
  {
    id: generateSetId(MODULE_ID, 'EXEC_TIME_MGMT', '8-10', 1),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_TIME_MGMT',
    ageBand: '8-10',
    difficulty: 'medium',
    setIndex: 1,
    theme: { en: 'Beat the Clock' },
    cognitiveObjective: { en: 'Estimate time for tasks and compare prediction vs reality' },
    questionIds: [
      'fa-tim-8-10-s2-q1', 'fa-tim-8-10-s2-q2', 'fa-tim-8-10-s2-q3',
      'fa-tim-8-10-s2-q4', 'fa-tim-8-10-s2-q5',
    ],
    pedagogyTags: ['time-estimation', 'planning-fallacy', 'calibration'],
  },
  // TODO: Sets 2-5 for 8-10, sets 0-5 for 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// EXEC_PRESENTATION — Ages 8+
// ─────────────────────────────────────────────────────────────────────────────
export const presentationSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'EXEC_PRESENTATION', '8-10', 0),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_PRESENTATION',
    ageBand: '8-10',
    difficulty: 'medium',
    setIndex: 0,
    theme: { en: 'Show & Tell' },
    cognitiveObjective: { en: 'Summarize and present completed work in a structured format' },
    questionIds: [
      'fa-pre-8-10-s1-q1', 'fa-pre-8-10-s1-q2', 'fa-pre-8-10-s1-q3',
      'fa-pre-8-10-s1-q4', 'fa-pre-8-10-s1-q5',
    ],
    pedagogyTags: ['presentation', 'show-your-work', 'communication'],
  },
  {
    id: generateSetId(MODULE_ID, 'EXEC_PRESENTATION', '8-10', 1),
    moduleId: MODULE_ID,
    subSkillId: 'EXEC_PRESENTATION',
    ageBand: '8-10',
    difficulty: 'medium',
    setIndex: 1,
    theme: { en: 'Pitch Practice' },
    cognitiveObjective: { en: 'Summarize and present a project using structured communication' },
    questionIds: [
      'fa-pre-8-10-s2-q1', 'fa-pre-8-10-s2-q2', 'fa-pre-8-10-s2-q3',
      'fa-pre-8-10-s2-q4', 'fa-pre-8-10-s2-q5',
    ],
    pedagogyTags: ['presentation', 'voice-note', 'audience-awareness'],
  },
  // TODO: Sets 2-5 for 8-10, sets 0-5 for 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// Combined export
// ─────────────────────────────────────────────────────────────────────────────

/** All question set definitions for Focus Arena. */
export const QUESTION_SET_DEFINITIONS: readonly QuestionSetDefinition[] = [
  ...initiationSets,
  ...inhibitionSets,
  ...focusSets,
  ...completionSets,
  ...planningSets,
  ...flexibilitySets,
  ...timeMgmtSets,
  ...presentationSets,
];

/** Get only complete sets (5 challenges each). */
export function getCompleteSets(): QuestionSetDefinition[] {
  const REQUIRED = 5;
  return QUESTION_SET_DEFINITIONS.filter(s => s.questionIds.length >= REQUIRED);
}

/** Coverage audit: subSkill → ageBand → count of complete sets. */
export function getSetCoverageAudit(): Record<string, Record<string, number>> {
  const audit: Record<string, Record<string, number>> = {};
  for (const set of getCompleteSets()) {
    audit[set.subSkillId] ??= {};
    audit[set.subSkillId][set.ageBand] = (audit[set.subSkillId][set.ageBand] ?? 0) + 1;
  }
  return audit;
}
