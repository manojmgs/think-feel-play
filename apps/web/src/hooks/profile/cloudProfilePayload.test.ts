import { describe, expect, it } from 'vitest';
import { toCloudProfilePayload } from './cloudProfilePayload';

describe('toCloudProfilePayload', () => {
  it('rejects placeholder child names', () => {
    expect(toCloudProfilePayload({ name: 'Child', avatar: '🦊', age: 6 })).toBeNull();
  });

  it('rejects profiles without an explicit avatar', () => {
    expect(toCloudProfilePayload({ name: 'Ava', age: 6 })).toBeNull();
  });

  it('rejects profiles without age or DOB', () => {
    expect(toCloudProfilePayload({ name: 'Ava', avatar: '🦊' })).toBeNull();
  });

  it('derives age from DOB when age is absent', () => {
    const payload = toCloudProfilePayload({
      name: 'Ava',
      avatar: '🦊',
      dob: '2020-01-01',
    });

    expect(payload).toMatchObject({ name: 'Ava', avatar: '🦊', dob: '2020-01-01' });
    expect(typeof payload?.age).toBe('number');
    expect(payload?.age).toBeGreaterThan(0);
  });

  it('preserves the validated creation source for retry payloads', () => {
    expect(toCloudProfilePayload({ name: 'Ava', avatar: '🦊', age: 6, source: 'ftue' })).toMatchObject({
      name: 'Ava',
      source: 'ftue',
    });
  });
});