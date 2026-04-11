/**
 * LegacyQuestionAdapter — Unit Tests
 *
 * Verifies all 3 legacy formats convert correctly to QuestionDefinition.
 */

import { describe, it, expect } from 'vitest';
import {
  convertBasicQuestion,
  convertConsequenceQuestion,
  convertScenarioQuestion,
} from '../content/LegacyQuestionAdapter';
import { validateQuestion } from '@pequemente/content';

describe('LegacyQuestionAdapter', () => {
  describe('convertBasicQuestion (isCorrect → qualityRank)', () => {
    it('converts a basic Question to QuestionDefinition', () => {
      const legacy = {
        id: 'test-basic-1',
        story: 'Tommy lost his teddy bear.',
        question: 'How does Tommy feel?',
        options: [
          { text: 'Sad', emoji: '😢', isCorrect: true, feedback: 'Great job!' },
          { text: 'Happy', emoji: '😊', isCorrect: false, feedback: 'Think again.', wrongReason: 'Losing things makes us sad.' },
          { text: 'Sleepy', emoji: '😴', isCorrect: false, feedback: 'Not quite.' },
        ],
        skill: 'emotion' as const,
        difficulty: 'easy' as const,
        ageGroup: '5-7',
      };

      const result = convertBasicQuestion(legacy);

      expect(result.id).toBe('test-basic-1');
      expect(result.pillar).toBe('EQ');
      expect(result.subSkillId).toBe('eq.emotion-awareness');
      expect(result.ageBand).toBe('5-7');
      expect(result.difficulty).toBe('easy');
      expect(result.questionType).toBe('consequence');
      expect(result.scenario.title).toBe('How does Tommy feel?');
      expect(result.scenario.description).toBe('Tommy lost his teddy bear.');

      // qualityRank: correct option gets 0
      const bestChoice = result.choices.find((c) => c.qualityRank === 0);
      expect(bestChoice).toBeDefined();
      expect(bestChoice!.action).toContain('Sad');
    });

    it('passes Zod validation', () => {
      const legacy = {
        id: 'valid-basic-1',
        story: 'A friend is crying.',
        question: 'What should you do?',
        options: [
          { text: 'Comfort them', emoji: '🤗', isCorrect: true, feedback: 'Kind!' },
          { text: 'Ignore', emoji: '😶', isCorrect: false, feedback: 'Think more.' },
        ],
        skill: 'empathy' as const,
        difficulty: 'easy' as const,
      };

      const converted = convertBasicQuestion(legacy);
      const validation = validateQuestion(converted);
      expect(validation.success).toBe(true);
    });
  });

  describe('convertConsequenceQuestion (helpfulness → qualityRank)', () => {
    it('maps helpfulness 5 → qualityRank 0', () => {
      const legacy = {
        id: 'conseq-1',
        scenario: { setup: 'Max and Leo conflict', character: 'Max', emotion: 'surprised' as const },
        challenge: 'What does Max do?',
        choices: [
          { id: 'a', action: 'Talk it out', helpfulness: 5 as const, consequence: { immediate: 'They resolve it.', characterReaction: 'calm' as const, situationChange: 'improves' as const }, thinkingPattern: 'Communication', emoji: '🗣️' },
          { id: 'b', action: 'Grab toy back', helpfulness: 2 as const, consequence: { immediate: 'Both upset.', characterReaction: 'frustrated' as const, situationChange: 'worsens' as const }, thinkingPattern: 'Reactive', emoji: '👋' },
        ],
        skill: 'empathy' as const,
        ageGroup: '5-7' as const,
        difficulty: 'easy' as const,
        tags: ['conflict'],
      };

      const result = convertConsequenceQuestion(legacy);

      expect(result.choices[0].qualityRank).toBe(0); // helpfulness 5 → rank 0
      expect(result.choices[1].qualityRank).toBe(3); // helpfulness 2 → rank 3
      expect(result.pillar).toBe('EQ');
      expect(result.tags).toContain('conflict');
    });
  });

  describe('convertScenarioQuestion (outcome → qualityRank)', () => {
    it('maps optimal → 0, suboptimal → 1, risky → 2', () => {
      const legacy = {
        id: 'scenario-1',
        ageBand: '8-12' as const,
        difficulty: 'easy' as const,
        domain: {
          primary: 'critical-thinking' as const,
          skills: { cognitive: ['cause-effect'], emotional: [], logical: [], mathematical: [], scientific: [], linguistic: [] },
        },
        tokenConfig: { earnPotential: { thoughtfulPlanning: 0 as const, efficientSolution: 0 as const, novelStrategy: 0 as const }, domainMultiplier: 1 },
        scenario: { text: 'You see three boxes.', visualAssets: { background: 'bg', characters: { main: 'char' }, objects: [] } },
        challenge: 'Which box fits the bear?',
        choices: [
          { id: 'large', action: 'Try the large box', emoji: '📦', outcome: 'optimal' as const, attemptResult: { step1: { text: 'It fits!', visual: 'v', sound: 's' }, step2: { text: 'Done', visual: 'v' }, step3: { text: 'Nice work!', visual: 'v' } } },
          { id: 'small', action: 'Try the small box', emoji: '📦', outcome: 'suboptimal' as const, attemptResult: { step1: { text: 'Too small!', visual: 'v' }, step2: { text: 'Hmm', visual: 'v' }, step3: { text: 'Try again.', visual: 'v' } } },
        ],
      };

      const result = convertScenarioQuestion(legacy);

      const optimal = result.choices.find((c) => c.id === 'large');
      const suboptimal = result.choices.find((c) => c.id === 'small');
      expect(optimal!.qualityRank).toBe(0);
      expect(suboptimal!.qualityRank).toBe(1);
      expect(result.questionType).toBe('scenario');
      expect(result.ageBand).toBe('8-10'); // '8-12' maps to '8-10'
    });
  });
});

