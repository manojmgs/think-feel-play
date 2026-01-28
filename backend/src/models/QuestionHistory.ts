/**
 * QuestionHistory Model - Anti-repetition tracking
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface QuestionHistoryAttributes {
  id: number;
  profile_id: number;
  question_id: string;
  game_mode: string;
  difficulty: string;
  age_group: string;
  is_correct: boolean;
  attempts: number;
  time_spent_seconds: number;
  played_at: Date;
}

interface QuestionHistoryCreationAttributes extends Optional<QuestionHistoryAttributes, 'id' | 'is_correct' | 'attempts' | 'time_spent_seconds' | 'played_at'> {}

class QuestionHistory extends Model<QuestionHistoryAttributes, QuestionHistoryCreationAttributes> implements QuestionHistoryAttributes {
  public id!: number;
  public profile_id!: number;
  public question_id!: string;
  public game_mode!: string;
  public difficulty!: string;
  public age_group!: string;
  public is_correct!: boolean;
  public attempts!: number;
  public time_spent_seconds!: number;
  public played_at!: Date;
}

QuestionHistory.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'profiles', key: 'id' }
    },
    question_id: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    game_mode: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    difficulty: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    age_group: {
      type: DataTypes.STRING(10),
      allowNull: false
    },
    is_correct: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    attempts: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    time_spent_seconds: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    played_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'question_history',
    timestamps: false
  }
);

export default QuestionHistory;
