/**
 * Think-Feel (EQ Module) — Question Set Definitions
 *
 * 10 canonical EQ sub-skills × 5 age bands × 6 sets = 300 set definitions.
 * Each set groups 5 dimensioned questions (EQQuestionDimensions).
 *
 * Set 6 (index 5) is the "Bloom Climax Set" — all 5 questions climb to the
 * maximum eligible Bloom level for that band, acting as a readiness probe
 * for band promotion. See doc/BLOOM_TAXONOMY_LAYER.md §4.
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

const ALL_BANDS: AgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];
/**
 * Set indices 0–5 (6 sets per sub-skill per band).
 * Index 5 = "Bloom Climax Set" (readiness probe for band promotion).
 * TODO: ensure eqDimensionedQuestions.getEQQuestions() handles setIndex=5
 */
const ALL_SET_INDICES = [0, 1, 2, 3, 4, 5] as const;

const DIFFICULTY_BY_BAND: Record<AgeBand, 'easy' | 'medium' | 'hard' | 'expert'> = {
  '3-5': 'easy',
  '6-7': 'easy',
  '8-10': 'medium',
  '11-13': 'hard',
  '14-18': 'expert',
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

/** Generate all set definitions — 10 sub-skills × 5 age bands × 6 sets = 300 sets. */
function generateAllSetDefinitions(): QuestionSetDefinition[] {
  const sets: QuestionSetDefinition[] = [];

  for (const subSkill of EQ_SUB_SKILLS) {
    for (const band of ALL_BANDS) {
      for (const setIndex of ALL_SET_INDICES) {
        const qs = getEQQuestions(subSkill, band, setIndex);
        const label = SUBSKILL_LABELS[subSkill] ?? subSkill;

        sets.push({
          id: generateSetId(MODULE_ID, subSkill, band, setIndex),
          moduleId: MODULE_ID,
          subSkillId: subSkill,
          ageBand: band,
          difficulty: DIFFICULTY_BY_BAND[band],
          setIndex,
          theme: { en: `${label} — ${band} Band (Set ${setIndex + 1})${setIndex === 5 ? ' 🎯 Climax' : ''}` },
          cognitiveObjective: setIndex === 5
            ? { en: `Bloom Climax: highest eligible Bloom level for ${band} — readiness probe for promotion` }
            : { en: `Develop ${label.toLowerCase()} skills appropriate for ages ${band}` },
          questionIds: qs.map(q => q.id),
          pedagogyTags: [label.toLowerCase().replace(/ /g, '-'), `age-${band}`, 'eq-dimension', `set-${setIndex}`],
        });
      }
    }
  }

  return sets;
}

/**
 * All question set definitions for Think-Feel/EQ module.
 * 300 sets total (10 sub-skills × 5 age bands × 6 sets each).
 * Set 6 (index 5) is the Bloom Climax Set per band.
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
 * Get the Bloom Climax Set for a given sub-skill and band (setIndex = 5).
 * Used by BandPromotionStrategy to probe readiness for the next band.
 */
export function getClimaxSet(subSkillId: string, band: AgeBand): QuestionSetDefinition | undefined {
  return QUESTION_SET_DEFINITIONS.find(
    s => s.subSkillId === subSkillId && s.ageBand === band && s.setIndex === 5,
  );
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
