import { describe, expect, it } from 'vitest';
import { fromCloudPayload, toCloudPayload } from '../ftueFlow.adapter';
import { initialFTUEState } from '../ftueFlow.types';

describe('ftueFlow adapter', () => {
  it('maps missing cloud fields to canonical local defaults', () => {
    const state = fromCloudPayload({ currentStep: 'language', role: null });

    expect(state).toEqual({
      ...initialFTUEState,
      currentStep: 'language',
    });
  });

  it('round-trips the canonical cloud/local fields without dropping state', () => {
    const state = {
      ...initialFTUEState,
      currentStep: 'create-profile' as const,
      role: 'parent' as const,
      isDemoFlow: false,
      parentEmail: 'parent@example.com',
      parentName: 'Parent Example',
      consentSettings: { isParentGuardian: true },
      consentVersion: '2026-06',
      consentLocale: 'en',
      language: 'en',
      age: 7,
      childDob: '2019-04-10',
      avatar: { name: 'Maya', emoji: 'lion', color: 'teal' },
      parentSettings: { childName: 'Maya' },
      parentPinSet: true,
    };

    const payload = toCloudPayload(state);

    expect(fromCloudPayload(payload)).toEqual(state);
  });
});
