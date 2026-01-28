/**
 * CustomQuestion Model - Teacher/Parent created questions
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface CustomQuestionAttributes {
  id: number;
  creator_user_id: number;
  creator_type: 'teacher' | 'parent' | 'admin';
  game_type: string;
  age_group: string;
  difficulty: string;
  skill_focus?: string;
  question_data: Record<string, unknown>;
  content_hash?: string;
  translations?: Record<string, unknown>;
  status: 'draft' | 'active' | 'archived';
  is_approved: boolean;
  approved_by?: number;
  approved_at?: Date;
  created_at: Date;
  updated_at: Date;
}

interface CustomQuestionCreationAttributes extends Optional<CustomQuestionAttributes, 'id' | 'skill_focus' | 'content_hash' | 'translations' | 'status' | 'is_approved' | 'approved_by' | 'approved_at' | 'created_at' | 'updated_at'> {}

class CustomQuestion extends Model<CustomQuestionAttributes, CustomQuestionCreationAttributes> implements CustomQuestionAttributes {
  public id!: number;
  public creator_user_id!: number;
  public creator_type!: 'teacher' | 'parent' | 'admin';
  public game_type!: string;
  public age_group!: string;
  public difficulty!: string;
  public skill_focus?: string;
  public question_data!: Record<string, unknown>;
  public content_hash?: string;
  public translations?: Record<string, unknown>;
  public status!: 'draft' | 'active' | 'archived';
  public is_approved!: boolean;
  public approved_by?: number;
  public approved_at?: Date;
  public created_at!: Date;
  public updated_at!: Date;
}

CustomQuestion.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    creator_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' }
    },
    creator_type: {
      type: DataTypes.ENUM('teacher', 'parent', 'admin'),
      allowNull: false
    },
    game_type: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    age_group: {
      type: DataTypes.STRING(10),
      allowNull: false
    },
    difficulty: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    skill_focus: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    question_data: {
      type: DataTypes.JSON,
      allowNull: false
    },
    content_hash: {
      type: DataTypes.STRING(64),
      allowNull: true
    },
    translations: {
      type: DataTypes.JSON,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('draft', 'active', 'archived'),
      allowNull: false,
      defaultValue: 'active'
    },
    is_approved: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    approved_by: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    approved_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'custom_questions',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
);

export default CustomQuestion;
