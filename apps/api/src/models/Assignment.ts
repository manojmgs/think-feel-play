/**
 * Assignment Model
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface AssignmentAttributes {
  id: number;
  teacher_user_id: number;
  title: string;
  description?: string;
  target_type: 'profile' | 'age_group' | 'all';
  target_profiles?: number[];
  target_age_group?: string;
  game_type: string;
  difficulty: string;
  question_ids?: string[];
  min_questions: number;
  assigned_at: Date;
  due_date?: Date;
  status: 'draft' | 'active' | 'completed' | 'archived';
}

interface AssignmentCreationAttributes extends Optional<AssignmentAttributes, 'id' | 'description' | 'target_type' | 'target_profiles' | 'target_age_group' | 'question_ids' | 'min_questions' | 'assigned_at' | 'due_date' | 'status'> {}

class Assignment extends Model<AssignmentAttributes, AssignmentCreationAttributes> implements AssignmentAttributes {
  public id!: number;
  public teacher_user_id!: number;
  public title!: string;
  public description?: string;
  public target_type!: 'profile' | 'age_group' | 'all';
  public target_profiles?: number[];
  public target_age_group?: string;
  public game_type!: string;
  public difficulty!: string;
  public question_ids?: string[];
  public min_questions!: number;
  public assigned_at!: Date;
  public due_date?: Date;
  public status!: 'draft' | 'active' | 'completed' | 'archived';
}

Assignment.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    teacher_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' }
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    target_type: {
      type: DataTypes.ENUM('profile', 'age_group', 'all'),
      allowNull: false,
      defaultValue: 'profile'
    },
    target_profiles: {
      type: DataTypes.JSON,
      allowNull: true
    },
    target_age_group: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    game_type: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    difficulty: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    question_ids: {
      type: DataTypes.JSON,
      allowNull: true
    },
    min_questions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 5
    },
    assigned_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    due_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('draft', 'active', 'completed', 'archived'),
      allowNull: false,
      defaultValue: 'active'
    }
  },
  {
    sequelize,
    tableName: 'assignments',
    timestamps: false
  }
);

export default Assignment;
