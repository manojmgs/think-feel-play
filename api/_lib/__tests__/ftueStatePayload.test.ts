import { describe, expect, it } from 'vitest';
import {
  hasFtueDraftPayload,
  mapFtueDraftToRow,
  mapFtueRowToDraft,
} from '../ftueStatePayload';

describe('ftueStatePayload', () => {
  it('maps parent draft payloads to schema-safe ftue_state rows', () => {
    const row = mapFtueDraftToRow('parent', 'auth-user-1', {
      currentStep: 'parent-pin',
      role: 'parent',
      parentEmail: 'parent@example.com',
      parentName: 'Parent User',
      consentSettings: { isParentGuardian: true, learningAnalytics: true },
      consentVersion: 'v1',
      language: 'en',
      parentPinSet: true,
      unsupported: 'ignore-me',
    }, '2026-06-22T00:00:00.000Z');

    expect(row).toEqual({
      auth_user_id: 'auth-user-1',
      role: 'parent',
      updated_at: '2026-06-22T00:00:00.000Z',
      sync_status: 'synced',
      language: 'en',
      parent_email: 'parent@example.com',
      parent_name: 'Parent User',
      parent_pin_set: true,
      parent_consent_version: 'v1',
      avatar_config: {
        draftState: {
          currentStep: 'parent-pin',
          role: 'parent',
          parentEmail: 'parent@example.com',
          parentName: 'Parent User',
          consentSettings: { isParentGuardian: true, learningAnalytics: true },
          consentVersion: 'v1',
          language: 'en',
          parentPinSet: true,
        },
      },
    });
  });

  it('rebuilds a resumable parent draft from a stored ftue_state row', () => {
    const draft = mapFtueRowToDraft('parent', {
      role: 'parent',
      parent_email: 'parent@example.com',
      parent_name: 'Parent User',
      parent_pin_set: true,
      parent_consent_version: 'v1',
      language: 'en',
      avatar_config: {
        draftState: {
          consentSettings: { isParentGuardian: true },
          childDob: '2019-01-01',
          age: 7,
          ageGroup: '5-7',
          avatar: { name: 'Maya', emoji: '🦊' },
        },
      },
    });

    expect(draft).toEqual(expect.objectContaining({
      role: 'parent',
      currentStep: 'parent-setup',
      parentEmail: 'parent@example.com',
      parentName: 'Parent User',
      parentPinSet: true,
      consentVersion: 'v1',
      language: 'en',
      childDob: '2019-01-01',
      age: 7,
      ageGroup: '5-7',
      avatar: { name: 'Maya', emoji: '🦊' },
    }));
  });

  it('treats step-only drafts as valid sync payloads', () => {
    expect(hasFtueDraftPayload({ currentStep: 'consent', role: 'parent' })).toBe(true);
    expect(hasFtueDraftPayload({ unsupported: true })).toBe(false);
  });
});