import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

class ParentPinRecoverySession extends Model<
  InferAttributes<ParentPinRecoverySession>,
  InferCreationAttributes<ParentPinRecoverySession>
> {
  declare id: CreationOptional<number>;
  declare user_id: number;
  declare method: 'security_qa' | 'email_link';
  declare status: 'started' | 'verified' | 'consumed' | 'expired' | 'failed';
  declare attempt_count: CreationOptional<number>;
  declare max_attempts: CreationOptional<number>;
  declare started_at: CreationOptional<Date>;
  declare verified_at: CreationOptional<Date | null>;
  declare consumed_at: CreationOptional<Date | null>;
  declare expires_at: Date;
  declare readonly created_at: CreationOptional<Date>;
  declare readonly updated_at: CreationOptional<Date>;
}

ParentPinRecoverySession.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    method: { type: DataTypes.ENUM('security_qa', 'email_link'), allowNull: false },
    status: {
      type: DataTypes.ENUM('started', 'verified', 'consumed', 'expired', 'failed'),
      allowNull: false,
      defaultValue: 'started',
    },
    attempt_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    max_attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
    started_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    verified_at: { type: DataTypes.DATE, allowNull: true },
    consumed_at: { type: DataTypes.DATE, allowNull: true },
    expires_at: { type: DataTypes.DATE, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'parent_pin_recovery_sessions',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default ParentPinRecoverySession;

