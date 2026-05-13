/**
 * Subscription Model
 * Tracks billing status for each user.
 * Source of truth for plan gating — never use role for plan decisions.
 */

import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

class Subscription extends Model<InferAttributes<Subscription>, InferCreationAttributes<Subscription>> {
  declare id: CreationOptional<number>;
  declare user_id: number;
  declare firebase_uid: CreationOptional<string | null>;
  declare stripe_customer_id: CreationOptional<string | null>;
  declare stripe_subscription_id: CreationOptional<string | null>;
  /** active | trial | free | expired | pending_verification | canceled */
  declare status: string;
  /** free | parent | familyPlus | teacher | educatorPlus | school | org */
  declare plan: string;
  declare billing_interval: CreationOptional<'month' | 'year' | null>;
  declare expires_at: CreationOptional<Date | null>;
  declare trial_starts_at: CreationOptional<Date | null>;
  declare trial_ends_at: CreationOptional<Date | null>;
  /** JSON — extra add-ons, e.g. { parentAddon: true, childSlots: 3 } */
  declare addons: CreationOptional<object | null>;
  readonly created_at!: CreationOptional<Date>;
  readonly updated_at!: CreationOptional<Date>;
}

Subscription.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'FK → users.id',
    },
    firebase_uid: {
      type: DataTypes.STRING(128),
      allowNull: true,
      comment: 'Firebase UID for fast lookup without join',
    },
    stripe_customer_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
    },
    stripe_subscription_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true,
    },
    status: {
      type: DataTypes.ENUM('active', 'trial', 'free', 'expired', 'pending_verification', 'canceled'),
      allowNull: false,
      defaultValue: 'free',
    },
    plan: {
      type: DataTypes.ENUM('free', 'parent', 'familyPlus', 'teacher', 'educatorPlus', 'school', 'org'),
      allowNull: false,
      defaultValue: 'free',
    },
    billing_interval: {
      type: DataTypes.ENUM('month', 'year'),
      allowNull: true,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    trial_starts_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    trial_ends_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    addons: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: null,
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
    tableName: 'subscriptions',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
);

export default Subscription;

