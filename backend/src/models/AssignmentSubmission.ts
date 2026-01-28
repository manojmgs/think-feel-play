/**
 * AssignmentSubmission Model
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface AssignmentSubmissionAttributes {
  id: number;
  assignment_id: number;
  profile_id: number;
  session_id?: number;
  status: 'pending' | 'in_progress' | 'submitted' | 'graded';
  score: number;
  feedback?: string;
  started_at?: Date;
  submitted_at?: Date;
  graded_at?: Date;
}

interface AssignmentSubmissionCreationAttributes extends Optional<AssignmentSubmissionAttributes, 'id' | 'session_id' | 'status' | 'score' | 'feedback' | 'started_at' | 'submitted_at' | 'graded_at'> {}

class AssignmentSubmission extends Model<AssignmentSubmissionAttributes, AssignmentSubmissionCreationAttributes> implements AssignmentSubmissionAttributes {
  public id!: number;
  public assignment_id!: number;
  public profile_id!: number;
  public session_id?: number;
  public status!: 'pending' | 'in_progress' | 'submitted' | 'graded';
  public score!: number;
  public feedback?: string;
  public started_at?: Date;
  public submitted_at?: Date;
  public graded_at?: Date;
}

AssignmentSubmission.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    assignment_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'assignments', key: 'id' }
    },
    profile_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'profiles', key: 'id' }
    },
    session_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'game_sessions', key: 'id' }
    },
    status: {
      type: DataTypes.ENUM('pending', 'in_progress', 'submitted', 'graded'),
      allowNull: false,
      defaultValue: 'pending'
    },
    score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    started_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    submitted_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    graded_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'assignment_submissions',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['assignment_id', 'profile_id']
      }
    ]
  }
);

export default AssignmentSubmission;
