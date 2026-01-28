/**
 * TeacherStudent Model - Teacher-Student relationships
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface TeacherStudentAttributes {
  id: number;
  teacher_user_id: number;
  student_profile_id: number;
  status: 'pending' | 'active' | 'rejected' | 'removed';
  invited_via: 'email' | 'phone' | 'code';
  invitation_code?: string;
  invited_at: Date;
  accepted_at?: Date;
}

interface TeacherStudentCreationAttributes extends Optional<TeacherStudentAttributes, 'id' | 'status' | 'invited_via' | 'invitation_code' | 'invited_at' | 'accepted_at'> {}

class TeacherStudent extends Model<TeacherStudentAttributes, TeacherStudentCreationAttributes> implements TeacherStudentAttributes {
  public id!: number;
  public teacher_user_id!: number;
  public student_profile_id!: number;
  public status!: 'pending' | 'active' | 'rejected' | 'removed';
  public invited_via!: 'email' | 'phone' | 'code';
  public invitation_code?: string;
  public invited_at!: Date;
  public accepted_at?: Date;
}

TeacherStudent.init(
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
    student_profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'profiles', key: 'id' }
    },
    status: {
      type: DataTypes.ENUM('pending', 'active', 'rejected', 'removed'),
      allowNull: false,
      defaultValue: 'pending'
    },
    invited_via: {
      type: DataTypes.ENUM('email', 'phone', 'code'),
      allowNull: false,
      defaultValue: 'email'
    },
    invitation_code: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    invited_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    accepted_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'teacher_students',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['teacher_user_id', 'student_profile_id']
      }
    ]
  }
);

export default TeacherStudent;
