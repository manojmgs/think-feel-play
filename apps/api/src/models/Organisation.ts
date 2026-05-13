/**
 * Organisation Model — Sprint 7
 *
 * An Organisation owns multiple Schools.
 * OrgAdmin holds role='org_admin' and is linked to an org.
 * All data queries must be scoped by org_id to prevent cross-org leakage.
 */

import {
  DataTypes,
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from 'sequelize';
import { sequelize } from '../config/database';

class Organisation extends Model<
  InferAttributes<Organisation>,
  InferCreationAttributes<Organisation>
> {
  declare id: CreationOptional<number>;
  /** FK → users.id of the OrgAdmin who created the org */
  declare admin_user_id: number;
  declare name: string;
  declare country_code: CreationOptional<string | null>;
  /** FK → subscriptions.id — org-level billing */
  declare subscription_id: CreationOptional<number | null>;
  /** When 5+ teachers OR 100+ students are reached, this flips → triggers sales alert */
  declare threshold_alert_sent: CreationOptional<boolean>;
  declare is_active: CreationOptional<boolean>;
  readonly created_at!: CreationOptional<Date>;
  readonly updated_at!: CreationOptional<Date>;
}

Organisation.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    admin_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'FK → users.id (OrgAdmin)',
    },
    name: {
      type: DataTypes.STRING(300),
      allowNull: false,
    },
    country_code: {
      type: DataTypes.STRING(3),
      allowNull: true,
    },
    subscription_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'FK → subscriptions.id for org-level billing',
    },
    threshold_alert_sent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Flips to true when 5+ teachers or 100+ students reached (fires internal alert)',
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
    tableName: 'organisations',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);

export default Organisation;

