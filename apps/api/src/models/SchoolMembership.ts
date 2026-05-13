/**
 * SchoolMembership Model
 * Links a teacher (users.id) to a school (schools.id).
 * status: active | pending | removed
 */

import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

class SchoolMembership extends Model<InferAttributes<SchoolMembership>, InferCreationAttributes<SchoolMembership>> {
  declare id: CreationOptional<number>;
  declare school_id: number;
  declare teacher_user_id: number;
  /** active | pending | removed */
  declare status: CreationOptional<'active' | 'pending' | 'removed'>;
  /** Whether this teacher has been granted parent benefit by the school */
  declare parent_benefit_granted: CreationOptional<boolean>;
  declare joined_at: CreationOptional<Date | null>;
  readonly created_at!: CreationOptional<Date>;
  readonly updated_at!: CreationOptional<Date>;
}

SchoolMembership.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    school_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'FK → schools.id',
    },
    teacher_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'FK → users.id (teacher)',
    },
    status: {
      type: DataTypes.ENUM('active', 'pending', 'removed'),
      allowNull: false,
      defaultValue: 'active',
    },
    parent_benefit_granted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'True when school has toggled on staff parent benefit',
    },
    joined_at: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'school_memberships',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { unique: true, fields: ['school_id', 'teacher_user_id'] },
    ],
  },
);

export default SchoolMembership;

