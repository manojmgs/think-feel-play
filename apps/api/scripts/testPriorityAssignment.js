#!/usr/bin/env ts-node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Simple test harness for questionPriorityService.selectQuestionsForProfileWithModels
 * Runs a few scenarios using mocked models (no DB required).
 */
const questionPriorityService_1 = require("../src/services/questionPriorityService");
const sequelize_1 = require("sequelize");
// Mock data
const customQuestions = [
    { id: 1, creator_type: 'teacher', game_type: 'think-feel', age_group: '5-7', difficulty: 'easy', question_data: { prompt: 'Q1' }, content_hash: 'h1' },
    { id: 2, creator_type: 'admin', game_type: 'think-feel', age_group: '5-7', difficulty: 'easy', question_data: { prompt: 'Q2' }, content_hash: 'h2' },
    { id: 3, creator_type: 'teacher', game_type: 'think-feel', age_group: '5-7', difficulty: 'easy', question_data: { prompt: 'Q3' }, content_hash: 'h3' }
];
const assignments = [
    { id: 10, status: 'active', target_type: 'profile', target_profiles: [101], game_type: 'think-feel', question_ids: ["custom-1", "custom-3"] }
];
const questionHistory = [
    { question_id: 'custom-2' }
];
// Minimal mocked model implementations
const MockCustomQuestionModel = {
    findAll: async (opts) => {
        const where = (opts && opts.where) || {};
        if (where.creator_type && Array.isArray(where.creator_type[sequelize_1.Op.in])) {
            const arr = where.creator_type[sequelize_1.Op.in];
            console.log('Filtering by creator_type:', arr);
        }
        return customQuestions;
    },
};
const MockQuestionHistoryModel = {
    findAll: async (_opts) => questionHistory
};
const MockAssignmentModel = {
    findAll: async (_opts) => {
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
const MockProfileModel = { findByPk: async (id) => ({ id, age_group: '5-7' }) };
async function runTests() {
    console.log('Running priority selection test with assignment-aware behavior...');
    const results = await (0, questionPriorityService_1.selectQuestionsForProfileWithModels)({ profileId: 101, ageGroup: '5-7', mainSkill: 'think-feel', limit: 3 }, {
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
