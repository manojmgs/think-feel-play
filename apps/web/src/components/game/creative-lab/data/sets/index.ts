/**
 * Creative Lab — Question Set Definitions
 *
 * **GOLDEN RULE (v1.1): 6 sets minimum per sub-skill per eligible age band.**
 *
 * Status: April 2026 — Sets 1 & 2 per sub-skill authored in the lowest eligible band.
 *
 * @see UNIVERSAL_QUESTION_SET_STRUCTURE.md
 * @see AI_CONTENT_GENERATION_PROMPT_TEMPLATE.md
 */

import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';
import { generateSetId } from '@pequemente/pedagogy/question-set/types';

const MODULE_ID = 'creative-lab';

// ─────────────────────────────────────────────────────────────────────────────
// CREATE_DIVERGENT — Ages 3+
// ─────────────────────────────────────────────────────────────────────────────
export const divergentSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'CREATE_DIVERGENT', '3-5', 0),
    moduleId: MODULE_ID, subSkillId: 'CREATE_DIVERGENT', ageBand: '3-5',
    difficulty: 'easy', setIndex: 0, theme: { en: 'Silly Objects' },
    cognitiveObjective: { en: 'Generate multiple alternative uses for a common object' },
    questionIds: ['cl-div-3-5-s1-q1','cl-div-3-5-s1-q2','cl-div-3-5-s1-q3','cl-div-3-5-s1-q4','cl-div-3-5-s1-q5'],
    pedagogyTags: ['divergent-thinking', 'fluency', 'concrete-objects'],
  },
  {
    id: generateSetId(MODULE_ID, 'CREATE_DIVERGENT', '3-5', 1),
    moduleId: MODULE_ID, subSkillId: 'CREATE_DIVERGENT', ageBand: '3-5',
    difficulty: 'easy', setIndex: 1, theme: { en: 'Kitchen Magic' },
    cognitiveObjective: { en: 'Generate multiple alternative uses for different everyday objects' },
    questionIds: ['cl-div-3-5-s2-q1','cl-div-3-5-s2-q2','cl-div-3-5-s2-q3','cl-div-3-5-s2-q4','cl-div-3-5-s2-q5'],
    pedagogyTags: ['divergent-thinking', 'fluency', 'everyday-objects'],
  },
  // TODO: sets 2-5 for 3-5; sets 0-5 for 5-7, 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// CREATE_REFRAMING — Ages 6+
// ─────────────────────────────────────────────────────────────────────────────
export const reframingSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'CREATE_REFRAMING', '6-7', 0),
    moduleId: MODULE_ID, subSkillId: 'CREATE_REFRAMING', ageBand: '6-7',
    difficulty: 'easy', setIndex: 0, theme: { en: 'The Other Side' },
    cognitiveObjective: { en: 'See the same story/event from a different viewpoint' },
    questionIds: ['cl-ref-5-7-s1-q1','cl-ref-5-7-s1-q2','cl-ref-5-7-s1-q3','cl-ref-5-7-s1-q4','cl-ref-5-7-s1-q5'],
    pedagogyTags: ['cognitive-reframing', 'perspective-flip', 'storytelling'],
  },
  {
    id: generateSetId(MODULE_ID, 'CREATE_REFRAMING', '6-7', 1),
    moduleId: MODULE_ID, subSkillId: 'CREATE_REFRAMING', ageBand: '6-7',
    difficulty: 'easy', setIndex: 1, theme: { en: 'Bright Side Finder' },
    cognitiveObjective: { en: 'Reframe a setback or an apparent negative as useful or interesting' },
    questionIds: ['cl-ref-5-7-s2-q1','cl-ref-5-7-s2-q2','cl-ref-5-7-s2-q3','cl-ref-5-7-s2-q4','cl-ref-5-7-s2-q5'],
    pedagogyTags: ['cognitive-reframing', 'growth-mindset', 'positive-framing'],
  },
  // TODO: sets 2-5 for 5-7; sets 0-5 for 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// CREATE_COMBINATION — Ages 5+
// ─────────────────────────────────────────────────────────────────────────────
export const combinationSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'CREATE_COMBINATION', '6-7', 0),
    moduleId: MODULE_ID, subSkillId: 'CREATE_COMBINATION', ageBand: '6-7',
    difficulty: 'easy', setIndex: 0, theme: { en: 'Mash-Up Lab' },
    cognitiveObjective: { en: 'Combine two unrelated objects into a novel third thing' },
    questionIds: ['cl-com-5-7-s1-q1','cl-com-5-7-s1-q2','cl-com-5-7-s1-q3','cl-com-5-7-s1-q4','cl-com-5-7-s1-q5'],
    pedagogyTags: ['bisociation', 'synthesis', 'novel-objects'],
  },
  {
    id: generateSetId(MODULE_ID, 'CREATE_COMBINATION', '6-7', 1),
    moduleId: MODULE_ID, subSkillId: 'CREATE_COMBINATION', ageBand: '6-7',
    difficulty: 'easy', setIndex: 1, theme: { en: 'Wild Inventions' },
    cognitiveObjective: { en: 'Combine two objects with different functions into a new invention' },
    questionIds: ['cl-com-5-7-s2-q1','cl-com-5-7-s2-q2','cl-com-5-7-s2-q3','cl-com-5-7-s2-q4','cl-com-5-7-s2-q5'],
    pedagogyTags: ['bisociation', 'invention', 'nature-objects'],
  },
  // TODO: sets 2-5 for 5-7; sets 0-5 for 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// CREATE_QUESTIONING — Ages 4+
