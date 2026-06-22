import { beforeEach, describe, expect, it, vi } from 'vitest';
import { browserStorage } from '../../../components/game/_platform/infra/BrowserLocalStorageAdapter';
import { FTUE_STORAGE_KEYS } from '../../../components/ftue/ftue.constants';

const ftueCompletionSetMock = vi.hoisted(() => vi.fn(async () => undefined));

vi.mock('@/services/storage/ftueCompletionStore', () => ({
  ftueCompletionStore: {
    set: ftueCompletionSetMock,
  },
}));

import { markFtueCompleted } from '../ftueCompletionService';

describe('ftueCompletionService', () => {
  beforeEach(() => {
    ftueCompletionSetMock.mockClear();
    browserStorage.removeItem(FTUE_STORAGE_KEYS.completed);
    browserStorage.removeItem(FTUE_STORAGE_KEYS.state);
    browserStorage.removeItem(FTUE_STORAGE_KEYS.ftueProfileCreated);
    browserStorage.setItem(FTUE_STORAGE_KEYS.state, '{"currentStep":"consent"}');
    browserStorage.setItem(FTUE_STORAGE_KEYS.ftueProfileCreated, 'true');
  });

  it('marks completion and clears transient FTUE draft keys', async () => {
    const marker = await markFtueCompleted({ role: 'teacher' });

    expect(marker).toEqual(expect.objectContaining({ role: 'teacher', completedAtIso: expect.any(String) }));
    expect(browserStorage.getItem(FTUE_STORAGE_KEYS.completed)).toBe('true');
    expect(browserStorage.getItem(FTUE_STORAGE_KEYS.state)).toBeNull();
    expect(browserStorage.getItem(FTUE_STORAGE_KEYS.ftueProfileCreated)).toBeNull();
    expect(ftueCompletionSetMock).toHaveBeenCalledWith(expect.objectContaining({ role: 'teacher', completedAtIso: expect.any(String) }));
  });

  it('normalizes unsupported roles to null', async () => {
    await markFtueCompleted({ role: 'unsupported-role' });

    expect(ftueCompletionSetMock).toHaveBeenCalledWith(expect.objectContaining({ role: null }));
  });
});

