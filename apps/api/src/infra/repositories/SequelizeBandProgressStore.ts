/**
 * SequelizeBandProgressStore — MariaDB adapter for IBandProgressStore
 *
 * Server-side source of truth for age-band progression.
 * Syncs down to LocalBandProgressStore (apps/web) via ISyncEngine.
 *
 * All writes are upserts — safe for concurrent requests from the same profile.
 *
 * @see packages/shared/src/ports/IBandProgressStore.ts
 * @see apps/api/src/models/BandProgress.ts
 */

import type {
  IBandProgressStore,
  BandProgressState,
  SetQualityRecord,
} from '@pequemente/shared/ports/IBandProgressStore';
import BandProgress from '../../models/BandProgress';

const SLIDING_WINDOW_SIZE = 5;

export class SequelizeBandProgressStore implements IBandProgressStore {

  async getBandProgress(profileId: string): Promise<BandProgressState | null> {
    const row = await BandProgress.findOne({ where: { profile_id: Number(profileId) } });
    if (!row) return null;
    return this.rowToState(row);
  }

  async saveBandProgress(state: BandProgressState): Promise<void> {
    await BandProgress.upsert(this.stateToRow(state));
  }

  async recordSetCompletion(
    profileId: string,
    record: SetQualityRecord,
  ): Promise<BandProgressState> {
    // Use a transaction to atomically read → append → trim → write
    const result = await BandProgress.sequelize!.transaction(async (t) => {
      const row = await BandProgress.findOne({
        where: { profile_id: Number(profileId) },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!row) {
        throw new Error(`[SequelizeBandProgressStore] No record for profileId: ${profileId}`);
      }

      const existing: SetQualityRecord[] = Array.isArray(row.recent_set_results)
        ? row.recent_set_results
        : [];

      const window = [...existing, record].slice(-SLIDING_WINDOW_SIZE);

      const gateApprovedAt =
        record.reflectionGateExitChosen === 'micro' ||
        record.reflectionGateExitChosen === 'course'
          ? Date.now()
          : (row.reflection_gate_approved_at ?? null);

      await row.update(
        {
          recent_set_results: window,
          reflection_gate_approved_at: gateApprovedAt,
          updated_at: Date.now(),
        },
        { transaction: t },
      );

      // Re-read after update to get the persisted state
      await row.reload({ transaction: t });
      return row;
    });

    return this.rowToState(result);
  }

  // ── Mapping ──────────────────────────────────────────────────────────────────

  private rowToState(row: BandProgress): BandProgressState {
    return {
      profileId: String(row.profile_id),
      currentBand: row.current_band,
      recentSetResults: Array.isArray(row.recent_set_results) ? row.recent_set_results : [],
      reflectionGateApprovedAt: row.reflection_gate_approved_at ?? null,
      demotionCooldownUntil: Number(row.demotion_cooldown_until ?? 0),
      promotionCooldownUntil: Number(row.promotion_cooldown_until ?? 0),
      cycleCount: row.cycle_count ?? 0,
      updatedAt: Number(row.updated_at),
    };
  }

  private stateToRow(state: BandProgressState): object {
    return {
      profile_id: Number(state.profileId),
      current_band: state.currentBand,
      recent_set_results: state.recentSetResults,
      reflection_gate_approved_at: state.reflectionGateApprovedAt,
      demotion_cooldown_until: state.demotionCooldownUntil,
      promotion_cooldown_until: state.promotionCooldownUntil,
      cycle_count: state.cycleCount,
      updated_at: state.updatedAt,
    };
  }
}
