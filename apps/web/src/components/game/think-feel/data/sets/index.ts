/**
 * Think-Feel (EQ Module) — Question Set Definitions
 *
 * 10 canonical EQ sub-skills × 5 age bands = 50 set definitions.
 * Each set groups 5 dimensioned questions (EQQuestionDimensions).
 *
 * CANONICAL sub-skill IDs only — no legacy IDs.
 * All sub-skills start at minAge = 3.
 *
 * @see doc/modules/THINK_FEEL_MODULE.md §9
 * @see MODULE_BIBLE §Content Coverage Golden Rule
 * @module think-feel/data
 */
import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';
import { generateSetId } from '@pequemente/pedagogy/question-set/types';
import type { AgeBand } from '../../types/dimensions';
import { EQ_SUB_SKILLS } from '../../types/dimensions';
import { getEQQuestions } from '../eqDimensionedQuestions';

const MODULE_ID = 'think-feel';

/** All 10 canonical EQ sub-skills start at age 3. */
export const EQ_SUBSKILL_MIN_AGE: Record<string, number> = Object.fromEntries(
  EQ_SUB_SKILLS.map(id => [id, 3]),
);

const ALL_BANDS: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];

const DIFFICULTY_BY_BAND: Record<AgeBand, 'easy' | 'medium' | 'hard' | 'expert'> = {
  '3-5': 'easy',
  '5-7': 'easy',
  '8-10': 'medium',
  '11-13': 'hard',
  '14-17': 'expert',
};

/** Readable sub-skill label for themes. */
const SUBSKILL_LABELS: Record<string, string> = {
  EQ_EMOTION_AWARENESS: 'Emotion Awareness',
  EQ_SELF_AWARENESS: 'Self Awareness',
  EQ_EMOTION_UNDERSTANDING: 'Emotion Understanding',
  EQ_SELF_REGULATION: 'Self Regulation',
  EQ_EMPATHY: 'Empathy',
  EQ_SOCIAL_SKILLS: 'Social Skills',
  EQ_CONFLICT_RESOLUTION: 'Conflict Resolution',
  EQ_RELATIONSHIPS: 'Relationships',
  EQ_ETHICS: 'Ethics',
  EQ_RESILIENCE: 'Resilience',
};

/** Generate all set definitions — 10 sub-skills × 5 age bands = 50 sets. */
function generateAllSetDefinitions(): QuestionSetDefinition[] {
  const sets: QuestionSetDefinition[] = [];

  for (const subSkill of EQ_SUB_SKILLS) {
    for (const band of ALL_BANDS) {
      const qs = getEQQuestions(subSkill, band);
      const label = SUBSKILL_LABELS[subSkill] ?? subSkill;

      sets.push({
        id: generateSetId(MODULE_ID, subSkill, band, 0),
        moduleId: MODULE_ID,
        subSkillId: subSkill,
        ageBand: band,
        difficulty: DIFFICULTY_BY_BAND[band],
        setIndex: 0,
        theme: `${label} — ${band} Band`,
        cognitiveObjective: `Develop ${label.toLowerCase()} skills appropriate for ages ${band}`,
        questionIds: qs.map(q => q.id),
        pedagogyTags: [label.toLowerCase().replace(/ /g, '-'), `age-${band}`, 'eq-dimension'],
      });
    }
  }

  return sets;
}

/**
 * All question set definitions for Think-Feel/EQ module.
 * 50 sets total (10 sub-skills × 5 age bands × 1 set each).
 *
 * @compliance MODULE_BIBLE — every module MUST export QUESTION_SET_DEFINITIONS
 */
export const QUESTION_SET_DEFINITIONS: readonly QuestionSetDefinition[] = generateAllSetDefinitions();

/**
 * Get all complete sets (with exactly 5 questions).
 */
export function getCompleteSets(): QuestionSetDefinition[] {
  const REQUIRED_QUESTIONS = 5;
  return QUESTION_SET_DEFINITIONS.filter(s => s.questionIds.length >= REQUIRED_QUESTIONS);
}

/**
 * Coverage audit: count how many complete sets exist per sub-skill per age band.
 */
export function getSetCoverageAudit(): Record<string, Record<string, number>> {
  const audit: Record<string, Record<string, number>> = {};
  for (const set of QUESTION_SET_DEFINITIONS) {
    if (!audit[set.subSkillId]) audit[set.subSkillId] = {};
    audit[set.subSkillId][set.ageBand] = (audit[set.subSkillId][set.ageBand] || 0) + 1;
  }
  return audit;
}
