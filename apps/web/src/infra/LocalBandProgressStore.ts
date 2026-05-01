/**
 * LocalBandProgressStore — localStorage adapter for IBandProgressStore
 *
 * Offline-first implementation used in apps/web.
 * The SequelizeBandProgressStore (apps/api) is the server-side source of truth.
 * Sync is handled by ISyncEngine.
 *
 * @see packages/shared/src/ports/IBandProgressStore.ts
 * @see apps/api/src/infra/repositories/SequelizeBandProgressStore.ts  (TODO: create)
 */

import type {
  IBandProgressStore,
  BandProgressState,
  SetQualityRecord,
} from '@pequemente/shared/ports/IBandProgressStore';

const STORAGE_KEY_PREFIX = 'pq_band_progress_';
const SLIDING_WINDOW_SIZE = 5;

export class LocalBandProgressStore implements IBandProgressStore {

  async getBandProgress(profileId: string): Promise<BandProgressState | null> {
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${profileId}`);
      if (!raw) return null;
      return JSON.parse(raw) as BandProgressState;
    } catch {
      return null;
    }
  }

  async saveBandProgress(state: BandProgressState): Promise<void> {
    localStorage.setItem(
      `${STORAGE_KEY_PREFIX}${state.profileId}`,
      JSON.stringify(state),
    );
  }

  async recordSetCompletion(
    profileId: string,
    record: SetQualityRecord,
  ): Promise<BandProgressState> {
    const existing = await this.getBandProgress(profileId);
    if (!existing) {
      throw new Error(`[LocalBandProgressStore] No state for profileId: ${profileId}`);
    }

    // Append + trim sliding window
    const recentSetResults = [
      ...existing.recentSetResults,
      record,
    ].slice(-SLIDING_WINDOW_SIZE);

    // If this set had a constructive gate exit, update the approval timestamp
    const reflectionGateApprovedAt =
      record.reflectionGateExitChosen === 'micro' || record.reflectionGateExitChosen === 'course'
        ? Date.now()
        : existing.reflectionGateApprovedAt;

    const updated: BandProgressState = {
      ...existing,
      recentSetResults,
      reflectionGateApprovedAt,
      updatedAt: Date.now(),
    };

    await this.saveBandProgress(updated);
    return updated;
  }
}

