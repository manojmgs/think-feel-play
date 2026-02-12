import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export type LanguageBeeTeacherPriority = 'low' | 'normal' | 'high' | 'urgent';

interface LanguageBeeTeacherAssignmentAttributes {
  id: number;
  teacher_user_id: number;
  student_profile_id: number;
  word_ids: unknown;
  assignment_name: string | null;
  instructions: string | null;
  assigned_at: Date;
  due_date: Date | null;
  priority: LanguageBeeTeacherPriority;
  is_completed: boolean;
  completed_at: Date | null;
  completion_percent: number;
  created_at: Date;
  updated_at: Date;
}

type Creation = Optional<LanguageBeeTeacherAssignmentAttributes, 'id' | 'assignment_name' | 'instructions' | 'due_date' | 'completed_at' | 'is_completed' | 'completion_percent' | 'created_at' | 'updated_at'>;

export class LanguageBeeTeacherAssignment
  extends Model<LanguageBeeTeacherAssignmentAttributes, Creation>
  implements LanguageBeeTeacherAssignmentAttributes {
  declare id: number;
  declare teacher_user_id: number;
  declare student_profile_id: number;
  declare word_ids: unknown;
  declare assignment_name: string | null;
  declare instructions: string | null;
  declare assigned_at: Date;
  declare due_date: Date | null;
  declare priority: LanguageBeeTeacherPriority;
  declare is_completed: boolean;
  declare completed_at: Date | null;
  declare completion_percent: number;
  declare created_at: Date;
  declare updated_at: Date;
}

LanguageBeeTeacherAssignment.init(
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    teacher_user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    student_profile_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    word_ids: { type: DataTypes.JSON, allowNull: false },
    assignment_name: { type: DataTypes.STRING(200), allowNull: true },
    instructions: { type: DataTypes.TEXT, allowNull: true },
    assigned_at: { type: DataTypes.DATE, allowNull: false },
    due_date: { type: DataTypes.DATEONLY, allowNull: true },
    priority: { type: DataTypes.ENUM('low', 'normal', 'high', 'urgent'), allowNull: false, defaultValue: 'normal' },
    is_completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    completed_at: { type: DataTypes.DATE, allowNull: true },
    completion_percent: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'languagebee_teacher_assignments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: true,
    indexes: [
      { fields: ['teacher_user_id', 'assigned_at'], name: 'idx_languagebee_teacher_assignments_teacher' },
      { fields: ['student_profile_id', 'is_completed', 'due_date'], name: 'idx_languagebee_teacher_assignments_student' },
    ],
  }
);

export default LanguageBeeTeacherAssignment;
