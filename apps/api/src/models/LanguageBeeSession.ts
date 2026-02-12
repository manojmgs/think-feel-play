import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface LanguageBeeSessionAttributes {
  id: number;
  session_id: string;
  profile_id: number;
  game_type: string;
  total_questions: number;
  correct_answers: number;
  accuracy_percent: number;
  total_time_spent_seconds: number;
  words_learned: unknown | null;
  skill_progress: unknown | null;
  completed_at: Date;
  created_at: Date;
  updated_at: Date;
}

type Creation = Optional<LanguageBeeSessionAttributes, 'id' | 'words_learned' | 'skill_progress' | 'created_at' | 'updated_at'>;

export class LanguageBeeSession extends Model<LanguageBeeSessionAttributes, Creation> implements LanguageBeeSessionAttributes {
  declare id: number;
  declare session_id: string;
  declare profile_id: number;
  declare game_type: string;
  declare total_questions: number;
  declare correct_answers: number;
  declare accuracy_percent: number;
  declare total_time_spent_seconds: number;
  declare words_learned: unknown | null;
  declare skill_progress: unknown | null;
  declare completed_at: Date;
  declare created_at: Date;
  declare updated_at: Date;
}

LanguageBeeSession.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    session_id: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    profile_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    game_type: { type: DataTypes.STRING(50), allowNull: false },
    total_questions: { type: DataTypes.INTEGER, allowNull: false },
    correct_answers: { type: DataTypes.INTEGER, allowNull: false },
    accuracy_percent: { type: DataTypes.INTEGER, allowNull: false },
    total_time_spent_seconds: { type: DataTypes.INTEGER, allowNull: false },
    words_learned: { type: DataTypes.JSON, allowNull: true },
    skill_progress: { type: DataTypes.JSON, allowNull: true },
    completed_at: { type: DataTypes.DATE, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'languagebee_sessions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,
    indexes: [
      { unique: true, fields: ['session_id'], name: 'uq_languagebee_session_id' },
      { fields: ['profile_id', 'completed_at'], name: 'idx_languagebee_sessions_profile' },
      { fields: ['profile_id', 'game_type'], name: 'idx_languagebee_sessions_game' },
    ],
  }
);

export default LanguageBeeSession;
