/**
 * BandProgress Model — Age-Band Progression Persistence
 *
 * Maps to the `band_progress` table (migration: 020_create_band_progress.sql).
 * One row per child profile. Upserted after every session where a band
 * evaluation fires (BandPromotionStrategy.evaluate()).
 *
 * NEVER expose `current_band` directly to the child UI.
 * Parent-facing language is constructed in EQDashboardService, not here.
 *
 * @see packages/shared/src/ports/IBandProgressStore.ts
 * @see packages/pedagogy/src/strategies/BandPromotionStrategy.ts
 */

import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';
import type { SetQualityRecord } from '@pequemente/shared/ports/IBandProgressStore';

class BandProgress extends Model<
  InferAttributes<BandProgress>,
  InferCreationAttributes<BandProgress>
> {
  /** FK → profiles.id (INTEGER) */
  declare profile_id: number;

  /** Teaching band — never shown to child. '3-5'|'5-7'|'8-10'|'11-13'|'14-17' */
  declare current_band: string;

  /** JSON array: last ≤5 SetQualityRecord[]  */
  declare recent_set_results: CreationOptional<SetQualityRecord[]>;

  /** Epoch ms when reflection gate was last constructively exited. NULL = never. */
  declare reflection_gate_approved_at: CreationOptional<number | null>;

  /** Epoch ms: no demotion before this timestamp. 0 = no cooldown. */
  declare demotion_cooldown_until: CreationOptional<number>;

  /** Epoch ms: no promotion before this timestamp. 0 = no cooldown. */
  declare promotion_cooldown_until: CreationOptional<number>;

  /** Full cycle count through all band sets. */
  declare cycle_count: CreationOptional<number>;

  /** Epoch ms of last state write. */
  declare updated_at: number;
}

BandProgress.init(
  {
    profile_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },
    current_band: {
      type: DataTypes.STRING(8),
      allowNull: false,
    },
    recent_set_results: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },
    reflection_gate_approved_at: {
      type: DataTypes.BIGINT,
      allowNull: true,
      defaultValue: null,
    },
    demotion_cooldown_until: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
    },
    promotion_cooldown_until: {
      type: DataTypes.BIGINT,
      allowNull: false,
      defaultValue: 0,
    },
    cycle_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    updated_at: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'band_progress',
    timestamps: false,
    underscored: true,
  },
);

export default BandProgress;

