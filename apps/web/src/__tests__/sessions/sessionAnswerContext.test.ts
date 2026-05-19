/**
 * Session Answer Context Tagging Tests — Sprint M1
 * Verifies that every answer written has the correct context/source/class_id tags.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { writeAnswer, readLocalAnswers, clearLocalAnswers } from '@/services/sessionAnswerService';

// Use a stable session ID for tests
const TEST_SESSION_ID = 'test-session-context-001';
const TEST_CHILD_ID = 'test-child-001';

function basePayload() {
  return {
    childProfileId: TEST_CHILD_ID,
    sessionId: TEST_SESSION_ID,
    questionId: 'q_empathy_001',
    skill: 'EQ_EMPATHY',
    subSkill: 'EQ_EMOTION_AWARENESS',
    competencyId: 'EQ_EMPATHY.EMOTION_RECOGNITION',
    bloomLevel: 'REMEMBER',
    emotionalProximity: 'stranger' as const,
    perspective: 'observer' as const,
    regulationRequired: null,
    choiceId: 'choice_b',
    helpfulnessScore: 4,
    timeSpentMs: 3200,
    reflectionGateFired: false,
    reflectionExit: null,
    ageBandAtTime: '5-7',
  };
}

describe('session_answers context tagging', () => {
  beforeEach(() => {
    clearLocalAnswers(TEST_SESSION_ID);
  });

  it('free play session tags answers correctly', () => {
    writeAnswer({
      ...basePayload(),
      context: 'free_play',
      source: 'platform',
      classId: null,
    });

    const answers = readLocalAnswers(TEST_SESSION_ID);
    expect(answers).toHaveLength(1);
    expect(answers[0].context).toBe('free_play');
    expect(answers[0].source).toBe('platform');
    expect(answers[0].class_id).toBeNull();
  });

  it('class session tags answers with classId', () => {
    const classId = 'class-abc-123';
    writeAnswer({
      ...basePayload(),
      context: 'class',
      source: 'platform',
      classId,
    });

    const answers = readLocalAnswers(TEST_SESSION_ID);
    expect(answers[0].context).toBe('class');
    expect(answers[0].class_id).toBe(classId);
  });

  it('assigned homework tags with correct context and source', () => {
    writeAnswer({
      ...basePayload(),
      context: 'assigned_homework',
      source: 'teacher_assigned',
      classId: 'class-xyz-456',
    });

    const answers = readLocalAnswers(TEST_SESSION_ID);
    expect(answers[0].context).toBe('assigned_homework');
    expect(answers[0].source).toBe('teacher_assigned');
  });

  it('teacher_custom question tags source correctly', () => {
    writeAnswer({
      ...basePayload(),
      context: 'class',
      source: 'teacher_custom',
      classId: 'class-xyz-789',
    });

    const answers = readLocalAnswers(TEST_SESSION_ID);
    expect(answers[0].source).toBe('teacher_custom');
  });

  it('rejects answers with helpfulness_score out of range', () => {
    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    writeAnswer({ ...basePayload(), context: 'free_play', source: 'platform', classId: null, helpfulnessScore: 0 });
    const answers = readLocalAnswers(TEST_SESSION_ID);
    expect(answers).toHaveLength(0);
    consoleSpy.mockRestore();
  });

  it('multiple answers accumulate in localStorage', () => {
    for (let i = 0; i < 3; i++) {
      writeAnswer({
        ...basePayload(),
        questionId: `q_${i}`,
        context: 'free_play',
        source: 'platform',
        classId: null,
      });
    }
    const answers = readLocalAnswers(TEST_SESSION_ID);
    expect(answers).toHaveLength(3);
  });
});

