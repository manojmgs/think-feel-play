/**
 * QuestionPrioritySettings Model - Teacher/Parent configurable priority weights
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md Section 8: Database Schema
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface QuestionPrioritySettingsAttributes {
  id: number;
  owner_id: number;
  owner_type: 'teacher' | 'parent';
  applies_to_profile_id: number | null;
  applies_to_class_id: string | null;

  // Priority weights
  teacher_weight: number;
  parent_weight: number;
  never_seen_weight: number;
  least_recent_weight: number;

  // Custom settings
  min_gap_before_repeat: number | null;
  focus_sub_skills: string[] | null;
  preferred_set_type: 'full' | 'partial';
  max_questions_per_session: number | null;

  created_at: Date;
  updated_at: Date;
}

interface QuestionPrioritySettingsCreationAttributes extends Optional<QuestionPrioritySettingsAttributes,
  'id' | 'applies_to_profile_id' | 'applies_to_class_id' | 'teacher_weight' |
  'parent_weight' | 'never_seen_weight' | 'least_recent_weight' |
  'min_gap_before_repeat' | 'focus_sub_skills' | 'preferred_set_type' |
  'max_questions_per_session' | 'created_at' | 'updated_at'
> {}

class QuestionPrioritySettings extends Model<QuestionPrioritySettingsAttributes, QuestionPrioritySettingsCreationAttributes>
  implements QuestionPrioritySettingsAttributes {
  public id!: number;
  public owner_id!: number;
  public owner_type!: 'teacher' | 'parent';
  public applies_to_profile_id!: number | null;
  public applies_to_class_id!: string | null;
  public teacher_weight!: number;
  public parent_weight!: number;
  public never_seen_weight!: number;
  public least_recent_weight!: number;
  public min_gap_before_repeat!: number | null;
  public focus_sub_skills!: string[] | null;
  public preferred_set_type!: 'full' | 'partial';
  public max_questions_per_session!: number | null;
  public created_at!: Date;
  public updated_at!: Date;
}

QuestionPrioritySettings.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    owner_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' }
    },
    owner_type: {
      type: DataTypes.ENUM('teacher', 'parent'),
      allowNull: false
    },
    applies_to_profile_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'profiles', key: 'id' }
    },
    applies_to_class_id: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    teacher_weight: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      defaultValue: 1.00
    },
    parent_weight: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      defaultValue: 0.90
    },
    never_seen_weight: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      defaultValue: 0.80
    },
    least_recent_weight: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: false,
      defaultValue: 0.50
    },
    min_gap_before_repeat: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    focus_sub_skills: {
      type: DataTypes.JSON,
      allowNull: true
    },
    preferred_set_type: {
      type: DataTypes.ENUM('full', 'partial'),
      allowNull: false,
      defaultValue: 'partial'
    },
    max_questions_per_session: {
      type: DataTypes.INTEGER,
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
    tableName: 'question_priority_settings',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['owner_id', 'owner_type'],
        name: 'idx_owner'
      },
      {
        fields: ['applies_to_profile_id'],
        name: 'idx_profile'
      }
    ]
  }
);

export default QuestionPrioritySettings;
