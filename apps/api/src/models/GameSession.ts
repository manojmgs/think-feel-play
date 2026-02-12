/**
 * GameSession Model - Individual game plays
 */

import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

interface SkillScores {
  emotion: number;
  empathy: number;
  logic: number;
  'problem-solving': number;
  [key: string]: number;
}

class GameSession extends Model<InferAttributes<GameSession>, InferCreationAttributes<GameSession>> {
  declare id: CreationOptional<number>;
  declare profile_id: number;
  declare game_type: string;
  declare difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  declare score: CreationOptional<number>;
  declare correct_answers: CreationOptional<number>;
  declare total_questions: CreationOptional<number>;
  declare time_spent_seconds: CreationOptional<number>;
  declare skills: CreationOptional<SkillScores | null>;
  declare started_at: CreationOptional<Date>;
  declare completed_at: CreationOptional<Date | null>;
  declare is_completed: CreationOptional<boolean>;
}

GameSession.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'profiles',
        key: 'id'
      }
    },
    game_type: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    difficulty: {
      type: DataTypes.ENUM('easy', 'medium', 'hard', 'expert'),
      allowNull: false
    },
    score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    correct_answers: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    total_questions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    time_spent_seconds: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    skills: {
      type: DataTypes.JSON,
      allowNull: true
    },
    started_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    is_completed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    sequelize,
    tableName: 'game_sessions',
    timestamps: false
  }
);

export default GameSession;
