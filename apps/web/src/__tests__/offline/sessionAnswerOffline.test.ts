import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as syncQueueModule from '../../services/syncQueue';
import { submitAnswer } from '../../services/sessionAnswerService';
import { bootstrap } from '../../bootstrap';

const mockAnswer = {
  childProfileId: 'child-1',
  sessionId: 'session-1',
  questionId: 'question-1',
  skill: 'logic',
  subSkill: 'logic_patterns',
  competencyId: 'COMP-1',
  bloomLevel: 'UNDERSTAND',
  emotionalProximity: 'self' as const,
  perspective: 'actor' as const,
  regulationRequired: null,
  choiceId: 'choice-1',
  helpfulnessScore: 3,
  timeSpentMs: 1200,
  reflectionGateFired: false,
  reflectionExit: null,
  context: 'free_play' as const,
  source: 'platform' as const,
  classId: null,
  ageBandAtTime: '5-7',
};

describe('session answer — offline-first', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  });

  it('writes to localStorage immediately when offline', async () => {
    const storedAnswer = await submitAnswer(mockAnswer);
    expect(storedAnswer).not.toBeNull();
    const stored = localStorage.getItem(`pending_answer_${storedAnswer!.id}`);
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored!).question_id).toBe(mockAnswer.questionId);
  });

  it('enqueues answer in SyncQueue when offline', async () => {
    const enqueueSpy = vi.spyOn(syncQueueModule, 'enqueue');
    await submitAnswer(mockAnswer);
    expect(enqueueSpy).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'SESSION_ANSWER', priority: 'critical' }),
    );
  });

  it('does not block UI rendering while offline', async () => {
    const start = performance.now();
    await submitAnswer(mockAnswer);
    expect(performance.now() - start).toBeLessThan(50);
  });

  it('flushes SyncQueue when back online', async () => {
    bootstrap();
    await submitAnswer(mockAnswer);
    const flushSpy = vi.spyOn(syncQueueModule.syncQueue, 'attemptFlush');
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    window.dispatchEvent(new Event('online'));
    expect(flushSpy).toHaveBeenCalled();
  });

  it('session_answer has correct context and source fields', async () => {
    await submitAnswer({ ...mockAnswer, context: 'free_play', source: 'platform', classId: null });
    const queued = syncQueueModule.peek();
    expect(queued?.payload.context).toBe('free_play');
    expect(queued?.payload.class_id).toBeNull();
  });
});

