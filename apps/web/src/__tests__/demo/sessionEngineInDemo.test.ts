import { describe, expect, it, beforeEach } from 'vitest';
import { createDemoKidSessionEngine, getDemoSessionQuestions } from '@/services/demo/demoSessionEngine';

describe('Demo kid SessionEngine wiring', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('serves the stranger question first with the lowest eligible bloom level', async () => {
    const engine = createDemoKidSessionEngine('demo-profile-1', '6-7');
    expect(getDemoSessionQuestions('6-7')).toHaveLength(2);

    await engine.startSession({
      moduleId: 'demo-kid',
      profileId: 'demo-profile-1',
      age: 6,
      ageGroup: '6-7',
      language: 'en',
      maxQuestions: 2,
    });

    const firstQuestion = await engine.nextQuestion();
    expect(firstQuestion).not.toBeNull();
    expect(firstQuestion?.content.metadata).toMatchObject({
      purpose: 'eq-stranger',
      emotionalProximity: 'stranger',
      bloomLevel: 'UNDERSTAND',
    });

    await engine.submitAnswer({
      questionId: firstQuestion?.questionId ?? '',
      choiceId: firstQuestion?.content.choices[0]?.id ?? '',
      responseTimeMs: 900,
      hintsUsed: 0,
      optionsExamined: firstQuestion?.content.choices.length ?? 0,
      interactionEvents: [],
      answerChanges: 0,
    });

    const secondQuestion = await engine.nextQuestion();
    expect(secondQuestion).not.toBeNull();
    expect(secondQuestion?.content.metadata).toMatchObject({
      purpose: 'reflection',
    });
  });
});

