#!/usr/bin/env ts-node
/**
 * Simple test harness for questionPriorityService.selectQuestionsForProfileWithModels
 * Runs a few scenarios using mocked models (no DB required).
 */
import { selectQuestionsForProfileWithModels, CustomQ, AssignmentType, QHistory } from '../src/services/questionPriorityService';
import { Op } from 'sequelize';

// Mock data
const customQuestions: CustomQ[] = [
  { id: 1, creator_type: 'teacher', game_type: 'think-feel', age_group: '5-7', difficulty: 'easy', question_data: { prompt: 'Q1' }, content_hash: 'h1' },
  { id: 2, creator_type: 'admin', game_type: 'think-feel', age_group: '5-7', difficulty: 'easy', question_data: { prompt: 'Q2' }, content_hash: 'h2' },
  { id: 3, creator_type: 'teacher', game_type: 'think-feel', age_group: '5-7', difficulty: 'easy', question_data: { prompt: 'Q3' }, content_hash: 'h3' }
];

const assignments: AssignmentType[] = [
  { id: 10, status: 'active', target_type: 'profile', target_profiles: [101], game_type: 'think-feel', question_ids: ["custom-1", "custom-3"] }
];

const questionHistory: QHistory[] = [
  { question_id: 'custom-2' }
];

// Minimal mocked model implementations
const MockCustomQuestionModel = {
  findAll: async (opts: { where?: { creator_type?: { [key: string]: string[] } } }) => {
    const where = (opts && opts.where) || {};
    if (where.creator_type && Array.isArray(where.creator_type[Op.in as unknown as string])) {
      const arr = where.creator_type[Op.in as unknown as string] as string[];
      console.log('Filtering by creator_type:', arr);
    }
    return customQuestions;
  },
};

const MockQuestionHistoryModel = {
  findAll: async (_opts: unknown) => questionHistory
};

const MockAssignmentModel = {
  findAll: async (_opts: unknown) => {
    return assignments.map(assignment => {
      if (!assignment.question_ids || assignment.question_ids.length === 0) {
        // Pull teacher's questions if question_ids are missing
        const teacherQuestions = customQuestions.filter(q => q.creator_type === 'teacher');
        assignment.question_ids = teacherQuestions.map(q => `custom-${q.id}`);
      }
      return assignment;
    });
  }
};

const MockProfileModel = { findByPk: async (id: number) => ({ id, age_group: '5-7' }) };

async function runTests() {
  console.log('Running priority selection test with assignment-aware behavior...');

  const results = await selectQuestionsForProfileWithModels({ profileId: 101, ageGroup: '5-7', mainSkill: 'think-feel', limit: 3 }, {
    CustomQuestionModel: MockCustomQuestionModel,
    QuestionHistoryModel: MockQuestionHistoryModel,
    AssignmentModel: MockAssignmentModel,
    ProfileModel: MockProfileModel
  });

  console.log('Selected questions:', results.map((r) => ({
    id: r.id,
    creator_type: r.creator_type,
    prompt: r.question_data.prompt, // Assuming question_data has a known structure
  })));
}

runTests().catch(err => { console.error(err); process.exit(1); });
