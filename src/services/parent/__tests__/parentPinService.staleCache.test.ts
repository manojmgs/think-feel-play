import { describe, it, expect, beforeEach } from 'vitest';

import { clearLocalPinIfServerNewer, setParentPin, verifyParentPin } from '../parentPinService';

describe('parentPinService stale-cache invalidation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('clears local PIN when server pinSetAt is newer than local updatedAtIso', () => {
    // Arrange: local PIN set at T1
    setParentPin('1234');

    // Use a clearly newer server timestamp
    const result = clearLocalPinIfServerNewer({ serverPinSetAtIso: '2099-01-01T00:00:00.000Z' });

    expect(result).toEqual({ cleared: true, reason: 'server_newer' });
    expect(verifyParentPin('1234')).toBe(false);
  });

  it('does not clear local PIN when server pinSetAt is older', () => {
    setParentPin('1234');

    const result = clearLocalPinIfServerNewer({ serverPinSetAtIso: '2000-01-01T00:00:00.000Z' });

    expect(result.cleared).toBe(false);
    expect(verifyParentPin('1234')).toBe(true);
  });

  it('does not clear when server timestamp is missing', () => {
    setParentPin('1234');

    const result = clearLocalPinIfServerNewer({ serverPinSetAtIso: null });

    expect(result).toEqual({ cleared: false, reason: 'no_server_timestamp' });
    expect(verifyParentPin('1234')).toBe(true);
  });
});

