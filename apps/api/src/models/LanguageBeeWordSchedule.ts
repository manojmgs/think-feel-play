import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export type LanguageBeeStage = 'new' | 'learning' | 'review' | 'mastered';

interface LanguageBeeWordScheduleAttributes {
  id: number;
  profile_id: number;
  word_id: string;
  stage: LanguageBeeStage;
  interval_days: number;
  ease_factor: number;
  next_review_at: Date;
  consecutive_correct: number;
  total_attempts: number;
  last_attempt_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

type Creation = Optional<LanguageBeeWordScheduleAttributes, 'id' | 'last_attempt_at' | 'created_at' | 'updated_at'>;

export class LanguageBeeWordSchedule
  extends Model<LanguageBeeWordScheduleAttributes, Creation>
  implements LanguageBeeWordScheduleAttributes {
  declare id: number;
  declare profile_id: number;
  declare word_id: string;
  declare stage: LanguageBeeStage;
  declare interval_days: number;
  declare ease_factor: number;
  declare next_review_at: Date;
  declare consecutive_correct: number;
  declare total_attempts: number;
  declare last_attempt_at: Date | null;
  declare created_at: Date;
  declare updated_at: Date;
}

LanguageBeeWordSchedule.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    profile_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    word_id: { type: DataTypes.STRING(64), allowNull: false },
    stage: { type: DataTypes.ENUM('new', 'learning', 'review', 'mastered'), allowNull: false, defaultValue: 'new' },
    interval_days: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    ease_factor: { type: DataTypes.DECIMAL(3, 2), allowNull: false, defaultValue: 2.5 },
    next_review_at: { type: DataTypes.DATE, allowNull: false },
    consecutive_correct: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    total_attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    last_attempt_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'languagebee_word_schedules',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,
    indexes: [
      { unique: true, fields: ['profile_id', 'word_id'], name: 'uq_languagebee_schedule' },
      { fields: ['profile_id', 'next_review_at', 'stage'], name: 'idx_languagebee_due' },
      { fields: ['profile_id', 'stage'], name: 'idx_languagebee_stage' },
    ],
  }
);

export default LanguageBeeWordSchedule;
