/**
 * TranslationRequest Model - Tracks translation requests for custom questions
 *
 * @see SKILL_BASED_QUESTION_SYSTEM.md Section 8: Database Schema
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface TranslationRequestAttributes {
  id: number;
  question_id: string;
  question_source: 'system' | 'teacher' | 'parent';
  target_language: string;
  status: 'pending' | 'in-progress' | 'completed' | 'rejected';
  priority: 'high' | 'medium' | 'low';

  // Request info
  requested_by: number | null;
  requested_by_type: 'teacher' | 'parent' | 'system';
  requested_at: Date;
  student_count: number;

  // Translation info
  translated_by: number | null;
  translated_at: Date | null;
  reviewed_by: number | null;
  reviewed_at: Date | null;

  // Notification tracking
  admin_notified_at: Date | null;

  created_at: Date;
  updated_at: Date;
}

interface TranslationRequestCreationAttributes extends Optional<TranslationRequestAttributes,
  'id' | 'status' | 'priority' | 'requested_by' | 'student_count' |
  'translated_by' | 'translated_at' | 'reviewed_by' | 'reviewed_at' |
  'admin_notified_at' | 'created_at' | 'updated_at'
> {}

class TranslationRequest extends Model<TranslationRequestAttributes, TranslationRequestCreationAttributes>
  implements TranslationRequestAttributes {
  public id!: number;
  public question_id!: string;
  public question_source!: 'system' | 'teacher' | 'parent';
  public target_language!: string;
  public status!: 'pending' | 'in-progress' | 'completed' | 'rejected';
  public priority!: 'high' | 'medium' | 'low';
  public requested_by!: number | null;
  public requested_by_type!: 'teacher' | 'parent' | 'system';
  public requested_at!: Date;
  public student_count!: number;
  public translated_by!: number | null;
  public translated_at!: Date | null;
  public reviewed_by!: number | null;
  public reviewed_at!: Date | null;
  public admin_notified_at!: Date | null;
  public created_at!: Date;
  public updated_at!: Date;
}

TranslationRequest.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    question_id: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    question_source: {
      type: DataTypes.ENUM('system', 'teacher', 'parent'),
      allowNull: false
    },
    target_language: {
      type: DataTypes.STRING(5),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('pending', 'in-progress', 'completed', 'rejected'),
      allowNull: false,
      defaultValue: 'pending'
    },
    priority: {
      type: DataTypes.ENUM('high', 'medium', 'low'),
      allowNull: false,
      defaultValue: 'medium'
    },
    requested_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' }
    },
    requested_by_type: {
      type: DataTypes.ENUM('teacher', 'parent', 'system'),
      allowNull: false
    },
    requested_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    student_count: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    translated_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' }
    },
    translated_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    reviewed_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' }
    },
    reviewed_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    admin_notified_at: {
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
    tableName: 'translation_requests',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['question_id', 'target_language'],
        name: 'unique_question_lang'
      },
      {
        fields: ['status', 'priority', 'requested_at'],
        name: 'idx_pending'
      }
    ]
  }
);

export default TranslationRequest;
