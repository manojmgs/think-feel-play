/**
 * Question Priority Service
 * - Merge teacher/parent custom questions with system pool
 * - Deduplicate using content_hash
 * - Apply gap rules to avoid repetition
 */

import { CustomQuestion, QuestionHistory, Assignment, Profile } from '../models';
import { Op } from 'sequelize';

interface SelectionOptions {
  profileId: number;
  ageGroup?: string;
  mainSkill?: string;
  limit?: number;
}

// Minimal shapes used by the service to avoid broad `any` usage
export type CustomQ = {
  id: number;
  creator_type: 'teacher' | 'parent' | 'admin';
  game_type: string;
  age_group: string;
  difficulty: string;
  question_data: Record<string, unknown>;
  content_hash?: string | null;
  translations?: Record<string, unknown> | null;
};

export type AssignmentType = {
  id: number;
  status: string;
  target_type: 'profile' | 'age_group' | 'all';
  target_profiles?: number[];
  target_age_group?: string;
  game_type?: string;
  question_ids?: Array<string | number> | null;
};

export type QHistory = { question_id: string };

// Neighbor ageGroup expansion map (if pool low, we'll try these in order)
const AGE_GROUP_NEIGHBORS: Record<string, string[]> = {
  '3-5': ['5-7', '8-10'],
  '5-7': ['3-5', '8-10'],
  '8-10': ['5-7', '11-13'],
  '11-13': ['8-10', '14-17'],
  '14-17': ['11-13']
};

export async function selectQuestionsForProfile(opts: SelectionOptions) {
  // Call internal helper without exposing model typing at call site
  return selectQuestionsForProfileWithModels(opts);
}

// Internal function allowing model injection for easier unit testing/mocking
export async function selectQuestionsForProfileWithModels(
  opts: SelectionOptions,
  models?: any
) {
  const { profileId, ageGroup, mainSkill, limit = 10 } = opts;
  // default models to the real Sequelize models when not provided (keeps call-site simple)
  const {
    CustomQuestionModel = (CustomQuestion as any),
    QuestionHistoryModel = (QuestionHistory as any),
    AssignmentModel = (Assignment as any),
    ProfileModel = (Profile as any)
  } = models || {};

  // fetch profile if ageGroup not provided
  let profileAgeGroup = ageGroup;
  if (!profileAgeGroup) {
    try {
      const p = await ProfileModel.findByPk(profileId);
      profileAgeGroup = p ? p.age_group : undefined;
    } catch (_) {
      // ignore
    }
  }

  // 1) Load recent question IDs
  const recentHistory = await (QuestionHistoryModel as unknown as { findAll: (opts?: unknown) => Promise<QHistory[]> }).findAll({
     where: { profile_id: profileId },
     order: [['played_at', 'DESC']],
     limit: 500,
     attributes: ['question_id']
   });
  const recentQuestionIds = new Set<string>(recentHistory.map((h) => h.question_id));

  // 2) Find active assignments targeting this profile (profile-specific, age_group match, or all)
  const activeAssignments = await (AssignmentModel as unknown as { findAll: (opts?: unknown) => Promise<AssignmentType[]> }).findAll({
     where: {
       status: 'active',
       [Op.or]: [
         { target_type: 'all' },
         { target_type: 'age_group', target_age_group: profileAgeGroup },
         // target_type profile where target_profiles JSON contains profileId
         { target_type: 'profile' }
       ]
     }
   });

  // Filter profile-targeted assignments (target_profiles includes profileId)
  const matchingAssignments = activeAssignments.filter((a) => {
    if (a.target_type === 'all') return true;
    if (a.target_type === 'age_group') return a.target_age_group === profileAgeGroup;
    if (a.target_type === 'profile' && Array.isArray(a.target_profiles)) return a.target_profiles.includes(profileId);
    return false;
  }).filter((a) => (!mainSkill || a.game_type === mainSkill));

  // Collect assigned question ids (if assignment.question_ids present)
  const assignedQuestionIds: number[] = [];
  for (const a of matchingAssignments) {
    if (Array.isArray(a.question_ids) && a.question_ids.length > 0) {
      for (const qidRaw of a.question_ids) {
        const qidStr = String(qidRaw);
        if (qidStr.startsWith('custom-')) {
          const parsed = parseInt(qidStr.split('-')[1], 10);
          if (!Number.isNaN(parsed)) assignedQuestionIds.push(parsed);
        } else {
          const parsed = Number(qidStr);
          if (!Number.isNaN(parsed)) assignedQuestionIds.push(parsed);
        }
      }
    }
  }

  // 3) Priority: assigned custom questions (creator_type teacher/parent) that match assignedQuestionIds
  const assignedQuestions: CustomQ[] = [];
  if (assignedQuestionIds.length > 0) {
    const found = (await (CustomQuestionModel as unknown as { findAll: (opts?: unknown) => Promise<CustomQ[]> }).findAll({ where: { id: assignedQuestionIds, status: 'active' } })) as CustomQ[];
    for (const q of found) {
      if (assignedQuestions.length >= limit) break;
      if (recentQuestionIds.has(`custom-${q.id}`)) continue;
      assignedQuestions.push(q);
    }
  }

  // 4) Next, include teacher/parent-created custom questions for this ageGroup/mainSkill (excluding already included)
  const customWhere: Record<string, unknown> = { status: 'active', creator_type: { [Op.in]: ['teacher', 'parent'] } };
  if (profileAgeGroup) customWhere['age_group'] = profileAgeGroup;
  if (mainSkill) customWhere['game_type'] = mainSkill;

  const customPool = (await (CustomQuestionModel as unknown as { findAll: (opts?: unknown) => Promise<CustomQ[]> }).findAll({ where: customWhere, order: [['created_at', 'DESC']], limit: 500 })) as CustomQ[];
  const customPoolFiltered = customPool.filter((q) => !recentQuestionIds.has(`custom-${q.id}`) && !assignedQuestions.some(aq => aq.id === q.id));

  let selected: CustomQ[] = [...assignedQuestions, ...customPoolFiltered];

  // 5) Fill from system pool (admin-created) if needed, with neighbor expansion
  const addSystemPool = async (ageBand?: string) => {
    const pool = (await (CustomQuestionModel as unknown as { findAll: (opts?: unknown) => Promise<CustomQ[]> }).findAll({ where: { creator_type: 'admin', status: 'active', ...(ageBand ? { age_group: ageBand } : {}) }, order: [['created_at', 'DESC']], limit: 500 })) as CustomQ[];
    for (const q of pool) {
      if (selected.length >= limit) break;
      if (recentQuestionIds.has(`custom-${q.id}`)) continue;
      if (selected.some((s) => s.content_hash && q.content_hash && s.content_hash === q.content_hash)) continue;
      selected.push(q);
    }
  };

  if (selected.length < limit) await addSystemPool(profileAgeGroup);
  if (selected.length < limit && profileAgeGroup && AGE_GROUP_NEIGHBORS[profileAgeGroup]) {
    for (const neighbor of AGE_GROUP_NEIGHBORS[profileAgeGroup]) {
      if (selected.length >= limit) break;
      await addSystemPool(neighbor);
    }
  }

  selected = selected.slice(0, limit);

  return selected.map((q) => ({
    id: q.id,
    creator_type: q.creator_type,
    game_type: q.game_type,
    age_group: q.age_group,
    difficulty: q.difficulty,
    question_data: q.question_data,
    translations: q.translations || {},
    content_hash: q.content_hash || null
  }));
}

export default { selectQuestionsForProfile };
