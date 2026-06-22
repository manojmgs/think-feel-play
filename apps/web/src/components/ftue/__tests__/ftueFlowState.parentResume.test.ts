import { describe, expect, it } from 'vitest';
import { mapCloudToLocalState } from '../ftueFlow.state';
import type { FTUEStep } from '../ftueFlow.types';

/**
 * Regression: a returning, signed-in parent whose cloud draft was stranded on a
 * pre-account step (splash/language) must resume at the first incomplete
 * onboarding step (consent -> parent-pin -> create-profile) rather than the
 * language/splash screen.
 */
describe('mapCloudToLocalState parent resume reconciliation', () => {
  const parentDraft = (currentStep: FTUEStep, extra: Record<string, unknown> = {}) => ({
    currentStep,
    role: 'parent',
    language: 'en',
    ...extra,
  });

  it('resumes a parent stranded on language at the consent step when nothing is done', () => {
    const result = mapCloudToLocalState(parentDraft('language'));
    expect(result.currentStep).toBe('consent');
  });

  it('resumes a parent stranded on splash at the consent step', () => {
    const result = mapCloudToLocalState(parentDraft('splash'));
    expect(result.currentStep).toBe('consent');
  });

  it('resumes at parent-pin once consent is captured but PIN is not set', () => {
    const result = mapCloudToLocalState(
      parentDraft('language', { consentSettings: { isParentGuardian: true } }),
    );
    expect(result.currentStep).toBe('parent-pin');
  });

  it('resumes at create-profile once consent and PIN are done', () => {
    const result = mapCloudToLocalState(
      parentDraft('language', {
        consentSettings: { isParentGuardian: true },
        parentPinSet: true,
      }),
    );
    expect(result.currentStep).toBe('create-profile');
  });

  it('does not move a parent already mid-flow on a post-account step', () => {
    const result = mapCloudToLocalState(parentDraft('consent'));
    expect(result.currentStep).toBe('consent');
  });

  it('leaves non-parent drafts on language untouched', () => {
    const result = mapCloudToLocalState({ currentStep: 'language', role: null, language: 'en' });
    expect(result.currentStep).toBe('language');
  });
});
