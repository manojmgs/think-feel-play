import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface LanguageBeeWordMasteryAttributes {
  id: number;
  profile_id: number;
  word_id: string;
  seen_count: number;
  correct_count: number;
  sentence_usage_count: number;
  pronunciation_attempts: number;
  pronunciation_accuracy_avg: number | null;
  is_mastered: boolean;
  mastery_achieved_at: Date | null;
  game_stats: unknown | null;
  first_seen_at: Date;
  last_practiced_at: Date;
  created_at: Date;
  updated_at: Date;
}

type Creation = Optional<LanguageBeeWordMasteryAttributes, 'id' | 'pronunciation_accuracy_avg' | 'mastery_achieved_at' | 'game_stats' | 'created_at' | 'updated_at'>;

export class LanguageBeeWordMastery
  extends Model<LanguageBeeWordMasteryAttributes, Creation>
  implements LanguageBeeWordMasteryAttributes {
  declare id: number;
  declare profile_id: number;
  declare word_id: string;
  declare seen_count: number;
  declare correct_count: number;
  declare sentence_usage_count: number;
  declare pronunciation_attempts: number;
  declare pronunciation_accuracy_avg: number | null;
  declare is_mastered: boolean;
  declare mastery_achieved_at: Date | null;
  declare game_stats: unknown | null;
  declare first_seen_at: Date;
  declare last_practiced_at: Date;
  declare created_at: Date;
  declare updated_at: Date;
}

LanguageBeeWordMastery.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    profile_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    word_id: { type: DataTypes.STRING(64), allowNull: false },
    seen_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    correct_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    sentence_usage_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    pronunciation_attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    pronunciation_accuracy_avg: { type: DataTypes.INTEGER, allowNull: true },
    is_mastered: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    mastery_achieved_at: { type: DataTypes.DATE, allowNull: true },
    game_stats: { type: DataTypes.JSON, allowNull: true },
    first_seen_at: { type: DataTypes.DATE, allowNull: false },
    last_practiced_at: { type: DataTypes.DATE, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'languagebee_word_mastery',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,
    indexes: [
      { unique: true, fields: ['profile_id', 'word_id'], name: 'uq_languagebee_mastery' },
      { fields: ['profile_id', 'is_mastered'], name: 'idx_languagebee_mastery_profile' },
      { fields: ['profile_id', 'last_practiced_at'], name: 'idx_languagebee_mastery_last' },
    ],
  }
);

export default LanguageBeeWordMastery;