// ─────────────────────────────────────────────────────────────────────────────
export const questioningSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'CREATE_QUESTIONING', '3-5', 0),
    moduleId: MODULE_ID, subSkillId: 'CREATE_QUESTIONING', ageBand: '3-5',
    difficulty: 'easy', setIndex: 0, theme: { en: 'Wonder Questions' },
    cognitiveObjective: { en: 'Ask many different questions about a single image/object' },
    questionIds: ['cl-qst-3-5-s1-q1','cl-qst-3-5-s1-q2','cl-qst-3-5-s1-q3','cl-qst-3-5-s1-q4','cl-qst-3-5-s1-q5'],
    pedagogyTags: ['inquiry', 'question-generation', 'curiosity'],
  },
  {
    id: generateSetId(MODULE_ID, 'CREATE_QUESTIONING', '3-5', 1),
    moduleId: MODULE_ID, subSkillId: 'CREATE_QUESTIONING', ageBand: '3-5',
    difficulty: 'easy', setIndex: 1, theme: { en: 'Curious Explorer' },
    cognitiveObjective: { en: 'Generate 3 curious questions about a novel object or creature' },
    questionIds: ['cl-qst-3-5-s2-q1','cl-qst-3-5-s2-q2','cl-qst-3-5-s2-q3','cl-qst-3-5-s2-q4','cl-qst-3-5-s2-q5'],
    pedagogyTags: ['inquiry', 'wonder', 'nature-science'],
  },
  // TODO: sets 2-5 for 3-5; sets 0-5 for 5-7, 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// CREATE_NARRATIVE — Ages 4+
// ─────────────────────────────────────────────────────────────────────────────
export const narrativeSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'CREATE_NARRATIVE', '3-5', 0),
    moduleId: MODULE_ID, subSkillId: 'CREATE_NARRATIVE', ageBand: '3-5',
    difficulty: 'easy', setIndex: 0, theme: { en: 'Story Dice' },
    cognitiveObjective: { en: 'Build a 3-part story from random prompts' },
    questionIds: ['cl-nar-3-5-s1-q1','cl-nar-3-5-s1-q2','cl-nar-3-5-s1-q3','cl-nar-3-5-s1-q4','cl-nar-3-5-s1-q5'],
    pedagogyTags: ['storytelling', 'world-building', 'narrative-arc'],
  },
  {
    id: generateSetId(MODULE_ID, 'CREATE_NARRATIVE', '3-5', 1),
    moduleId: MODULE_ID, subSkillId: 'CREATE_NARRATIVE', ageBand: '3-5',
    difficulty: 'easy', setIndex: 1, theme: { en: 'Animal Adventures' },
    cognitiveObjective: { en: 'Build a 3-part animal story with a beginning, problem and resolution' },
    questionIds: ['cl-nar-3-5-s2-q1','cl-nar-3-5-s2-q2','cl-nar-3-5-s2-q3','cl-nar-3-5-s2-q4','cl-nar-3-5-s2-q5'],
    pedagogyTags: ['storytelling', 'animals', 'problem-resolution'],
  },
  // TODO: sets 2-5 for 3-5; sets 0-5 for 5-7, 8-10, 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// CREATE_AESTHETIC — Ages 7+
// ─────────────────────────────────────────────────────────────────────────────
export const aestheticSets: QuestionSetDefinition[] = [
  {
    id: generateSetId(MODULE_ID, 'CREATE_AESTHETIC', '8-10', 0),
    moduleId: MODULE_ID, subSkillId: 'CREATE_AESTHETIC', ageBand: '8-10',
    difficulty: 'medium', setIndex: 0, theme: { en: 'Level Up Your Work' },
    cognitiveObjective: { en: 'Revise own creative work through V1 → V2 → V3 iteration' },
    questionIds: ['cl-aes-8-10-s1-q1','cl-aes-8-10-s1-q2','cl-aes-8-10-s1-q3','cl-aes-8-10-s1-q4','cl-aes-8-10-s1-q5'],
    pedagogyTags: ['iteration', 'self-critique', 'aesthetic-judgement'],
  },
  {
    id: generateSetId(MODULE_ID, 'CREATE_AESTHETIC', '8-10', 1),
    moduleId: MODULE_ID, subSkillId: 'CREATE_AESTHETIC', ageBand: '8-10',
    difficulty: 'medium', setIndex: 1, theme: { en: 'The Upgrade Lab' },
    cognitiveObjective: { en: 'Identify the weakest element of own work and improve it deliberately' },
    questionIds: ['cl-aes-8-10-s2-q1','cl-aes-8-10-s2-q2','cl-aes-8-10-s2-q3','cl-aes-8-10-s2-q4','cl-aes-8-10-s2-q5'],
    pedagogyTags: ['iteration', 'audience-awareness', 'balance'],
  },
  // TODO: sets 2-5 for 8-10; sets 0-5 for 11-13, 14-17
];

// ─────────────────────────────────────────────────────────────────────────────
// Combined export
// ─────────────────────────────────────────────────────────────────────────────

/** All question set definitions for Creative Lab. */
export const QUESTION_SET_DEFINITIONS: readonly QuestionSetDefinition[] = [
  ...divergentSets,
  ...reframingSets,
  ...combinationSets,
  ...questioningSets,
  ...narrativeSets,
  ...aestheticSets,
];

/** Get only complete sets (5 prompts each). */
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
