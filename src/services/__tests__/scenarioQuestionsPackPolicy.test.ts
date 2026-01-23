// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import ScenarioQuestionsPackPolicy from '../scenarioQuestionsPackPolicy';

describe('ScenarioQuestionsPackPolicy', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults to logic-detectives enabled', () => {
    expect(ScenarioQuestionsPackPolicy.isPackEnabled('logic-detectives')).toBe(true);
  });

  it('can disable a pack and persists it', () => {
    ScenarioQuestionsPackPolicy.setPackEnabled('logic-detectives', false, { type: 'teacher', id: 't1' });
    expect(ScenarioQuestionsPackPolicy.isPackEnabled('logic-detectives')).toBe(false);

    // new read from storage
    const p = ScenarioQuestionsPackPolicy.getPolicy();
    expect(p.enabledPackIds.includes('logic-detectives')).toBe(false);
  });

  it('resetToDefault restores default enabled packs', () => {
    ScenarioQuestionsPackPolicy.setPackEnabled('logic-detectives', false, { type: 'parent', id: 'p1' });
    expect(ScenarioQuestionsPackPolicy.isPackEnabled('logic-detectives')).toBe(false);

    ScenarioQuestionsPackPolicy.resetToDefault();
    expect(ScenarioQuestionsPackPolicy.isPackEnabled('logic-detectives')).toBe(true);
  });
});
