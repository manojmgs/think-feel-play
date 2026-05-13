/**
 * School Model
 * Represents a school workspace.
 * Owned by a SchoolAdmin. Teachers join via invite_code.
 */

import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

class School extends Model<InferAttributes<School>, InferCreationAttributes<School>> {
  declare id: CreationOptional<number>;
  /** FK → users.id of the SchoolAdmin who created the school */
  declare admin_user_id: number;
  declare name: string;
  declare country_code: CreationOptional<string | null>;
  /** 6-char alphanumeric code that teachers use to join */
  declare invite_code: string;
  /** Whether the school has opted teachers into parent access as a staff benefit */
  declare staff_parent_benefit_enabled: CreationOptional<boolean>;
  /** FK → organisations.id — null for independent schools */
  declare org_id: CreationOptional<number | null>;
  /** FK → subscriptions.id — tracks school plan billing */
  declare subscription_id: CreationOptional<number | null>;
  declare is_active: CreationOptional<boolean>;
  readonly created_at!: CreationOptional<Date>;
  readonly updated_at!: CreationOptional<Date>;
}

School.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    admin_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'FK → users.id (SchoolAdmin)',
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    country_code: {
      type: DataTypes.STRING(3),
      allowNull: true,
    },
    invite_code: {
      type: DataTypes.STRING(10),
      allowNull: false,
      unique: true,
      comment: '6-char alphanumeric invite code for teachers',
    },
    org_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'FK → organisations.id (null for independent schools)',
    },
    staff_parent_benefit_enabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Enables parent features for all staff members',
    },
    subscription_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'FK → subscriptions.id',
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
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
    tableName: 'schools',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);

export default School;

