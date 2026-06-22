import { describe, expect, it } from 'vitest';
import { INITIAL_REFLECTION_CONTEXT, reduceReflectionGate } from '../engine/reflectionGate';

describe('hora-espanola reflectionGate', () => {
  it('follows the required state machine path', () => {
    let state = reduceReflectionGate(INITIAL_REFLECTION_CONTEXT, {
      type: 'INCORRECT_ANSWER',
      errorSubType: 'minute_off_by_5',
      skillTag: 'analog-read',
    });

    expect(state.state).toBe('notice');

    state = reduceReflectionGate(state, { type: 'OBSERVATION_SELECTED' });
    expect(state.state).toBe('explain');

    state = reduceReflectionGate(state, { type: 'EXPLANATION_ACKNOWLEDGED' });
    expect(state.state).toBe('fix_attempt');

    state = reduceReflectionGate(state, { type: 'RETRY_CORRECT' });
    expect(state.state).toBe('transfer');

    state = reduceReflectionGate(state, { type: 'TRANSFER_COMPLETE' });
    expect(state.state).toBe('complete');
  });

  it('forces guided transfer after 3 retry failures', () => {
    let state = reduceReflectionGate(INITIAL_REFLECTION_CONTEXT, {
      type: 'INCORRECT_ANSWER',
      errorSubType: 'hour_lagging',
      skillTag: 'analog-read',
    });
    state = reduceReflectionGate(state, { type: 'OBSERVATION_SELECTED' });
    state = reduceReflectionGate(state, { type: 'EXPLANATION_ACKNOWLEDGED' });

    state = reduceReflectionGate(state, { type: 'RETRY_INCORRECT' });
    state = reduceReflectionGate(state, { type: 'RETRY_INCORRECT' });
    state = reduceReflectionGate(state, { type: 'RETRY_INCORRECT' });

    expect(state.state).toBe('transfer');
    expect(state.guidedSolutionShown).toBe(true);
    expect(state.retryCount).toBe(3);
  });
});

