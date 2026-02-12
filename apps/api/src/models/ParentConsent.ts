import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import { sequelize } from '../config/database';

class ParentConsent extends Model<InferAttributes<ParentConsent>, InferCreationAttributes<ParentConsent>> {
  declare id: CreationOptional<number>;
  declare user_id: number;
  declare consent_json: Record<string, unknown>;
  declare accepted_at: Date;
  declare policy_version: CreationOptional<string | null>;
  declare language: CreationOptional<string | null>;
  declare source: CreationOptional<string | null>;
  declare readonly created_at: CreationOptional<Date>;
  declare readonly updated_at: CreationOptional<Date>;
}

ParentConsent.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    consent_json: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    accepted_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    policy_version: {
      type: DataTypes.STRING(32),
      allowNull: true,
    },
    language: {
      type: DataTypes.STRING(8),
      allowNull: true,
    },
    source: {
      type: DataTypes.STRING(32),
      allowNull: true,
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
    tableName: 'parent_consents',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default ParentConsent;

