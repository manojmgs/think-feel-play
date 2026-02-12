import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

class ParentPinRecoveryProof extends Model<
  InferAttributes<ParentPinRecoveryProof>,
  InferCreationAttributes<ParentPinRecoveryProof>
> {
  declare id: CreationOptional<number>;
  declare session_id: number;
  declare user_id: number;
  declare proof_token_hash: string;
  declare issued_at: CreationOptional<Date>;
  declare expires_at: Date;
  declare consumed_at: CreationOptional<Date | null>;
  declare readonly created_at: CreationOptional<Date>;
  declare readonly updated_at: CreationOptional<Date>;
}

ParentPinRecoveryProof.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    session_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    proof_token_hash: { type: DataTypes.STRING(64), allowNull: false },
    issued_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    expires_at: { type: DataTypes.DATE, allowNull: false },
    consumed_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: 'parent_pin_recovery_proofs',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default ParentPinRecoveryProof;

